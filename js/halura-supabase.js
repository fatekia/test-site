/* Halura — Supabase connection. Public publishable key only. */
(() => {
  const SUPABASE_URL = "https://caoaaddxjisnetmkejrc.supabase.co";
  const SUPABASE_KEY = "sb_publishable_mD500lkZHUxZ6pQdFEH3qQ_OOW8YGJW";
  if (!window.supabase || !window.supabase.createClient) {
    console.error("Halura: Supabase client library did not load.");
    return;
  }

  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  window.haluraSupabase = db;
  let currentSession = null;

  function showMessage(message) { window.alert(message); }

  window.updateAuth = function () {
    const area = document.getElementById("authArea");
    if (!area) return;
    area.replaceChildren();
    if (currentSession && currentSession.user) {
      const hello = document.createElement("span");
      hello.className = "hello";
      hello.textContent = currentSession.user.user_metadata?.full_name ||
        currentSession.user.email || "حساب کاربری";
      const out = document.createElement("button");
      out.className = "auth-btn out";
      out.textContent = "خروج";
      out.addEventListener("click", window.logout);
      area.append(hello, out);
    } else {
      const login = document.createElement("button");
      login.className = "auth-btn";
      login.textContent = "ورود / ثبت‌نام";
      login.addEventListener("click", () => window.go("signup"));
      area.append(login);
    }
  };

  // Supabase Auth does not offer username/password as a native provider.
  // A deterministic, non-deliverable alias is used internally; email confirmation
  // must be disabled in the Supabase Auth dashboard before enabling this flow.
  function normalizeUsername(value) {
    return String(value || "").normalize("NFKC").trim().toLowerCase();
  }
  function validUsername(value) {
    return /^[\p{L}\p{N}._-]{3,24}$/u.test(value) &&
      !/^[._-]|[._-]$/.test(value) && !/[._-]{2}/.test(value);
  }
  function usernameAuthEmail(value) {
    const encoded = Array.from(normalizeUsername(value))
      .map(char => char.codePointAt(0).toString(16)).join("-");
    return "u-" + encoded + "@halura-user.com";
  }

  window.doSignup = async function () {
    const identifier = String(document.getElementById("suUsername").value || "").trim();
    const password = document.getElementById("suPass").value;
    const isEmail = identifier.includes("@");
    const email = isEmail ? identifier.toLowerCase() : usernameAuthEmail(identifier);
    const username = isEmail ? "" : normalizeUsername(identifier);
    if ((isEmail && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) ||
        (!isEmail && !validUsername(username)) || password.length < 6) {
      showMessage("یک جیمیل معتبر یا نام کاربری ۳ تا ۲۴ نویسه‌ای وارد کن؛ رمز عبور هم باید حداقل ۶ نویسه باشد.");
      return;
    }
    const displayName = isEmail ? email.split("@")[0] : username;
    const metadata = isEmail
      ? { full_name: displayName, signup_method: "email" }
      : { username, full_name: username, signup_method: "username" };
    const { data, error } = await db.auth.signUp({
      email,
      password,
      options: { data: metadata }
    });
    if (error) {
      showMessage("ثبت‌نام انجام نشد: " + error.message);
      return;
    }
    if (!data.session) {
      showMessage("حساب ساخته شد، اما ورود خودکار انجام نشد. تنظیم تأیید ایمیل سوپابیس را بررسی کن و سپس با همان جیمیل یا نام کاربری وارد شو.");
      return;
    }
    currentSession = data.session;
    window.updateAuth();
    window.afterAuth();
    await loadProgress();
  };

  window.doLogin = async function () {
    const usernameOrEmail = document.getElementById("liUsername").value.trim();
    const password = document.getElementById("liPass").value;
    if (!usernameOrEmail || !password) { showMessage("نام کاربری و رمز عبور را وارد کن."); return; }
    const loginEmail = usernameOrEmail.includes("@")
      ? usernameOrEmail
      : usernameAuthEmail(usernameOrEmail);
    const { data, error } = await db.auth.signInWithPassword({ email: loginEmail, password });
    if (error) { showMessage("ورود انجام نشد. نام کاربری و رمز عبور را بررسی کن."); return; }
    currentSession = data.session;
    window.updateAuth();
    window.afterAuth();
    await loadProgress();
  };

  window.doPasswordRecovery = async function () {
    const email = window.prompt("جیمیل اصلی متصل به حساب را وارد کن:");
    if (!email) return;
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      showMessage("لطفاً یک آدرس ایمیل معتبر وارد کن.");
      return;
    }
    const redirectTo = "https://fatekia.github.io/test-site/";
    const { error } = await db.auth.resetPasswordForEmail(normalizedEmail, { redirectTo });
    if (error) {
      showMessage("ارسال لینک بازیابی انجام نشد: " + error.message);
      return;
    }
    showMessage("اگر این جیمیل همان ایمیل ثبت‌شده برای حساب باشد، لینک بازیابی ارسال می‌شود. توجه: حساب‌های قدیمی‌ای که فقط با نام کاربری ساخته شده‌اند و ایمیل واقعی ندارند، از این روش قابل بازیابی نیستند.");
  };

  window.logout = async function () {
    const { error } = await db.auth.signOut();
    if (error) { showMessage("خروج انجام نشد: " + error.message); return; }
    currentSession = null;
    window.updateAuth();
    window.go("home");
  };

  async function loadProgress() {
    if (!currentSession?.user) return;
    let legacyStartedPaths = [];
    try {
      const started = JSON.parse(localStorage.getItem("halura_started_paths") || "[]");
      const oldDone = JSON.parse(localStorage.getItem("halura_done_paths") || "[]");
      legacyStartedPaths = [...new Set([...(Array.isArray(started) ? started : []), ...(Array.isArray(oldDone) ? oldDone : [])])].filter(key => ["calm","self","rel","work"].includes(key));
    } catch (_) {}
    const { data, error } = await db.from("user_progress")
      .select("completed_paths,suggested_path")
      .eq("user_id", currentSession.user.id).maybeSingle();
    if (error) { console.warn("Halura progress load:", error.message); return; }
    if (data?.completed_paths) {
      try { localStorage.setItem("halura_done_paths", JSON.stringify(data.completed_paths)); } catch (_) {}
    }
    if (legacyStartedPaths.length) {
      const { data: savedPaths, error: pathLoadError } = await db.from("path_progress")
        .select("path_key,status").eq("user_id", currentSession.user.id);
      if (pathLoadError) console.warn("Halura path migration load:", pathLoadError.message);
      const savedMap = Object.fromEntries((savedPaths || []).map(row => [row.path_key,row.status]));
      for (const key of legacyStartedPaths) {
        if (!savedMap[key] || savedMap[key] === "not_started") {
          const { error: pathMigrationError } = await db.from("path_progress").upsert({
            user_id: currentSession.user.id, path_key: key, status: "in_progress",
            current_stage: "migrated_local_progress", last_activity_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }, { onConflict: "user_id,path_key" });
          if (pathMigrationError) console.warn("Halura local progress migration:", pathMigrationError.message);
        }
      }
    }
    if (data?.suggested_path) {
      try { localStorage.setItem("halura_suggested_path", data.suggested_path); } catch (_) {}
    } else {
      let localSuggested = null;
      try { localSuggested = localStorage.getItem("halura_suggested_path"); } catch (_) {}
      if (["calm","self","rel","work"].includes(localSuggested)) {
        const { error: suggestionError } = await db.from("user_progress").upsert({
          user_id: currentSession.user.id, completed_paths: data?.completed_paths || [],
          suggested_path: localSuggested, updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });
        if (suggestionError) console.warn("Halura suggested path save:", suggestionError.message);
        const answers = localStorage.getItem("halura_intro_answers");
        if (answers) {
          let parsedAnswers = [];
          try { parsedAnswers = JSON.parse(answers); } catch (_) {}
          const { error: introError } = await db.from("user_activity_progress").upsert({
            user_id: currentSession.user.id, path_key: localSuggested,
            domain_key: "initial_assessment", activity_key: "intro:baseline",
            activity_type: "assessment", status: "completed",
            progress_data: { answers: parsedAnswers }, completed_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }, { onConflict: "user_id,activity_key" });
          if (introError) console.warn("Halura intro save:", introError.message);
        }
      }
    }
  }

  async function saveProgress() {
    if (!currentSession?.user) return;
    let completed = [];
    try { completed = JSON.parse(localStorage.getItem("halura_done_paths") || "[]"); } catch (_) {}
    const suggested = localStorage.getItem("halura_suggested_path");
    const payload = {
      user_id: currentSession.user.id,
      completed_paths: Array.isArray(completed) ? completed : [],
      suggested_path: ["calm","self","rel","work"].includes(suggested) ? suggested : null,
      updated_at: new Date().toISOString()
    };
    const { error } = await db.from("user_progress").upsert(payload, { onConflict: "user_id" });
    if (error) console.warn("Halura progress save:", error.message);
  }

  async function saveAssessmentResult() {
    if (!currentSession?.user || !cur || !TESTS?.[cur]) return;
    let result;
    try { result = calc(); } catch (_) { return; }
    if (!result || typeof result !== "object") return;
    const safeResult = {};
    ["engine","pct","code","type","correct"].forEach(k => {
      if (["string","number"].includes(typeof result[k])) safeResult[k] = result[k];
    });
    const pathKey = ({calm:"calm",self:"self",rel:"rel",work:"work"})[activePath] || null;
    const { error } = await db.from("assessment_results").insert({
      user_id: currentSession.user.id,
      test_id: cur,
      path_key: pathKey,
      result_data: safeResult
    });
    if (error) console.warn("Halura assessment save:", error.message);
    if (pathKey) {
      const now = new Date().toISOString();
      const activity = {
        user_id: currentSession.user.id, path_key: pathKey, domain_key: "assessment",
        activity_key: "assessment:" + cur, activity_type: "assessment", status: "completed",
        progress_data: safeResult, started_at: now, completed_at: now, updated_at: now
      };
      const activitySave = await db.from("user_activity_progress").upsert(activity, { onConflict: "user_id,activity_key" });
      if (activitySave.error) console.warn("Halura activity save:", activitySave.error.message);
      const pathSave = await db.from("path_progress").upsert({
        user_id: currentSession.user.id, path_key: pathKey, status: "in_progress",
        current_stage: cur, last_activity_at: now, updated_at: now
      }, { onConflict: "user_id,path_key" });
      if (pathSave.error) console.warn("Halura path save:", pathSave.error.message);
    }
    await saveProgress();
  }

  const originalFinish = window.finish;
  if (typeof originalFinish === "function") {
    window.finish = function () {
      originalFinish();
      saveAssessmentResult();
    };
  }

  // Client-side route guard for account-only areas. Database RLS remains the
  // security boundary for user data; this guard controls page navigation/UI.
  const protectedScreens = new Set(["dashboard", "growth-path", "treasure"]);
  const originalGo = typeof window.go === "function" ? window.go.bind(window) : null;
  let authReady = false;
  let pendingProtectedRoute = null;

  function rememberPendingRoute(screen) {
    pendingProtectedRoute = screen;
    try { sessionStorage.setItem("halura_pending_protected_route", screen); } catch (_) {}
  }
  function clearPendingRoute() {
    pendingProtectedRoute = null;
    try { sessionStorage.removeItem("halura_pending_protected_route"); } catch (_) {}
  }
  try {
    const savedRoute = sessionStorage.getItem("halura_pending_protected_route");
    if (protectedScreens.has(savedRoute)) pendingProtectedRoute = savedRoute;
  } catch (_) {}

  if (originalGo) {
    window.go = function (screen, fromPopState = false) {
      if (protectedScreens.has(screen)) {
        if (!authReady) {
          rememberPendingRoute(screen);
          originalGo("signup");
          if (typeof window.authTab === "function") window.authTab("login");
          return;
        }
        if (!currentSession?.user) {
          rememberPendingRoute(screen);
          originalGo("signup");
          if (typeof window.authTab === "function") window.authTab("login");
          const note = document.getElementById("gateNote");
          if (note) {
            note.textContent = "برای مشاهده این بخش، ابتدا وارد حساب کاربری‌ات شو.";
            note.style.display = "block";
          }
          return;
        }
      }
      return originalGo(screen, fromPopState);
    };
  }

  // After a successful login, restore the protected page the user originally
  // requested instead of always dropping them on the dashboard.
  const originalAfterAuth = window.afterAuth;
  if (typeof originalAfterAuth === "function") {
    window.afterAuth = function () {
      const requested = pendingProtectedRoute;
      clearPendingRoute();
      originalAfterAuth();
      if (requested && protectedScreens.has(requested)) {
        setTimeout(() => {
          if (currentSession?.user && originalGo) originalGo(requested);
        }, 0);
      }
    };
  }

  window.haluraAuthReady = new Promise(resolve => {
    window.__resolveHaluraAuthReady = resolve;
  });

  db.auth.getSession().then(async ({ data, error }) => {
    if (error) console.warn("Halura auth session:", error.message);
    currentSession = data?.session || null;
    authReady = true;
    window.updateAuth();
    if (currentSession) {
      await loadProgress();
      if (pendingProtectedRoute && protectedScreens.has(pendingProtectedRoute) && originalGo) {
        const requested = pendingProtectedRoute;
        clearPendingRoute();
        originalGo(requested);
      }
    } else if (pendingProtectedRoute) {
      originalGo?.("signup", true);
      if (typeof window.authTab === "function") window.authTab("login");
    }
    if (window.__resolveHaluraAuthReady) window.__resolveHaluraAuthReady({ user: currentSession?.user || null });
    delete window.__resolveHaluraAuthReady;
  });

  db.auth.onAuthStateChange(async (event, session) => {
    currentSession = session;
    window.updateAuth();
    if (event === "SIGNED_OUT" && protectedScreens.has(history.state?.haluraScreen)) {
      clearPendingRoute();
      originalGo?.("home");
    }
    if (event === "PASSWORD_RECOVERY" && session) {
      const newPassword = window.prompt("رمز عبور جدید را وارد کن (حداقل ۶ نویسه):");
      if (newPassword && newPassword.length >= 6) {
        const { error } = await db.auth.updateUser({ password: newPassword });
        if (error) showMessage("تغییر رمز انجام نشد: " + error.message);
        else showMessage("رمز عبور حساب با موفقیت تغییر کرد.");
      } else if (newPassword !== null) {
        showMessage("رمز عبور باید حداقل ۶ نویسه باشد.");
      }
    }
    if (session) setTimeout(loadProgress, 0);
  });
})();