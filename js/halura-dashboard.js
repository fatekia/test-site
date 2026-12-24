/* Halura personal growth dashboard — persistent per-account progress */
(() => {
  const db = window.haluraSupabase;
  if (!db) { console.error("Halura dashboard: Supabase client unavailable."); return; }

  const PATHS = {
    calm: {name:"رستا", subtitle:"تعادل و زندگی", description:"چهار بخش مستقل برای شناخت تعادل، عادت‌ها، انرژی و مراقبت از خود.", domains:[
      ["تعادل در زندگی روزمره","زمان، مسئولیت‌ها، اولویت‌ها و هماهنگی بخش‌های مختلف زندگی"],
      ["عادت‌ها و سبک زندگی","روتین‌ها، انتخاب‌های روزانه و ساختن عادت‌های کوچک و پایدار"],
      ["انرژی، استراحت و بازیابی","شناخت انرژی، کیفیت استراحت و فرصت‌های بازیابی"],
      ["مراقبت از خود و مدیریت فشار","شناخت نیازها، مکث، مرزبندی و درخواست حمایت"]
    ]},
    self: {name:"ژرفا", subtitle:"خودشناسی و کشف", description:"شناخت ارزش‌ها، توانایی‌ها و شیوه فکرکردن برای انتخاب‌های آگاهانه‌تر.", domains:[
      ["خودشناسی و هویت","ویژگی‌ها، ارزش‌ها، باورها، علایق و توانایی‌ها"],
      ["رشد ذهنی و شناختی","تفکر انتقادی، خلاقیت، تمرکز، یادگیری و حل مسئله"],
      ["هدف، معنا و جهت زندگی","اولویت‌ها، خواسته‌ها، معنا و تصمیم‌های مهم زندگی"]
    ]},
    rel: {name:"مهرانا", subtitle:"روابط و ارتباط انسانی", description:"پرورش ارتباط مؤثر، همدلی و حضور سازنده‌تر در رابطه‌ها.", domains:[
      ["روابط و هوش اجتماعی","ارتباط مؤثر، همدلی، مرزبندی، حل تعارض، همکاری و مسئولیت اجتماعی"]
    ]},
    work: {name:"فردا", subtitle:"مهارت، توانمندی و آینده", description:"تبدیل شناخت و یادگیری به توانمندی، اقدام و پیشرفت واقعی.", domains:[
      ["مهارت و توانمندی","مهارت‌های دیجیتال، حرفه‌ای، سواد رسانه‌ای و یادگیری مستمر"],
      ["رشد شغلی و مالی","مسیر شغلی، کارآفرینی، نمونه‌کار، سواد مالی و بهره‌وری"]
    ]}
  };

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const fa = value => Number(value || 0).toLocaleString("fa-IR");
  const pathKeys = Object.keys(PATHS);

  function withTimeout(promise, label, ms = 12000) {
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label + " timeout")), ms); })
    ]).finally(() => clearTimeout(timer));
  }

  async function getUser() {
    // Read the locally stored session first; getUser() makes an extra Auth
    // network request before the dashboard can even display.
    const { data, error } = await withTimeout(db.auth.getSession(), "auth session");
    if (error) throw error;
    return data.session?.user || null;
  }

  async function openDashboard() {
    window.go("dashboard");
    const root = document.getElementById("dashboardContent");
    if (root) root.innerHTML = '<div class="hd-loading">در حال بررسی حساب کاربری…</div>';
    try {
      const user = await getUser();
      if (!user) {
        if (root) root.innerHTML = `
          <div class="hd-welcome">
            <div><span class="hd-kicker">فضای شخصی هالورا</span><h2>به فضای شخصی‌ات خوش آمدی</h2>
            <p>برای دیدن مسیرها و ذخیره پیشرفتت، ابتدا وارد حساب کاربری‌ات شو.</p>
            <button type="button" class="btn btn-primary" onclick="window.authTab('login');window.go('signup')">ورود به حساب</button>
            <button type="button" class="btn btn-line" onclick="window.authTab('signup');window.go('signup')">ساخت حساب جدید</button>
            </div>
          </div>`;
        return;
      }
      await renderDashboard(user);
    } catch (error) {
      if (root) root.innerHTML = '<div class="hd-error">دریافت اطلاعات حساب بیش از حد طول کشید یا با خطا روبه‌رو شد. اتصال را بررسی کن و دوباره «به‌روزرسانی» را بزن.</div>';
      console.error("Halura dashboard:", error);
    }
  }

  async function renderDashboard(knownUser) {
    const root = document.getElementById("dashboardContent");
    if (!root) return;
    root.innerHTML = '<div class="hd-loading">در حال بارگذاری مسیر رشد تو…</div>';
    try {
      const user = knownUser || await getUser();
      if (!user) {
        root.innerHTML = `<div class="hd-error">برای مشاهده صفحه شخصی، ابتدا وارد حساب کاربری‌ات شو. <button type="button" class="btn btn-primary" onclick="window.authTab('login');window.go('signup')">ورود به حساب</button></div>`;
        return;
      }

      const [profileRes, pathsRes, activityRes, goalsRes] = await withTimeout(Promise.all([
        db.from("user_profiles").select("display_name,created_at").eq("user_id", user.id).maybeSingle(),
        db.from("path_progress").select("path_key,status,progress_percent,current_stage,last_activity_at,updated_at").eq("user_id", user.id),
        db.from("user_activity_progress").select("path_key,domain_key,activity_key,activity_type,status,completed_at,updated_at").eq("user_id", user.id).order("updated_at",{ascending:false}).limit(12),
        db.from("user_goals").select("id,path_key,title,status,target_date").eq("user_id", user.id).eq("status","active").order("updated_at",{ascending:false}).limit(5)
      ]), "dashboard data");
      for (const result of [profileRes,pathsRes,activityRes,goalsRes]) if (result.error) throw result.error;

      const profile = profileRes.data || {};
      const pathRows = pathsRes.data || [];
      const activities = activityRes.data || [];
      const goals = goalsRes.data || [];
      const name = profile.display_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "همراه هالورا";
      const map = Object.fromEntries(pathRows.map(row => [row.path_key,row]));
      const started = pathRows.filter(row => row.status !== "not_started").length;
      const completedActivities = activities.filter(row => row.status === "completed").length;
      const recent = activities[0];

      root.innerHTML = `
        <div class="hd-welcome">
          <div><span class="hd-kicker">فضای شخصی هالورا</span><h2>خوش برگشتی، ${esc(name)}</h2><p>هر وقت آماده‌ای، از همان‌جایی که مانده‌ای ادامه بده.</p></div>
          <div class="hd-mark" aria-hidden="true">✧</div>
        </div>
        <div class="hd-overview">
          <div><span>مسیرهای آغازشده</span><strong>${fa(started)} از ۴</strong></div>
          <div><span>فعالیت‌های تکمیل‌شده</span><strong>${fa(completedActivities)}</strong></div>
          <div><span>هدف‌های فعال</span><strong>${fa(goals.length)}</strong></div>
        </div>
        <div class="hd-section-head"><div><span class="hd-kicker">نقشه رشد من</span><h3>چهار مسیر تو</h3></div><p>هر مسیر را جداگانه ادامه بده؛ پیشرفت مسیرهای دیگر محفوظ می‌ماند.</p></div>
        <div class="hd-path-grid">
          ${pathKeys.map(key => {
            const row = map[key] || {status:"not_started",progress_percent:0};
            const pct = Math.max(0,Math.min(100,Number(row.progress_percent)||0));
            const status = row.status === "completed" ? "تکمیل‌شده" : row.status === "in_progress" ? "در حال پیشرفت" : "هنوز شروع نشده";
            const last = row.last_activity_at ? new Date(row.last_activity_at).toLocaleDateString("fa-IR") : "هنوز فعالیتی ثبت نشده";
            return `<article class="hd-path-card" data-path="${key}">
              <div class="hd-path-top"><span class="hd-path-dot"></span><span>${esc(PATHS[key].name)}</span><small>${status}</small></div>
              <h4>${esc(PATHS[key].subtitle)}</h4><p>${esc(PATHS[key].description)}</p>
              <div class="hd-progress"><span style="width:${pct}%"></span></div>
              <div class="hd-path-meta"><span>${pct ? fa(pct)+"٪ پیشرفت" : row.status === "in_progress" ? "شروع شده" : "هنوز آغاز نشده"}</span><span>آخرین فعالیت: ${esc(last)}</span></div>
              <button type="button" class="hd-link-btn" onclick="window.openGrowthPath('${key}')">${row.status === "not_started" ? "آشنایی و شروع مسیر" : "ادامه مسیر"} ←</button>
            </article>`;
          }).join("")}
        </div>
        <div class="hd-treasure-entry"><div><span class="hd-kicker">منابع و ابزارهای رشد</span><h3>گنجینه رشد هالورا</h3><p>کتاب‌ها، تمرین‌ها، آموزش‌ها و برنامه‌های متناسب با چهار مسیر؛ همراه با یادداشت‌ها و ثبت پیشرفت.</p></div><button type="button" class="btn btn-primary" onclick="window.openHaluraTreasure()">ورود به گنجینه ←</button></div>
        <div class="hd-lower-grid">
          <section class="hd-panel"><div class="hd-section-head"><div><span class="hd-kicker">ادامه از آخرین نقطه</span><h3>آخرین فعالیت من</h3></div></div>
            ${recent ? `<p class="hd-recent-title">${esc(recent.activity_key.replace(/^(assessment:)/,"آزمون: "))}</p><p class="hd-muted">وضعیت: ${recent.status === "completed" ? "تکمیل‌شده" : "در حال انجام"}</p><button class="hd-link-btn" onclick="window.openGrowthPath('${recent.path_key}')">بازگشت به این مسیر ←</button>` : '<p class="hd-muted">هنوز فعالیتی ثبت نکرده‌ای. می‌توانی از هرکدام از چهار مسیر شروع کنی.</p>'}
          </section>
          <section class="hd-panel"><div class="hd-section-head"><div><span class="hd-kicker">قدم‌های کوچک</span><h3>هدف‌های من</h3></div></div>
            ${goals.length ? goals.map(goal=>`<div class="hd-goal-row"><span>◇</span><span>${esc(goal.title)}</span></div>`).join("") : '<p class="hd-muted">بخش هدف‌گذاری آماده ثبت اطلاعات است؛ می‌توانیم در مرحله بعد ابزار ساخت و پیگیری هدف را به آن اضافه کنیم.</p>'}
          </section>
        </div>
        <p class="hd-private-note">اطلاعات و پیشرفت این صفحه به حساب کاربری تو متصل است.</p>`;
    } catch (error) {
      root.innerHTML = '<div class="hd-error"><p>بارگذاری اطلاعات کامل نشد. اطلاعات حساب در پایگاه داده محفوظ است؛ می‌توانی دوباره تلاش کنی.</p><button type="button" class="btn btn-line" onclick="window.renderHaluraDashboard()">تلاش دوباره</button></div>';
      console.error("Halura dashboard load:", error);
    }
  }

  function openGrowthPath(key) {
    const path = PATHS[key];
    if (!path) return;
    window.activeHaluraPath = key;
    if (typeof window.selectPathTab === "function") window.selectPathTab(key);
    const root = document.getElementById("growthPathContent");
    if (!root) return;
    root.innerHTML = `
      <div class="hd-welcome hd-path-detail-head"><div><span class="hd-kicker">مسیر رشد تو</span><h2>${esc(path.name)}</h2><p>${esc(path.description)}</p></div></div>
      <div class="hd-domain-grid">
        ${path.domains.map((domain,index)=>`<article class="hd-domain-card"><span class="hd-domain-number">${fa(index+1)}</span><h3>${esc(domain[0])}</h3><p>${esc(domain[1])}</p></article>`).join("")}
      </div>
      <div class="hd-path-actions"><button type="button" class="btn btn-primary" onclick="window.startPathAssessment('${key}')">شروع ارزیابی این مسیر ←</button><button type="button" class="btn btn-line" onclick="window.openDashboard()">بازگشت به صفحه شخصی</button></div>
      <p class="hd-private-note">این حوزه‌ها نقشه محتوایی مسیر هستند. آموزش‌ها و تمرین‌های مرحله‌ای به‌تدریج به آن‌ها اضافه می‌شوند.</p>`;
    window.go("growth-path");
  }

  async function saveActivity(activity) {
    try {
      const user = await getUser();
      if (!user) return;
      const now = new Date().toISOString();
      const pathKey = activity.path_key || window.activeHaluraPath || "calm";
      const payload = {
        user_id:user.id, path_key:pathKey, domain_key:activity.domain_key || "general",
        activity_key:activity.activity_key, activity_type:activity.activity_type || "assessment",
        status:activity.status || "in_progress", progress_data:activity.progress_data || {},
        started_at:activity.started_at || now, completed_at:activity.status === "completed" ? now : null,
        updated_at:now
      };
      const {error} = await db.from("user_activity_progress").upsert(payload,{onConflict:"user_id,activity_key"});
      if (error) throw error;
      await db.from("path_progress").upsert({
        user_id:user.id,path_key:pathKey,status:"in_progress",
        current_stage:activity.activity_key,last_activity_at:now,updated_at:now
      },{onConflict:"user_id,path_key"});
    } catch (error) { console.warn("Halura activity save:",error.message); }
  }

  window.openDashboard = openDashboard;
  window.renderHaluraDashboard = renderDashboard;
  window.openGrowthPath = openGrowthPath;
  window.haluraSaveActivity = saveActivity;
  window.haluraGrowthPaths = PATHS;

  const originalUpdateAuth = window.updateAuth;
  window.updateAuth = function() {
    if (typeof originalUpdateAuth === "function") originalUpdateAuth();
    db.auth.getSession().then(({data}) => {
      const area = document.getElementById("authArea");
      if (!area) return;
      area.querySelector(".hd-dashboard-nav")?.remove();
      if (data?.session?.user) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "auth-btn hd-dashboard-nav";
        button.textContent = "مسیر شخصی من";
        button.addEventListener("click", openDashboard);
        area.insertBefore(button, area.firstChild);
      }
    });
  };
  window.updateAuth();

  const originalStartTest = window.startTest;
  if (typeof originalStartTest === "function") {
    window.startTest = function(testId) {
      const result = originalStartTest.apply(this,arguments);
      const pathKey = document.querySelector(".journey-tab.active")?.dataset.path || window.activeHaluraPath || "calm";
      saveActivity({path_key:pathKey,activity_key:"assessment:"+testId,activity_type:"assessment",status:"in_progress"});
      return result;
    };
  }
})();