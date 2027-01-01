/* Halura Treasure — content library, private notes and growth tracking. */
(() => {
  "use strict";
  const db = window.haluraSupabase;
  if (!db) { console.error("Halura Treasure: Supabase client unavailable."); return; }

  const PATHS = {
    calm:{name:"رستا",subtitle:"تعادل و زندگی"},
    self:{name:"ژرفا",subtitle:"خودشناسی و کشف"},
    rel:{name:"مهرانا",subtitle:"روابط و ارتباط انسانی"},
    work:{name:"فردا",subtitle:"مهارت، توانمندی و آینده"}
  };
  const TYPE_NAMES = {
    book:"کتاب", exercise:"تمرین", breathing:"تنفس و آرام‌سازی",
    movement:"فعالیت", audio:"محتوای صوتی", course:"برنامه رشد", article:"آموزش"
  };
  const PRACTICE_GROUPS = {
    practical:{title:"تمرین‌های عملی",short:"عملی",description:"تمرین‌هایی برای انجام یک اقدام یا به‌کارگیری آموخته‌ها در زندگی واقعی."},
    reflection:{title:"تمرین‌های تأملی",short:"تأملی",description:"تمرین‌هایی برای مشاهده، فکرکردن و شناخت بهتر تجربه‌ها و الگوهای شخصی."}
  };
  function practiceGroupFor(item) {
    const tags = Array.isArray(item.tags) ? item.tags.join(" ") : String(item.tags || "");
    const text = (String(item.title || "") + " " + String(item.summary || "") + " " + tags).toLowerCase();
    if (item.practice_group === "practical" || item.practice_group === "reflection") return item.practice_group;
    if (/(تأمل|تامل|خودشناسی|یادداشت|ارزش‌ها|ارزش ها|احساس|هیجان|بازاندیش|مشاهده.?ی خود|reflection)/i.test(text)) return "reflection";
    if (/(عملی|کاربردی|اجرا در|گفت.?وگو|مهارت|حل مسئله|تصمیم‌گیری|تصمیم گیری|اقدام|عادت|برنامه.?ریزی|practical)/i.test(text)) return "practical";
    if (["article"].includes(item.content_type)) return "reflection";
    return "practical";
  }
  const state = {
    user:null, isAdmin:false, tab:"library", path:"calm", category:"", group:"all",
    query:"", categories:[], catalog:[], full:[], notes:[], progress:[], assessmentHistory:[], introProfile:null,
    recommendations:[], categoryLinks:[], resources:[], packages:[], entitlements:[], paymentRecords:[], assessmentScores:{calm:{},self:{},rel:{},work:{}},
    rastaAiConversationId:null, rastaAiMessages:[], rastaAiBusy:false, rastaAiStatus:"",
    busy:false
  };
  const root = () => document.getElementById("treasureContent");
  function renderSteps(steps) {
    if (!Array.isArray(steps) || !steps.length) return "";
    const rows = steps.map(step => {
      if (step && typeof step === "object" && !Array.isArray(step)) {
        const title = step.title || step.label || step.name || "";
        const description = step.description || step.detail || step.text || step.content || "";
        const extra = Object.entries(step).filter(([key, value]) => !["title","label","name","description","detail","text","content","id","order"].includes(key) && ["string","number"].includes(typeof value)).map(([, value]) => String(value)).filter(Boolean);
        const body = description || extra.join(" · ");
        if (!title && !body) return "";
        return "<li>" + (title ? "<b>" + esc(title) + "</b>" : "") + (body ? "<p>" + esc(body) + "</p>" : "") + "</li>";
      }
      return step == null || step === "" ? "" : "<li>" + esc(step) + "</li>";
    }).filter(Boolean);
    return rows.length ? '<ol class="ht-content-steps">' + rows.join("") + "</ol>" : "";
  }
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
  const fa = value => Number(value || 0).toLocaleString("fa-IR");
  const XP_EMBLEM = '<svg viewBox="0 0 40 40" focusable="false" aria-hidden="true"><path d="M20 30V17" fill="none" stroke="#526D52" stroke-width="2.2" stroke-linecap="round"/><path d="M20 21C12.8 21 9.5 16.8 9.5 11.5c6.8 0 10.5 3.8 10.5 9.5Z" fill="#78936E" stroke="#526D52" stroke-width="1"/><path d="M20 17.5c0-6.2 3.9-10 10.5-10 0 5.7-3.7 10-10.5 10Z" fill="#A9B98F" stroke="#526D52" stroke-width="1"/><path d="M13 30h14" stroke="#B99A62" stroke-width="1.8" stroke-linecap="round"/><circle cx="30.5" cy="27.5" r="2" fill="#D6B77D"/></svg>';
  const dateFa = value => value ? new Date(value).toLocaleDateString("fa-IR") : "";
  const fullById = () => Object.fromEntries(state.full.map(item => [item.id,item]));
  const contentProgress = () => Object.fromEntries(state.progress.filter(row => row.content_id).map(row => [row.content_id,row]));
  const safeUrl = value => {
    try { const u = new URL(value); return ["https:","http:"].includes(u.protocol) ? u.href : ""; }
    catch (_) { return ""; }
  };

  async function getUser() {
    // Auth session retrieval can occasionally stall on a slow first load.
    // Bound the wait so loadTreasure can trigger its automatic retry.
    const {data,error} = await withTreasureTimeout(
      db.auth.getSession(),15000,"بررسی نشست کاربر"
    );
    if (error) throw error;
    return data.session?.user || null;
  }

  const TREASURE_PATH_KEY = "halura_treasure_active_path";
  function saveActiveTreasurePath(pathKey) {
    if (!PATHS[pathKey]) return;
    try { localStorage.setItem(TREASURE_PATH_KEY, pathKey); } catch (_) {}
  }
  function restoreActiveTreasurePath() {
    try {
      const saved = localStorage.getItem(TREASURE_PATH_KEY);
      if (PATHS[saved]) state.path = saved;
    } catch (_) {}
  }

  window.openHaluraTreasure = function(pathKey) {
    if (PATHS[pathKey]) {
      state.path = pathKey;
      saveActiveTreasurePath(pathKey);
    }
    state.tab = "library";
    state.category = "";
    state.group = "all";
    window.go("treasure");
  };

  function packageTestKey(slug) { return "halura_test_package_access_" + slug; }
  function packageTestActive(slug) {
    try {
      const value = localStorage.getItem(packageTestKey(slug));
      if (!value) return false;
      if (value === "1") { localStorage.removeItem(packageTestKey(slug)); return false; }
      const expiry = new Date(value).getTime();
      if (!Number.isFinite(expiry) || expiry <= Date.now()) {
        localStorage.removeItem(packageTestKey(slug));
        return false;
      }
      return true;
    } catch (_) { return false; }
  }
  
  function ensureTestCheckoutStyles() {
    if (document.getElementById("ht-test-checkout-style")) return;
    const style = document.createElement("style");
    style.id = "ht-test-checkout-style";
    style.textContent = `
      .ht-checkout-backdrop{position:fixed;inset:0;z-index:10020;display:grid;place-items:center;padding:14px;background:linear-gradient(rgba(28,35,27,.42),rgba(28,35,27,.42)),url("images/halora-landscape.svg?v=5") center/cover no-repeat}
      .ht-checkout-dialog{position:relative;width:min(100%,390px);background:#fffefa;border:1px solid #e6e8df;border-radius:18px;box-shadow:0 18px 55px #15201235;color:#343b31;padding:20px}
      .ht-checkout-brand{display:flex;align-items:center;justify-content:space-between}
      .ht-checkout-brand b{font-size:1rem;color:#40523b}
      .ht-checkout-close{border:0;background:transparent;color:#7b8276;font-size:1.35rem;cursor:pointer}
      .ht-checkout-title{font-size:1.12rem;margin:14px 0;color:#30392e}
      .ht-checkout-order{padding:14px;border:1px solid #e5e8df;border-radius:13px;background:#fff}
      .ht-checkout-order small{display:block;color:#788071;font-size:.74rem;margin-bottom:5px}
      .ht-checkout-order b{font-size:.94rem;color:#374332}
      .ht-checkout-total{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid #e9ebe5}
      .ht-checkout-total span{font-size:.82rem;color:#5e6859}
      .ht-checkout-total strong{font-size:1rem;color:#405b39}
      .ht-checkout-warning{font-size:.76rem;color:#8a6a37;margin:11px 0 0}
      .ht-checkout-consent{display:flex;align-items:center;gap:8px;font-size:.76rem;color:#5e665a;margin:14px 0}
      .ht-checkout-consent input{accent-color:#657d5d}
      .ht-checkout-actions{display:flex;gap:8px;margin-top:14px}
      .ht-checkout-primary,.ht-checkout-secondary{border:0;border-radius:11px;padding:11px 13px;font:inherit;font-size:.82rem;font-weight:750;cursor:pointer}
      .ht-checkout-primary{flex:1;background:#607a58;color:#fff}
      .ht-checkout-primary:disabled{opacity:.42;cursor:not-allowed}
      .ht-checkout-secondary{background:#f0f1eb;color:#586151}
      .ht-checkout-success{text-align:center;padding:24px 12px}
      .ht-checkout-success-mark{width:58px;height:58px;display:grid;place-items:center;margin:0 auto 13px;border-radius:50%;background:#e8f1e4;color:#55794d;font-size:1.8rem}
      .ht-checkout-success h3{font-size:1.15rem;color:#3e5938;margin:0 0 8px}
      .ht-checkout-success p{font-size:.82rem;line-height:1.8;color:#697164;margin:0 0 12px}
      .ht-checkout-receipt,.ht-checkout-success .ht-checkout-warning{font-size:.74rem;color:#697164;margin:12px 0}
      .ht-checkout-success .ht-checkout-primary{width:100%}
      @media(max-width:420px){.ht-checkout-dialog{padding:17px;border-radius:16px}}
    `;
    document.head.appendChild(style);
  }

  function closeTestCheckout() {
    document.getElementById("ht-test-checkout")?.remove();
  }

  function testPriceLabel(pkg) {
    if (pkg.price_amount != null) {
      const amount = Number(pkg.price_amount);
      if (pkg.currency === "IRR") return fa(Math.round(amount / 10)) + " تومان";
      return fa(amount) + (pkg.currency === "IRT" ? " تومان" : " " + esc(pkg.currency || ""));
    }
    if (pkg.slug === "rasta-growth-plan") return "۵۰۰٬۰۰۰ تومان";
    return "مبلغ در حال تنظیم";
  }

  function renderTestCheckout(pkg, targetPath) {
    closeTestCheckout();
    ensureTestCheckoutStyles();
    const fullPkg = state.packages.find(item => item.slug === "halura-growth-toolkit" && item.is_active);
    const isSinglePath = Array.isArray(pkg.path_keys) && pkg.path_keys.length === 1;
    const showOffer = isSinglePath && fullPkg && fullPkg.id !== pkg.id;
    let selectedPkg = pkg;
    const overlay = document.createElement("div");
    overlay.id = "ht-test-checkout";
    overlay.className = "ht-checkout-backdrop";
    overlay.innerHTML =
      '<section class="ht-checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="ht-checkout-title">' +
        '<header class="ht-checkout-brand"><b>هالورا</b><button class="ht-checkout-close" type="button" aria-label="بستن">×</button></header>' +
        '<h2 class="ht-checkout-title" id="ht-checkout-title">خرید اشتراک یک‌ماهه</h2>' +
        '<div class="ht-checkout-order"><small>گنجینه انتخاب‌شده</small><b data-ht-selected-title>' + esc(pkg.title || "گنجینه رشد هالورا") + '</b>' +
        '<div class="ht-checkout-total"><span>مبلغ اشتراک</span><strong data-ht-selected-price>' + testPriceLabel(pkg) + '</strong></div></div>' +
        (showOffer ?
          '<label class="ht-checkout-consent ht-checkout-offer" style="align-items:flex-start;padding:12px;border:1px solid #d9e3d3;border-radius:12px;background:#f5f8f2;line-height:1.8">' +
          '<input id="ht-full-offer" type="checkbox" style="margin-top:5px">' +
          '<span><b>آفر ویژه هالورا</b><br>با انتخاب این پیشنهاد، به‌جای یک مسیر، هر چهار گنجینه را برای یک ماه فعال کن.<br><b>' + testPriceLabel(fullPkg) + '</b></span></label>' : '') +
        '<p class="ht-checkout-warning">درگاه پرداخت هنوز فعال نشده است؛ فعلاً پرداخت واقعی انجام نمی‌شود.</p>' +
        '<label class="ht-checkout-consent"><input id="ht-checkout-confirm" type="checkbox"><span>متوجه شدم</span></label>' +
        '<div class="ht-checkout-actions"><button type="button" class="ht-checkout-secondary" data-ht-checkout-back>بازگشت</button><button type="button" class="ht-checkout-primary" data-ht-checkout-pay disabled>' + (state.isAdmin ? 'تأیید آزمایشی' : 'ادامه خرید') + '</button></div>' +
        '</section>';
    document.body.appendChild(overlay);
    const checkbox = overlay.querySelector("#ht-checkout-confirm");
    const pay = overlay.querySelector("[data-ht-checkout-pay]");
    const offer = overlay.querySelector("#ht-full-offer");
    if (offer) offer.addEventListener("change", () => {
      selectedPkg = offer.checked ? fullPkg : pkg;
      overlay.querySelector("[data-ht-selected-title]").textContent = selectedPkg.title;
      overlay.querySelector("[data-ht-selected-price]").textContent = testPriceLabel(selectedPkg);
    });
    checkbox.addEventListener("change", () => { pay.disabled = !checkbox.checked; });
    overlay.querySelector(".ht-checkout-close").addEventListener("click", closeTestCheckout);
    overlay.querySelector("[data-ht-checkout-back]").addEventListener("click", closeTestCheckout);
    pay.addEventListener("click", () => {
      if (!checkbox.checked) return;
      if (!state.isAdmin) {
        overlay.querySelector(".ht-checkout-warning").textContent = "درگاه پرداخت واقعی هنوز متصل نشده است. پس از اتصال درگاه، خرید برای همه کاربران فعال می‌شود.";
        return;
      }
      try {
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        localStorage.setItem(packageTestKey(selectedPkg.slug), expiresAt);
      } catch (_) {
        overlay.querySelector(".ht-checkout-warning").textContent = "مرورگر اجازه ذخیره وضعیت آزمایشی را نداد. لطفاً تنظیمات ذخیره‌سازی مرورگر را بررسی کن.";
        return;
      }
      state.path = targetPath;
      state.tab = "library";
      renderTestCheckoutSuccess(selectedPkg, targetPath);
    });
    overlay.addEventListener("click", event => { if (event.target === overlay) closeTestCheckout(); });
    overlay.addEventListener("keydown", event => { if (event.key === "Escape") closeTestCheckout(); });
    pay.focus();
  }

  function renderTestCheckoutSuccess(pkg, targetPath) {
    const overlay = document.getElementById("ht-test-checkout");
    if (!overlay) return;
    const allPaths = Array.isArray(pkg.path_keys) && pkg.path_keys.length === 4;
    overlay.innerHTML =
      '<section class="ht-checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="ht-checkout-success-title">' +
        '<div class="ht-checkout-success"><div class="ht-checkout-success-mark">✓</div>' +
        '<span class="ht-kicker">پایان شبیه‌سازی خرید</span><h3 id="ht-checkout-success-title">خرید آزمایشی با موفقیت انجام شد!</h3>' +
        '<p>دسترسی آزمایشی <b>' + esc(allPaths ? "هر چهار گنجینه هالورا" : (pkg.title || "گنجینه رشد")) + '</b> برای حساب مدیریتی، به مدت ۳۰ روز روی همین مرورگر فعال شد.</p>' +
        '<div class="ht-checkout-receipt">کد پیگیری آزمایشی: <b>TEST-' + String(Date.now()).slice(-8) + '</b><br>این کد رسید بانکی یا شماره تراکنش واقعی نیست.</div>' +
        '<div class="ht-checkout-warning">هیچ پولی کسر نشده و هیچ پرداخت بانکی یا سابقه خرید واقعی در سوپابیس ثبت نشده است. این دسترسی فقط برای آزمایش مدیریتی است.</div>' +
        '<button type="button" class="ht-checkout-primary" data-ht-checkout-enter>ورود به گنجینه رشد</button></div></section>';
    launchTestConfetti();
    overlay.querySelector("[data-ht-checkout-enter]").addEventListener("click", () => {
      closeTestCheckout();
      window.openHaluraTreasure(targetPath);
    });
  }

  function launchTestConfetti() {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10030";
    canvas.width = window.innerWidth * (window.devicePixelRatio || 1);
    canvas.height = window.innerHeight * (window.devicePixelRatio || 1);
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) { canvas.remove(); return; }
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    const colors = ["#6f8d62","#d8a6a0","#e6c46c","#9a8ac0","#7bb7b0","#e49b65","#d8d6a5","#91a8cb"];
    const pieces = Array.from({length:145}, () => ({
      x:window.innerWidth/2+(Math.random()-.5)*260,y:window.innerHeight*.38,
      vx:(Math.random()-.5)*10,vy:-Math.random()*12-3,
      w:Math.random()*7+4,h:Math.random()*5+3,
      angle:Math.random()*Math.PI,spin:(Math.random()-.5)*.24,
      color:colors[Math.floor(Math.random()*colors.length)]
    }));
    let frame=0;
    (function tick(){
      frame++;
      ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
      for(const p of pieces){
        p.vy+=.32;p.x+=p.vx;p.y+=p.vy;p.angle+=p.spin;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=p.color;
        ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore();
      }
      if(frame<165) requestAnimationFrame(tick); else canvas.remove();
    })();
  }

  window.haluraStartTestPurchase = async function(slug, preferredPath) {
    let pkg = state.packages.find(item => item.slug === slug);
    if (!pkg) {
      const lookup = await db.from("growth_packages").select("id,slug,title,subtitle,description,path_keys,price_amount,currency,is_active").eq("slug",slug).eq("is_active",true).maybeSingle();
      if (lookup.error || !lookup.data) { alert("اطلاعات گنجینه در دسترس نیست. بارگذاری را دوباره امتحان کن."); return; }
      pkg = lookup.data; state.packages.push(pkg);
    }
    const {data,error} = await db.auth.getSession();
    if (error || !data.session?.user) {
      alert("برای ادامه، ابتدا وارد حساب کاربری‌ات شو.");
      if (typeof window.authTab === "function") window.authTab("login");
      window.go("signup");
      return;
    }
    const adminCheck = await db.from("halura_admins").select("user_id").eq("user_id",data.session.user.id).maybeSingle();
    state.isAdmin = !adminCheck.error && !!adminCheck.data;
    const allowedPaths = (pkg.path_keys || []).filter(key => PATHS[key]);
    const targetPath = preferredPath && allowedPaths.includes(preferredPath) ? preferredPath : (allowedPaths[0] || state.path);
    if (hasPathAccess(targetPath)) { window.openHaluraTreasure(targetPath); return; }
    renderTestCheckout(pkg, targetPath);
  };




  const withTreasureTimeout = (promise, ms, label) => Promise.race([
    promise,
    new Promise((_,reject) => setTimeout(() => reject(new Error(label + " بیش از زمان معمول طول کشید.")),ms))
  ]);

  async function loadTreasure(retryAttempt=0) {
    restoreActiveTreasurePath();
    const el = root();
    if (!el) return;
    el.innerHTML = '<div class="ht-loading">در حال آماده‌سازی گنجینه رشد هالورا…</div>';
    let stage = "شروع بارگذاری";
    try {
      stage = "بررسی نشست کاربر";
      const user = await withTreasureTimeout(getUser(),15000,"بررسی نشست کاربر");
      state.user = user;
      state.rastaAiConversationId = null;
      state.rastaAiMessages = [];
      if (!user) {
        el.innerHTML = '<div class="ht-empty"><span class="ht-kicker">گنجینه رشد هالورا</span><h2>برای ورود به فضای شخصی گنجینه، وارد حساب کاربری‌ات شو.</h2><p>یادداشت‌ها و پیشرفت‌ها فقط در حساب خودت ذخیره می‌شوند.</p><button class="btn btn-primary" type="button" id="ht-login">ورود به حساب</button></div>';
        el.querySelector("#ht-login")?.addEventListener("click", () => { window.authTab("login"); window.go("signup"); });
        return;
      }
      const savedChat = await db.from("ai_conversations").select("id,messages").eq("user_id",user.id)
        .eq("title","همراه رشد " + PATHS[state.path].name).order("updated_at",{ascending:false}).limit(1).maybeSingle();
      if (!savedChat.error && savedChat.data) {
        state.rastaAiConversationId = savedChat.data.id;
        state.rastaAiMessages = Array.isArray(savedChat.data.messages) ? savedChat.data.messages.filter(item => item && ["user","assistant"].includes(item.role) && typeof item.content === "string").slice(-30) : [];
      }

      stage = "دریافت اطلاعات گنجینه از پایگاه داده";
      const results = await withTreasureTimeout(Promise.all([
        db.from("treasure_categories").select("id,category_key,path_key,slug,title,description,content_type,sort_order").eq("is_active",true).order("sort_order"),
        db.from("growth_content_catalog").select("id,slug,content_type,title,path_keys,tags,practice_group,duration_minutes,difficulty,access_level,package_slug,assessment_targets").eq("is_published",true).order("title"),
        db.from("growth_content").select("id,slug,content_type,title,creator,summary,instructions,duration_minutes,difficulty,path_keys,tags,practice_group,assessment_targets,source_name,source_url,safety_note,access_level,package_slug,learning_objective,expected_outcome,recommended_when,audience_notes,steps,review_status,ai_eligible,is_published,updated_at,related_content_ids"),
        db.from("user_notes").select("id,path_key,title,body,note_type,is_ai_share_allowed,created_at,updated_at").is("archived_at",null).order("updated_at",{ascending:false}).limit(80),
        db.from("user_activity_progress").select("id,path_key,activity_key,activity_type,status,progress_data,content_id,completed_at,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(300),
        db.from("ai_recommendations").select("id,path_key,content_id,title,reason,status,created_at").order("created_at",{ascending:false}).limit(12),
        db.from("halura_admins").select("user_id").eq("user_id",user.id).maybeSingle(),
        db.from("growth_content_categories").select("content_id,category_id"),
        db.from("growth_packages").select("id,slug,title,subtitle,description,path_keys,price_amount,currency,is_active").eq("is_active",true).order("title"),
        db.from("user_entitlements").select("package_id,status,starts_at,expires_at").eq("user_id",user.id),
        db.from("payment_records").select("package_id,status,verified_at,created_at").eq("user_id",user.id).eq("status","paid").not("verified_at","is",null),
        db.from("assessment_results").select("path_key,test_id,result_data,completed_at").eq("user_id",user.id).order("completed_at",{ascending:false}).limit(100),
        db.from("user_progress").select("intro_answers,suggested_path,intro_completed_at,intro_version").eq("user_id",user.id).maybeSingle()
      ]),20000,"دریافت اطلاعات گنجینه");
      stage = "بررسی پاسخ‌های پایگاه داده";
      const required = results.slice(0,6);
      for (const result of required) if (result.error) throw result.error;
      state.categories = results[0].data || [];
      state.catalog = results[1].data || [];
      state.full = results[2].data || [];
      state.notes = results[3].data || [];
      state.progress = results[4].data || [];
      state.assessmentScores = assessmentScoresByPath(state.progress);
      state.recommendations = results[5].data || [];
      state.isAdmin = !results[6].error && !!results[6].data;
      state.categoryLinks = results[7].error ? [] : (results[7].data || []);
      state.packages = results[8].error ? [] : (results[8].data || []);
      state.entitlements = results[9].error ? [] : (results[9].data || []);
      state.paymentRecords = results[10].error ? [] : (results[10].data || []);
      state.assessmentHistory = results[11].error ? [] : (results[11].data || []);
      const introRow = results[12].error ? null : results[12].data;
      state.introProfile = Array.isArray(introRow?.intro_answers) && introRow.intro_answers.length === 6
        ? { answers: introRow.intro_answers, suggestedPath: introRow.suggested_path || null,
            completedAt: introRow.intro_completed_at || null, version: introRow.intro_version || 1 }
        : null;

      stage = "آماده‌سازی محتوای گنجینه";
      const ids = state.full.map(item => item.id);
      if (ids.length) {
        const res = await withTreasureTimeout(db.from("content_resources").select("id,content_id,resource_type,title,url,description,sort_order").in("content_id",ids).order("sort_order"),15000,"دریافت منابع گنجینه");
        state.resources = res.error ? [] : (res.data || []);
      } else state.resources = [];
      if (!PATHS[state.path]) state.path = "calm";
      stage = "ساخت نمای گنجینه";
      render();
    } catch (error) {
      console.error("Halura Treasure:",error);
      if (retryAttempt < 1 && root() === el) {
        el.innerHTML = '<div class="ht-loading">اتصال کمی طول کشید؛ گنجینه در حال تلاش دوباره است…</div>';
        setTimeout(() => { if (root() === el) loadTreasure(retryAttempt + 1); },1200);
        return;
      }
      const detail = esc(error?.message || error?.details || error?.hint || "خطای نامشخص");
      const trace = esc(String(error?.stack || "").split("\\n").slice(0,4).join(" | "));
      el.innerHTML = '<div class="ht-empty"><h2>بارگذاری گنجینه کامل نشد.</h2><p>مرحله: ' + esc(stage) + '</p><p>جزئیات: ' + detail + '</p><small style="display:block;direction:ltr;text-align:left;overflow-wrap:anywhere">' + trace + '</small><button type="button" class="btn btn-line" id="ht-retry">تلاش دوباره</button></div>';
      el.querySelector("#ht-retry")?.addEventListener("click",() => loadTreasure(0));
    }
  }

  function render() {
    const el = root();
    if (!el) return;
    const tabs = [
      ["library","تمرین‌ها و برنامه‌ها","library"],
      ["media","کتاب‌ها و پادکست‌ها","book-open"],
      ["companion","همراه هوشمند","message-circle-heart"],
      ["review","مرور پیشرفت","chart-no-axes-combined"],
      ["notes","دفتر من","notebook-pen"]
    ];
    if (state.isAdmin) tabs.push(["admin","مدیریت محتوا","settings"]);
    el.innerHTML =
      '<div class="ht-header"><div class="ht-header-copy"><span class="ht-kicker">گنجینه اختصاصی مسیر '+esc(PATHS[state.path].name)+'</span><h2>گنجینه رشد '+esc(PATHS[state.path].name)+'</h2></div><div class="ht-header-mascot" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53" fill="#DCE8D2" opacity=".24"/><circle cx="60" cy="55" r="42" fill="#E3EBDD" stroke="#F5EEDC" stroke-width="3"/><path d="M27 55A33 33 0 1 1 93 55" fill="none" stroke="#718B68" stroke-width="4" stroke-linecap="round"/><path d="M39 37Q60 22 81 37" fill="none" stroke="#A7B88A" stroke-width="2.5" stroke-linecap="round"/><path d="M46 57q4-4 8 0M66 57q4-4 8 0" fill="none" stroke="#435A47" stroke-width="3" stroke-linecap="round"/><path d="M52 72Q60 78 68 72" fill="none" stroke="#64795B" stroke-width="2.5" stroke-linecap="round"/><path d="M44 100Q60 94 76 100" fill="none" stroke="#B99A62" stroke-width="2" stroke-linecap="round"/></svg></div><div class="ht-aura-total"><span class="ht-aura-emblem">' + XP_EMBLEM + '</span><span><b>' + fa((state.progress||[]).filter(row=>row.status==="completed").reduce((sum,row)=>{const weights={daily:10,weekly:20,practical:15,reflection:10};const group=row.progress_data?.xp_group||"daily";return sum+(row.activity_type==="exercise"?(weights[group]||10):0);},0)) + '</b><small>اورای من</small></span></div></div>' +
      '<div class="ht-tabs" role="tablist">' + tabs.map(t =>
        '<button type="button" role="tab" aria-selected="' + (state.tab===t[0]?'true':'false') + '" class="' + (state.tab===t[0]?'active':'') + '" data-ht-tab="' + t[0] + '">' + esc(t[1]) + '</button>'
      ).join("") + '</div>' +
      '<div id="ht-tab-content">' + renderTab() + '</div>';
  }


  function activeEntitlementForPath(pathKey) {
    const now = Date.now();
    const eligible = state.packages.filter(pkg => (pkg.path_keys || []).includes(pathKey));
    return state.entitlements.find(row => {
      const pkg = eligible.find(item => item.id === row.package_id);
      return !!pkg && row.status === "active" &&
        !!row.expires_at && new Date(row.expires_at).getTime() > now &&
        (!row.starts_at || new Date(row.starts_at).getTime() <= now);
    }) || null;
  }

  function hasPathAccess(pathKey) {
    if (state.isAdmin && state.packages.some(pkg =>
      (pkg.path_keys || []).includes(pathKey) && packageTestActive(pkg.slug)
    )) return true;
    return !!activeEntitlementForPath(pathKey);
  }

  function canAccessContent(item) {
    if (item.access_level !== "paid") return true;
    const paths = Array.isArray(item.path_keys) ? item.path_keys : [];
    if (state.isAdmin && state.packages.some(pkg =>
      (pkg.path_keys || []).some(key => paths.includes(key)) && packageTestActive(pkg.slug)
    )) return true;
    const now = Date.now();
    return state.entitlements.some(row => {
      const pkg = state.packages.find(entry => entry.id === row.package_id);
      return !!pkg && (pkg.path_keys || []).some(key => paths.includes(key)) &&
        row.status === "active" && !!row.expires_at &&
        new Date(row.expires_at).getTime() > now &&
        (!row.starts_at || new Date(row.starts_at).getTime() <= now);
    });
  }

  function renderTab() {
    if (state.tab==="notes") return renderJournal();
    if (state.tab==="review") return renderGrowthReview();
    if (state.tab==="media") return renderMediaShelf();
    if (state.tab==="companion") return renderGrowthCompanion();
    if (state.tab==="admin" && state.isAdmin) return renderAdmin();
    return renderLibrary();
  }

  function renderMediaShelf() {
    const allFull = fullById();
    const available = state.catalog.filter(item =>
      (item.path_keys || []).includes(state.path) && ["book","audio"].includes(item.content_type)
    );
    const items = recommendedContent(available,state.path,state.assessmentScores?.[state.path]||{});
    const full = Object.fromEntries(items.filter(canAccessContent).map(item => [item.id, allFull[item.id]]).filter(entry => !!entry[1]));
    const accessible = items.filter(canAccessContent);
    const books = accessible.filter(item => item.content_type === "book");
    const podcasts = accessible.filter(item => item.content_type === "audio");
    const sections = [
      {title:"کتاب‌ها",intro:"کتاب‌هایی که موضوعشان با یکی از نیازهای مشخص‌شده در ارزیابی تو ارتباط دارد.",items:books},
      {title:"پادکست‌ها",intro:"شنیدنی‌هایی که بر اساس پاسخ‌هایت می‌توانند برای این بخش از مسیرت مفید باشند.",items:podcasts}
    ].filter(section => section.items.length);
    const activeIndicators = Object.entries(state.assessmentScores?.[state.path]||{}).filter(([,score])=>Number(score)>=34);
    const emptyMessage = !activeIndicators.length
      ? "برای دیدن پیشنهادهای شخصی، ابتدا ارزیابی این مسیر را کامل کن."
      : "در حال حاضر منبع منتشرشده‌ای که با شاخص‌های نیازمند توجه تو تطبیق داشته باشد پیدا نشد؛ منبع نامرتبطی را به‌جای پیشنهاد شخصی نمایش نمی‌دهیم.";
    return '<section class="ht-library ht-media-shelf"><div class="ht-section-title"><div><span class="ht-kicker">کتابخانه موضوعی هالورا</span><h3>کتاب‌ها و پادکست‌های پیشنهادی برای تو</h3></div><span class="ht-count">' + fa(accessible.length) + ' پیشنهاد</span></div><p class="ht-media-intro">این منابع بر اساس پاسخ‌های ارزیابی همین مسیر انتخاب شده‌اند و با تغییر نتیجه ارزیابی، پیشنهادها هم تغییر می‌کنند.</p>' +
      (sections.length ? sections.map(section => '<section class="ht-media-group"><div class="ht-section-title"><div><h4>' + section.title + '</h4></div><span class="ht-count">' + fa(section.items.length) + ' پیشنهاد</span></div><p class="ht-media-intro">' + section.intro + '</p><div class="ht-content-grid">' + section.items.map(item => renderContentCard(item,full[item.id])).join("") + '</div></section>').join("") : '<div class="ht-empty"><h3>' + emptyMessage + '</h3><p>پیشنهادها فقط با توجه به نیازهای ثبت‌شده در ارزیابی نمایش داده می‌شوند.</p></div>') +
      '<section class="ht-other-paths"><div class="ht-section-title"><div><span class="ht-kicker">ادامه مسیر رشد</span><h3>گنجینه‌های دیگر هالورا</h3></div></div><div class="ht-path-switch">' + Object.keys(PATHS).filter(key => key !== state.path).map(key => '<button type="button" class="ht-path-chip" data-ht-path="' + key + '" data-path="' + key + '"><b>' + PATHS[key].name + '</b><small>' + PATHS[key].subtitle + '</small><span>ورود به گنجینه</span></button>').join("") + '</div></section></section>';
  }

  function renderLibrary() {
    const allFull = fullById();
    const full = Object.fromEntries(state.catalog.filter(item => (item.path_keys || []).includes(state.path) && canAccessContent(item)).map(item => [item.id,allFull[item.id]]).filter(entry => !!entry[1]));
    const filtered = state.catalog.filter(item => (item.path_keys || []).includes(state.path) && !["book","audio"].includes(item.content_type));
    const personalized = recommendedContent(filtered,state.path,state.assessmentScores?.[state.path]||{});
    const userScores = state.assessmentScores?.[state.path] || {};
    const activeIndicators = Object.entries(userScores).filter(([,score])=>Number(score)>=34);
    const coveredIndicators = new Set(filtered.flatMap(item=>Array.isArray(item.assessment_targets)&&item.assessment_targets.length?item.assessment_targets:(CONTENT_TARGETS[item.slug]||[])));
    const uncoveredCount = activeIndicators.filter(([indicator])=>!coveredIndicators.has(indicator)).length;
    const coverageNote = uncoveredCount
      ? '<p class="ht-recommendation-note">برای ' + fa(uncoveredCount) + ' شاخص نیازمند توجه، هنوز تمرین اختصاصیِ منتشرشده نداریم؛ بنابراین محتوای نامرتبط به‌جای آن پیشنهاد نمی‌شود.</p>'
      : '';
    const grouped = personalized.map(item => ({item,group:practiceGroupFor(item)}));
    const visibleItems = state.group==="all" ? personalized : grouped.filter(entry=>entry.group===state.group).map(entry=>entry.item);
    const groupCounts = Object.keys(PRACTICE_GROUPS).reduce((counts,key)=>{counts[key]=grouped.filter(entry=>entry.group===key).length;return counts;},{});
    const groupFilters = '<nav class="ht-practice-groups" aria-label="دسته‌بندی تمرین‌ها">' +
      '<button type="button" data-ht-group="all" class="ht-group-all '+(state.group==="all"?"active":"")+'">همه <small>'+fa(personalized.length)+'</small></button>' +
      Object.entries(PRACTICE_GROUPS).map(([key,group])=>'<button type="button" data-ht-group="'+key+'" class="ht-group-'+key+' '+(state.group===key?"active":"")+'">'+esc(group.title)+' <small>'+fa(groupCounts[key])+'</small></button>').join("") +
      '</nav>';
    const otherPaths = Object.keys(PATHS).filter(key => key !== state.path).map(key =>
      '<button type="button" class="ht-path-chip" data-ht-path="' + key + '" data-path="' + key + '"><b>' + PATHS[key].name + '</b><small>' + PATHS[key].subtitle + '</small><span>ورود به گنجینه</span></button>'
    ).join("");
    return '<section class="ht-library" data-path="'+esc(state.path)+'" data-practice-group="'+esc(state.group)+'">' +
      '<div class="ht-section-title"><div><span class="ht-kicker">' + PATHS[state.path].name + '</span><h3>پیشنهادهای متناسب با ارزیابی تو</h3></div><span class="ht-count">' + fa(personalized.length) + ' عنوان</span></div>' +
      groupFilters + coverageNote +
      (visibleItems.length ? '<div class="ht-content-grid">' + visibleItems.map(item => renderContentCard(item,full[item.id])).join("") + '</div>' : '<div class="ht-empty"><h3>'+(personalized.length ? "در این دسته هنوز محتوایی منتشر نشده است." : "برای این مسیر هنوز ارزیابی نسخه جدید تکمیل نشده یا تمرین منتشرشده‌ای با شاخص‌های نیازمند توجه تو تطبیق ندارد.")+'</h3><p>'+"محتوای نامرتبط به‌عنوان پیشنهاد شخصی‌سازی‌شده نمایش داده نمی‌شود."+'</p></div>') +
      '<section class="ht-other-paths"><div class="ht-section-title"><div><span class="ht-kicker">ادامه مسیر رشد</span><h3>گنجینه‌های دیگر هالورا</h3></div></div><div class="ht-path-switch">' + otherPaths + '</div></section>' +
      '</section>';
  }

  function hasVerifiedCompanionAccess(pathKey=state.path) {
    if (!PATHS[pathKey]) return false;
    if (state.isAdmin && state.packages.some(pkg =>
      (pkg.path_keys || []).includes(pathKey) && packageTestActive(pkg.slug)
    )) return true;
    const entitlement = activeEntitlementForPath(pathKey);
    if (!entitlement) return false;
    return state.paymentRecords.some(row =>
      row.package_id === entitlement.package_id && row.status === "paid" && !!row.verified_at
    );
  }

  function renderGrowthCompanion() {
    const access = hasVerifiedCompanionAccess(state.path);
    const messages = state.rastaAiMessages.map(item =>
      '<div style="padding:10px 12px;border-radius:12px;margin:8px 0;background:' +
      (item.role === "assistant" ? "#f1f6f0" : "#f7f3eb") +
      '"><b>' + (item.role === "assistant" ? "همراه رشد " + esc(PATHS[state.path].name) : "تو") +
      '</b><p style="white-space:pre-wrap;margin:5px 0 0">' + esc(item.content) + '</p></div>'
    ).join("");
    if (!access) {
      return '<section class="ht-rasta-ai" style="margin:22px 0;padding:18px;border:1px solid #dce5d8;border-radius:18px;background:#f8faf7">' +
        '<h3 style="margin:0 0 5px">همراه هوشمند رشد</h3>' +
        '<small style="color:#667064">با دسترسی معتبر به گنجینه ' + esc(PATHS[state.path].name) + ' فعال می‌شود.</small>' +
        '</section>';
    }
    return '<section class="ht-rasta-ai" style="margin:22px 0;padding:18px;border:1px solid #dce5d8;border-radius:18px;background:#f8faf7">' +
      '<h3 style="margin:0 0 5px">همراه هوشمند رشد</h3>' +
      '<small style="color:#667064">برای قدم بعدی مسیرت سؤال بپرس.</small>' +
      '<div style="margin:10px 0;padding:9px 11px;border-radius:10px;background:#f1f6f0;color:#52644d;font-size:11px;line-height:1.8">برای پاسخ‌های متناسب، دستیار از نتیجه ارزیابی‌ها، پیشرفت و محتوای منتشرشده گنجینه استفاده می‌کند. یادداشت‌های شخصی بدون اجازه جداگانه خوانده نمی‌شوند. گفت‌وگو در فضای شخصی حساب ذخیره می‌شود و متن لازم برای پاسخ به سرویس هوش مصنوعی ارسال می‌شود.</div>' +
      '<div class="ht-rasta-ai-messages" aria-live="polite">' + messages + '</div>' +
      (state.rastaAiStatus ? '<p role="status" style="color:#805b36">' + esc(state.rastaAiStatus) + '</p>' : '') +
      '<form id="ht-rasta-ai-form" style="display:grid;gap:9px;margin-top:12px">' +
      '<textarea name="message" rows="3" maxlength="1600" required placeholder="سؤالت را بنویس…" style="width:100%;padding:12px;border:1px solid #d7dfd2;border-radius:12px;font:inherit"></textarea>' +
      '<button class="ht-primary-btn" type="submit" ' + (state.rastaAiBusy ? "disabled" : "") + '>' + (state.rastaAiBusy ? "در حال دریافت پاسخ…" : "ارسال پیام") + '</button></form>' +
      '</section>';
  }

  async function sendGrowthAiMessage(form) {
    if (!hasVerifiedCompanionAccess(state.path)) {
      state.rastaAiStatus = "برای استفاده از همراه هوشمند، دسترسی معتبر به گنجینه " + PATHS[state.path].name + " لازم است.";
      render();
      return;
    }
    const message = String(new FormData(form).get("message") || "").trim();
    if (!message || message.length > 1600 || state.rastaAiBusy) return;
    state.rastaAiMessages.push({role:"user",content:message});
    state.rastaAiBusy = true;
    state.rastaAiStatus = "";
    render();
    try {
      const body = {
        message,
        path_key:state.path,
        test_mode: state.isAdmin && state.packages.some(pkg =>
          (pkg.path_keys || []).includes(state.path) && packageTestActive(pkg.slug)
        )
      };
      const {data,error} = await db.functions.invoke("halura-rasta-companion",{body});
      if (error) throw error;
      if (!data || !data.reply) throw new Error(data?.error || "پاسخ معتبری از دستیار دریافت نشد.");
      state.rastaAiConversationId = data.conversation_id || state.rastaAiConversationId;
      state.rastaAiMessages = Array.isArray(data.messages) ? data.messages : [...state.rastaAiMessages,{role:"assistant",content:String(data.reply)}];
      state.rastaAiStatus = "پاسخ دریافت شد · " + fa(data.remaining_today) + " پیام از سهمیه امروز باقی مانده";
    } catch (error) {
      console.error("Halura Rasta AI:",error);
      const detail = error?.context?.error || error?.message || "خطای نامشخص";
      const messages = {
        active_purchase_required:"دسترسی فعال به بسته رستا پیدا نشد.",
        verified_payment_required:"پرداخت بسته هنوز تأیید نشده است.",
        daily_limit_reached:"سهمیه روزانه گفت‌وگو به پایان رسیده است.",
        assistant_not_configured:"تنظیمات دستیار کامل نیست."
      };
      state.rastaAiStatus = messages[detail] || "ارسال پیام انجام نشد. کمی بعد دوباره تلاش کن.";
    } finally {
      state.rastaAiBusy = false;
      render();
    }
  }

  // Version-2 indicator-driven recommendations for all four Halura paths.
  // A content item is eligible only when its explicit target indicator needs attention.
  const CONTENT_TARGETS = {
    "program-calm-five-day-rhythm":["rasta_balance_time_for_self","rasta_balance_prioritization","rasta_balance_realistic_planning","rasta_habits_habit_consistency"],
    "rasta-care-pressure-map":["rasta_balance_realistic_planning","rasta_care_identify_needs"],
    "rasta-care-emotion-pause":["rasta_care_identify_needs","rasta_care_notice_needs"],
    "rasta-care-boundaries":["rasta_care_express_limits","rasta_balance_protect_time"],
    "rasta-care-stepwise-problem-solving":["rasta_balance_prioritization","rasta_balance_adapt_schedule"],
    "article-habit-basics":["rasta_habits_habit_consistency","rasta_habits_habit_restart"],
    "exercise-energy-log":["rasta_energy_energy_awareness","rasta_energy_respond_to_fatigue"],
    "breath-natural-pause":["rasta_energy_recovery_breaks"],
    "breath-soft-exhale":["rasta_energy_recovery_breaks","rasta_energy_respond_to_fatigue"],
    "move-gentle-walk":["rasta_energy_recovery_breaks"],
    "move-shoulder-release":["rasta_energy_recovery_breaks"],
    "deepa-character-strengths-helsinki":["self_strengths_recognize_strengths","self_strengths_choose_growth_area"],
    "deepa-evidence-based-self-reflection":["self_thinking_check_evidence","self_thinking_update_beliefs"],
    "deepa-personal-identity-wheel":["self_values_name_values","self_values_value_priority"],
    "deepa-strengths-mirror-feedback":["self_strengths_recognize_strengths","self_strengths_strength_interest_distinction"],
    "deepa-three-night-sentences":["self_awareness_name_emotions","self_awareness_emotion_needs"],
    "deepa-what-matters-to-me":["self_values_name_values","self_values_value_alignment"],
    "exercise-values":["self_values_name_values","self_values_value_priority"],
    "exercise-active-listening":["rel_listening_listen_without_preparing","rel_listening_understand_message"],
    "exercise-reflection-dialogue":["rel_listening_understand_message","rel_listening_clarifying_questions"],
    "mehrana-conflict-perspective-reset":["rel_conflict_stay_with_issue","rel_empathy_perspective_taking"],
    "mehrana-healthy-boundaries-practice":["rel_boundaries_say_no","rel_boundaries_state_discomfort","rel_boundaries_hold_preferences"],
    "mehrana-i-statement":["rel_listening_express_difference","rel_boundaries_request_change"],
    "mehrana-listen-without-rushing":["rel_listening_listen_without_preparing","rel_listening_understand_message"],
    "mehrana-prepare-important-conversation":["rel_listening_express_difference","rel_boundaries_request_change"],
    "mehrana-recognize-support-network":["rel_empathy_ask_support_type"],
    "farda-adaptive-problem-solving-map":["work_action_adjust_plan","work_action_prioritize_goals","work_future_alternative","work_future_adapt_plan"],
    "farda-career-options-research":["work_direction_choose_interest","work_direction_feasible_path"],
    "farda-life-design-prototype":["work_direction_test_interest","work_direction_choose_interest","work_future_experiment"],
    "farda-lifelong-learning-plan":["work_learning_break_down_learning","work_learning_apply_learning"],
    "farda-meaningful-work-compass":["work_direction_choose_interest","work_action_define_goal"],
    "farda-my-one-year-map":["work_action_define_goal","work_action_review_progress"],
    "farda-one-skill-one-week":["work_learning_persist_after_error","work_learning_break_down_learning"],
    "exercise-weekly-step":["work_action_start_step","work_action_review_progress"],
    "podcast-rasta-hosein-aura-in-noghteh-01":["rasta_energy_energy_awareness","rasta_care_notice_needs"],
    "podcast-rasta-focus-bplus":["rasta_balance_prioritization","rasta_habits_habit_consistency"],
    "rasta-audio-hopkins":["rasta_energy_recovery_breaks","rasta_care_notice_needs"],
    "rasta-audio-who-grounding":["rasta_energy_energy_awareness","rasta_care_notice_needs"],
    "rasta-audio-nhs-confidence":["rasta_care_express_limits","rasta_care_identify_needs"],
    "rasta-audio-nhs-sleep":["rasta_energy_recovery_breaks","rasta_energy_respond_to_fatigue"],
    "rasta-audio-va":["rasta_energy_respond_to_fatigue","rasta_care_identify_needs"],
    "book-full-catastrophe-living":["rasta_energy_energy_awareness","rasta_energy_recovery_breaks","rasta_care_notice_needs"],
    "rasta-who-doing-what-matters-stress":["rasta_energy_respond_to_fatigue","rasta_care_identify_needs"],
    "rasta-cambridge-handbook-behavior-change":["rasta_habits_habit_consistency","rasta_habits_habit_restart"],
    "book-rest-art":["rasta_energy_recovery_breaks","rasta_energy_respond_to_fatigue"],
    "mehrana-audio-you-need-to-hear-this":["rel_boundaries_say_no","rel_boundaries_state_discomfort"],
    "mehrana-audio-apa-great-conversations":["rel_listening_clarifying_questions","rel_listening_understand_message"],
    "mehrana-audio-relationships-made-easy":["rel_listening_express_difference","rel_boundaries_request_change"],
    "mehrana-audio-science-of-love":["rel_empathy_perspective_taking","rel_empathy_validate_feelings"],
    "podcast-mehrana-keep-self-relationship":["rel_boundaries_hold_preferences","rel_empathy_empathy_self_balance"],
    "mehrana-audio-apa-social-connection":["rel_empathy_ask_support_type","rel_empathy_perspective_taking"],
    "mehrana-book-say-what-you-mean":["rel_listening_express_difference","rel_listening_clarifying_questions"],
    "book-nonviolent-communication":["rel_listening_understand_message","rel_empathy_validate_feelings"],
    "mehrana-book-nonviolent-communication":["rel_listening_express_difference","rel_empathy_ask_support_type"],
    "mehrana-book-making-great-relationships":["rel_conflict_mutual_solution","rel_conflict_repair_dialogue"],
    "mehrana-book-set-boundaries":["rel_boundaries_say_no","rel_boundaries_state_discomfort","rel_boundaries_request_change"],
    "mehrana-book-art-of-communicating":["rel_listening_listen_without_preparing","rel_listening_understand_message"],
    "deepa-audio-self-compassion":["self_awareness_emotion_needs","self_values_own_vs_others"],
    "podcast-deepa-hosein-aura-bloom":["self_values_name_values","self_strengths_recognize_interests"],
    "deepa-audio-apa-meaning":["self_values_name_values","self_values_value_alignment"],
    "deepa-audio-hopkins":["self_awareness_emotion_needs","self_awareness_pause_before_react"],
    "deepa-audio-cornell-identity":["self_values_own_vs_others","self_values_name_values"],
    "deepa-audio-happiness-break":["self_awareness_emotion_needs","self_strengths_recognize_strengths"],
    "book-making-sense-of-life":["self_values_name_values","self_values_value_priority","self_thinking_check_evidence"],
    "book-meaning-your-life-arthur-brooks":["self_values_name_values","self_values_value_alignment"],
    "book-worth-marisa-franco":["self_values_own_vs_others","self_strengths_recognize_strengths"],
    "deepa-book-permission-to-feel":["self_awareness_name_emotions","self_awareness_emotion_needs","self_awareness_emotion_triggers"],
    "deepa-book-mindset":["self_strengths_choose_growth_area","self_strengths_try_new_things"],
    "book-reinvent-life":["self_thinking_check_evidence","self_thinking_update_beliefs"],
    "deepa-book-six-decisions":["self_thinking_consider_consequences","self_thinking_generate_options"],
    "deepa-book-self-esteem-workbook-teens":["self_strengths_recognize_strengths","self_values_own_vs_others"],
    "deepa-book-seven-habits-teens":["self_strengths_choose_growth_area","self_thinking_decision_delay"],
    "podcast-disrupt-your-career":["work_future_adapt_plan","work_future_alternative"],
    "podcast-happen-to-your-career":["work_direction_choose_interest","work_direction_feasible_path"],
    "farda-audio-rethinking-adam-grant":["work_learning_persist_after_error","work_future_adapt_plan"],
    "farda-audio-career-relaunch":["work_future_experiment","work_direction_feasible_path"],
    "podcast-farda-active-listening-learning":["work_learning_practice_not_consume","work_learning_apply_learning"],
    "farda-audio-anxious-achiever":["work_action_prioritize_goals","work_learning_persist_after_error"],
    "farda-audio-ted-worklife-molly":["work_direction_choose_interest","work_action_define_goal"],
    "farda-audio-happen-to-your-career":["work_direction_choose_interest","work_direction_feasible_path"],
    "book-intentional-chris-bailey":["work_action_define_goal","work_action_start_step","work_action_prioritize_goals"],
    "book-situated-angela-duckworth":["work_learning_break_down_learning","work_learning_practice_not_consume"],
    "farda-book-so-good-they-cant-ignore-you":["work_learning_break_down_learning","work_learning_persist_after_error"],
    "farda-book-range":["work_direction_name_curiosity","work_direction_test_interest"],
    "farda-book-designing-your-life":["work_direction_test_interest","work_future_experiment"],
    "book-deep-work":["work_learning_practice_not_consume","work_action_prioritize_goals"],
    "farda-book-squiggly-career":["work_direction_choose_interest","work_direction_feasible_path","work_future_alternative"]
  };
  const INDICATOR_LABELS = {
    calm:"رستا",self:"ژرفا",rel:"مهرانا",work:"فردا"
  };
  function assessmentScoresByPath(progress) {
    const output={calm:{},self:{},rel:{},work:{}};
    const latest={};
    (progress||[]).filter(row=>row.activity_type==="assessment"&&row.status==="completed"&&Number(row.progress_data?.version)===2)
      .sort((a,b)=>new Date(a.updated_at||0)-new Date(b.updated_at||0))
      .forEach(row=>{
        const path=row.path_key;
        if(!output[path]||!row.progress_data?.indicatorScores)return;
        Object.entries(row.progress_data.indicatorScores).forEach(([indicator,score])=>{
          latest[path+":"+indicator]=Math.max(0,Math.min(100,Number(score)||0));
        });
      });
    Object.entries(latest).forEach(([key,score])=>{
      const split=key.indexOf(":");const path=key.slice(0,split),indicator=key.slice(split+1);
      if(output[path])output[path][indicator]=score;
    });
    return output;
  }
  const INTRO_OPTION_PATHS = [
    ["work","work","rel","self"],
    ["calm","self","rel","work"],
    ["calm","self","rel","work"],
    ["calm","self","rel","work"],
    ["calm","self","rel","work"],
    ["calm","self","rel","work"]
  ];
  function recommendedContent(items,pathKey,scores) {
    return items.map(item=>{
      const targets=Array.isArray(item.assessment_targets)&&item.assessment_targets.length?item.assessment_targets:(CONTENT_TARGETS[item.slug]||[]);
      const matches=targets.map(indicator=>({indicator,score:Number(scores?.[indicator]??-1)}))
        .filter(match=>match.score>=34)
        .sort((a,b)=>b.score-a.score);
      if(!matches.length)return null;
      const best=matches[0];
      const sectionKey=best.indicator.split("_").slice(0,2).join("_");const sectionLabels={rasta_balance:"تعادل روزمره",rasta_habits:"عادت‌های روزانه",rasta_energy:"انرژی و بازیابی",rasta_care:"مراقبت از خود",self_values:"ارزش‌ها و هویت",self_strengths:"توانایی‌ها و علاقه‌ها",self_thinking:"الگوهای فکر و تصمیم",self_awareness:"شناخت احساس‌ها",rel_listening:"گفت‌وگو و شنیدن",rel_empathy:"همدلی و فهم متقابل",rel_boundaries:"مرزها و احترام متقابل",rel_conflict:"اختلاف و ترمیم رابطه",work_direction:"علاقه و جهت یادگیری",work_learning:"یادگیری و مهارت‌آموزی",work_action:"هدف‌گذاری و اقدام",work_future:"سازگاری با تغییر"};const introPriority=state.introProfile?.answers?.reduce((count,choice,index)=>count+((INTRO_OPTION_PATHS[index]?.[choice]===pathKey)?1:0),0)||0;return {...item,_rastaReason:"بر اساس پاسخ‌هایت در بُعد «"+(sectionLabels[sectionKey]||"ارزیابی مسیر")+"»؛ امتیاز نیاز به توجه "+fa(best.score)+" از ۱۰۰"+(introPriority>=2?"؛ این مسیر در شناخت اولیه‌ات هم جزو اولویت‌ها بوده است.":"") ,_rastaScore:best.score,_rastaSection:best.indicator,_introPriority:introPriority};
    }).filter(Boolean).sort((a,b)=>b._rastaScore-a._rastaScore);
  }

  function renderContentCard(item, full) {
    const progress = contentProgress()[item.id];
    const xpGroup = practiceGroupFor(item);
    const xpValue = ["book","course","article","audio"].includes(item.content_type)
      ? 5 : (({daily:10,weekly:20,practical:15,reflection:10})[xpGroup] || 10);
    const resources = state.resources.filter(r => r.content_id===item.id);
    const relatedItems = state.full.filter(candidate => candidate.id!==item.id && ((full?.related_content_ids||[]).includes(candidate.id) || (candidate.related_content_ids||[]).includes(item.id)));
    const steps = full && Array.isArray(full.steps) ? full.steps : [];
    const isBook = full && full.content_type === "book";
    const detail = full
      ? (isBook
        ? '<div class="ht-content-detail ht-book-detail">' +
            '<section class="ht-book-section"><h5>خلاصه هالورا</h5>' +
              (full.learning_objective ? '<p class="ht-book-objective">' + esc(full.learning_objective) + '</p>' : '') +
              (full.summary ? '<p>' + esc(full.summary) + '</p>' : '') +
            '</section>' +
            '<section class="ht-book-section"><h5>تمرین کاربردی</h5>' +
              (full.instructions ? '<p>' + esc(full.instructions) + '</p>' : '') +
              renderSteps(steps) +
              (full.expected_outcome ? '<p class="ht-book-outcome"><b>دستاورد این تمرین:</b> ' + esc(full.expected_outcome) + '</p>' : '') +
            '</section>' +
            '<section class="ht-book-audio"><div><h5>شنیدن خلاصه</h5><p>نسخه صوتی اختصاصی هالورا در حال آماده‌سازی است.</p></div><span>به‌زودی</span></section>' +
            (full.recommended_when ? '<p class="ht-book-when"><b>این کتاب برای چه زمانی مناسب است؟</b> ' + esc(full.recommended_when) + '</p>' : '') +
            (full.safety_note ? '<p class="ht-safety"><b>یادآوری:</b> ' + esc(full.safety_note) + '</p>' : '') +
            (full.source_url ? '<div class="ht-resources"><a href="' + esc(safeUrl(full.source_url)) + '" target="_blank" rel="noopener noreferrer">مشاهده مشخصات کتاب در وب‌سایت ناشر ↗</a></div>' : '') +
          '</div>'
        : '<div class="ht-content-detail">' +
            (full.learning_objective ? '<p><b>هدف یادگیری:</b> ' + esc(full.learning_objective) + '</p>' : '') +
            (full.summary ? '<p>' + esc(full.summary) + '</p>' : '') +
            (full.instructions ? '<p><b>روش اجرا:</b><br>' + esc(full.instructions) + '</p>' : '') +
              renderSteps(steps) +
            (full.expected_outcome ? '<p><b>نتیجه مورد انتظار:</b> ' + esc(full.expected_outcome) + '</p>' : '') +
            (full.recommended_when ? '<p><b>زمان مناسب:</b> ' + esc(full.recommended_when) + '</p>' : '') +
            (full.safety_note ? '<p class="ht-safety"><b>نکته:</b> ' + esc(full.safety_note) + '</p>' : '') +
            (resources.length ? '<div class="ht-resources">' + resources.map(r => {
              const url = safeUrl(r.url);
              return url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + ' ↗</a>' : '<span>' + esc(r.title) + '</span>';
            }).join("") + '</div>' : '') +
            (full.content_type === "audio" && full.source_url ? '<div class="ht-resources"><a href="' + esc(safeUrl(full.source_url)) + '" target="_blank" rel="noopener noreferrer">رفتن به صفحه رسمی پادکست ↗</a></div>' : '') +
          '</div>')
      : '<div class="ht-locked-copy"><span>محتوای کامل در بسته رشد مرتبط قرار دارد.</span><small>پس از فعال‌شدن دسترسی، توضیحات و مراحل اجرا اینجا نمایش داده می‌شود.</small></div>';
    const detailLength = [full?.summary,full?.instructions,full?.learning_objective,full?.expected_outcome,full?.recommended_when,...steps].filter(Boolean).join(" ").length;
    const expandableDetail = full && detailLength > 650
      ? '<div class="ht-detail-shell"><div class="ht-detail-body is-collapsed">' + detail + '</div><button type="button" class="ht-detail-toggle" data-ht-action="toggle-detail" aria-expanded="false">ادامه مطلب <span aria-hidden="true">⌄</span></button></div>'
      : detail;
    return '<article id="ht-content-' + esc(item.id) + '" class="ht-content-card ht-group-' + xpGroup + '" data-content-id="' + esc(item.id) + '" data-path="' + esc(state.path) + '">' +
      '<div class="ht-content-top"><span class="ht-type">' + esc(TYPE_NAMES[item.content_type] || "منبع") + '</span><span class="ht-content-group">' + esc(PRACTICE_GROUPS[practiceGroupFor(item)].short) + '</span></div>' +
      '<h4>' + esc(item.title) + '</h4>' +
      (item._rastaReason ? '<p class="ht-recommendation-reason">پیشنهاد بر اساس ارزیابی: ' + esc(item._rastaReason) + '</p>' : '') +
      (full && full.creator ? '<p class="ht-creator">' + esc(full.creator) + '</p>' : '') +
      (relatedItems.length ? '<div class="ht-related-content"><b>محتوای مکمل:</b>' + relatedItems.map(rel => '<a href="#ht-content-' + esc(rel.id) + '">' + esc(rel.title) + '</a>').join('<span class="ht-related-separator"> · </span>') + '</div>' : '') +
      expandableDetail +
      '<div class="ht-card-actions">' +
        (full ? '<button type="button" class="ht-primary-btn" data-ht-action="complete" data-id="' + item.id + '">' + (progress?.status==="completed"?'انجام‌شده ✓':'ثبت انجام تمرین') + '</button>' + (progress?.status==="completed" ? '<span class="ht-xp-earned"><span class="ht-xp-emblem">' + XP_EMBLEM + '</span><span>+' + fa(xpValue) + ' اورا</span></span>' : '<span class="ht-xp-value"><span class="ht-xp-emblem">' + XP_EMBLEM + '</span><span>با انجام این فعالیت: ' + fa(xpValue) + ' اورا</span></span>') : '') +
      '</div>' +
      '</article>';
  }


  const REVIEW_DIMENSIONS = {
    calm:{rasta_balance:"تعادل روزمره",rasta_habits:"عادت‌های روزانه",rasta_energy:"انرژی و بازیابی",rasta_care:"مراقبت از خود"},
    self:{self_values:"ارزش‌ها و هویت",self_strengths:"توانایی‌ها و علاقه‌ها",self_thinking:"الگوهای فکر و تصمیم",self_awareness:"شناخت احساس‌ها"},
    rel:{rel_listening:"گفت‌وگو و شنیدن",rel_empathy:"همدلی و فهم متقابل",rel_boundaries:"مرزها و احترام متقابل",rel_conflict:"اختلاف و ترمیم رابطه"},
    work:{work_direction:"علاقه و جهت یادگیری",work_learning:"یادگیری و مهارت‌آموزی",work_action:"هدف‌گذاری و اقدام",work_future:"سازگاری با تغییر"}
  };
  function reviewAssessmentKey(testId) {
    return String(testId||"").replace(/^hl_/,"");
  }
  function growthReviewForPath(pathKey) {
    const labels=REVIEW_DIMENSIONS[pathKey]||{};
    const grouped={};
    (state.assessmentHistory||[]).filter(row=>row.path_key===pathKey && row.test_id && row.result_data && row.result_data.pct!==null && row.result_data.pct!==undefined && Number.isFinite(Number(row.result_data.pct)))
      .forEach(row=>{
        const key=reviewAssessmentKey(row.test_id);
        if(!labels[key])return;
        if(!grouped[key])grouped[key]=[];
        grouped[key].push(row);
      });
    const dimensions=Object.entries(labels).map(([key,label])=>{
      const history=(grouped[key]||[]).slice().sort((a,b)=>new Date(a.completed_at||0)-new Date(b.completed_at||0));
      const latest=history[history.length-1]||null;
      const previous=history[history.length-2]||null;
      const score=latest?Math.max(0,Math.min(100,Number(latest.result_data.pct)||0)):null;
      const delta=latest&&previous?score-Math.max(0,Math.min(100,Number(previous.result_data.pct)||0)):null;
      let trend="برای مقایسه، ارزیابی بعدی لازم است",trendType="pending";
      if(delta!==null){
        if(delta<=-5){trend="امتیاز نیاز به توجه "+fa(Math.abs(delta))+" واحد کمتر شده";trendType="positive";}
        else if(delta>=5){trend="امتیاز نیاز به توجه "+fa(delta)+" واحد بیشتر شده";trendType="attention";}
        else{trend="تغییر امتیاز کمتر از ۵ واحد است";trendType="steady";}
      }
      return {key,label,score,delta,trend,trendType,historyCount:history.length};
    });
    const assessed=dimensions.filter(item=>item.score!==null);
    const improved=assessed.filter(item=>item.trendType==="positive").length;
    const increased=assessed.filter(item=>item.trendType==="attention").length;
    const completed=state.progress.filter(row=>row.path_key===pathKey&&row.status==="completed"&&row.activity_type!=="assessment");
    const inProgress=state.progress.filter(row=>row.path_key===pathKey&&row.status==="in_progress"&&row.activity_type!=="assessment");
    const notes=state.notes.filter(note=>note.path_key===pathKey);
    const activityDates=[
      ...completed.map(row=>row.completed_at||row.updated_at),
      ...notes.map(note=>note.updated_at||note.created_at)
    ].filter(Boolean).map(value=>new Date(value).getTime()).filter(Number.isFinite);
    const lastActivity=activityDates.length?new Date(Math.max(...activityDates)):null;
    const suggested= recommendedContent(
      state.catalog.filter(item=>(item.path_keys||[]).includes(pathKey)&&!["book","audio"].includes(item.content_type)),
      pathKey,
      state.assessmentScores?.[pathKey]||{}
    );
    const nextExercise=suggested.find(item=>["exercise","breathing","movement"].includes(item.content_type))||suggested[0]||null;
    return {dimensions,assessedCount:assessed.length,improved,increased,completedCount:completed.length,exerciseCount:completed.filter(row=>row.activity_type==="exercise").length,lessonCount:completed.filter(row=>row.activity_type==="lesson").length,inProgressCount:inProgress.length,noteCount:notes.length,lastActivity,nextExercise};
  }
  function renderGrowthReview() {
    const report=growthReviewForPath(state.path);
    const dimensionCards=report.dimensions.map(item=>
      '<article class="ht-review-dimension"><div class="ht-review-dimension-head"><b>'+esc(item.label)+'</b>'+(item.score===null?'<span class="ht-review-missing">ارزیابی نشده</span>':'<strong>نیاز به توجه: '+fa(item.score)+' از ۱۰۰</strong>')+'</div>'+
      (item.score===null?'<p>برای نمایش وضعیت این بُعد، ارزیابی آن را تکمیل کن.</p>':'<div class="ht-review-meter"><span style="width:'+item.score+'%"></span></div><p class="ht-review-trend '+item.trendType+'">'+esc(item.trend)+'</p>')+
      '</article>'
    ).join("");
    let summary="هنوز داده کافی برای جمع‌بندی این مسیر وجود ندارد. با تکمیل ارزیابی‌ها و ثبت فعالیت‌ها، این بخش به‌تدریج تصویر روشن‌تری از روندت نشان می‌دهد.";
    if(report.assessedCount){
      if(report.improved&&report.increased)summary="در بعضی بُعدها امتیاز نیاز به توجه کمتر شده و در بعضی دیگر بیشتر شده است. این تفاوت‌ها را جداگانه ببین و قدم بعدی را بر اساس نیاز فعلی انتخاب کن.";
      else if(report.improved)summary="در مقایسه با ارزیابی قبلی، در بخشی از مسیر امتیاز نیاز به توجه کمتر شده است. این یک نشانه توصیفی از تغییر پاسخ‌هاست؛ ادامه روند را در ارزیابی‌های بعدی بررسی کن.";
      else if(report.increased)summary="در مقایسه با ارزیابی قبلی، در بخشی از مسیر امتیاز نیاز به توجه بیشتر شده است. بهتر است شرایط و پاسخ‌هایت را دوباره مرور کنی و قدمی متناسب با وضعیت فعلی برداری.";
      else if(report.dimensions.some(item=>item.historyCount>1))summary="در ابعادی که دوباره ارزیابی شده‌اند، امتیازها تغییر چشمگیری نداشته‌اند. می‌توانی تمرین‌های مرتبط را با ریتمی قابل‌ادامه دنبال کنی.";
      else summary="این نخستین تصویر ثبت‌شده از وضعیت این مسیر است. برای شناخت روند تغییرات، بعداً ارزیابی را دوباره انجام بده و نتیجه‌ها را مقایسه کن.";
    }
    const nextStep=report.nextExercise
      ? '<div class="ht-review-next"><span class="ht-kicker">قدم پیشنهادی بعدی</span><b>'+esc(report.nextExercise.title)+'</b><p>این محتوا با یکی از شاخص‌های فعلی ارزیابی این مسیر مرتبط است.</p><button type="button" class="ht-primary-btn" data-ht-action="review-next-step" data-id="'+report.nextExercise.id+'">دیدن همین پیشنهاد در گنجینه</button></div>'
      : '<div class="ht-review-next"><span class="ht-kicker">قدم پیشنهادی بعدی</span><p>'+(report.assessedCount<4?"ابتدا ارزیابی‌های باقی‌مانده این مسیر را تکمیل کن تا پیشنهادها دقیق‌تر شوند.":"در حال حاضر محتوای منتشرشده‌ای که با شاخص‌های فعلی این مسیر تطبیق داشته باشد پیدا نشد.")+'</p></div>';
    return '<section class="ht-growth-review" data-path="'+esc(state.path)+'"><div class="ht-section-title"><div><span class="ht-kicker">مرور مسیر رشد '+esc(PATHS[state.path].name)+'</span><h3>مرور و جمع‌بندی پیشرفت</h3></div><span class="ht-count">'+fa(report.assessedCount)+' از ۴ بُعد ارزیابی‌شده</span></div>'+
      '<p class="ht-review-intro">این گزارش با داده‌هایی ساخته می‌شود که خودت در هالورا ثبت کرده‌ای؛ بدون تحلیل دائمی یا هوش مصنوعی.</p>'+
      '<div class="ht-review-stats"><div><span>فعالیت‌های تکمیل‌شده</span><b>'+fa(report.completedCount)+'</b></div><div><span>در حال انجام</span><b>'+fa(report.inProgressCount)+'</b></div><div><span>تمرین‌ها</span><b>'+fa(report.exerciseCount)+'</b></div><div><span>منابع آموزشی</span><b>'+fa(report.lessonCount)+'</b></div><div><span>یادداشت‌های این مسیر</span><b>'+fa(report.noteCount)+'</b></div></div>'+
      '<section class="ht-review-summary"><span class="ht-kicker">جمع‌بندی وضعیت</span><p>'+esc(summary)+'</p>'+(report.lastActivity?'<small>آخرین فعالیت ثبت‌شده: '+dateFa(report.lastActivity.toISOString())+'</small>':'')+'</section>'+
      '<div class="ht-section-title"><div><span class="ht-kicker">نتیجه ارزیابی‌ها</span><h3>وضعیت چهار بُعد این مسیر</h3></div></div><div class="ht-review-dimensions">'+dimensionCards+'</div>'+
      (report.assessedCount<4?'<button type="button" class="ht-review-assessment" data-ht-action="review-assessment">تکمیل ارزیابی‌های این مسیر</button>':'')+
      nextStep+
      '<p class="ht-review-footnote">امتیاز بالاتر یعنی نیاز به توجه بیشتر در پاسخ‌های ارزیابی. تغییر امتیاز به‌تنهایی علت تغییر یا میزان پیشرفت واقعی را مشخص نمی‌کند.</p></section>';
  }

  function renderJournal() {
    return '<div class="ht-journal">' + renderNotes() + renderProgress() + '</div>';
  }

  function renderNotes() {
    const noteCards = state.notes.map(note =>
      '<article class="ht-note-card"><div class="ht-note-head"><div><b>' + esc(note.title) + '</b><small>' + dateFa(note.updated_at) + (note.path_key?' · '+esc(PATHS[note.path_key]?.name||""):"") + '</small></div><button type="button" class="ht-delete-note" data-ht-action="delete-note" data-id="' + note.id + '" aria-label="حذف یادداشت">حذف</button></div><p>' + esc(note.body) + '</p>' +
      '<span class="ht-note-private">در فضای شخصی تو؛ برای همراهی هوشمند قابل استفاده است</span>' + '</article>'
    ).join("");
    return '<section class="ht-notes"><div class="ht-section-title"><div><span class="ht-kicker">ثبت تجربه‌ها</span><h3>یادداشت‌ها و آموخته‌های من</h3></div><span class="ht-count">' + fa(state.notes.length) + ' یادداشت</span></div>' +
      '<form id="ht-note-form" class="ht-note-form"><label>عنوان یادداشت<input name="title" maxlength="90" placeholder="مثلاً چیزی که امروز فهمیدم"></label><label>مسیر مرتبط<select name="path_key"><option value="">بدون مسیر مشخص</option>' + Object.keys(PATHS).map(k=>'<option value="'+k+'">'+PATHS[k].name+'</option>').join("") + '</select></label><label>یادداشت<textarea name="body" rows="5" maxlength="6000" required placeholder="ایده، تجربه یا آموخته‌ات را اینجا بنویس…"></textarea></label><button class="ht-primary-btn" type="submit">ذخیره یادداشت</button></form>' +
      '<div class="ht-notes-list">' + (noteCards || '<div class="ht-empty"><h3>هنوز یادداشتی ثبت نکرده‌ای.</h3><p>هر ایده یا آموخته‌ای را می‌توانی اینجا نگه داری.</p></div>') + '</div></section>';
  }

  function renderProgress() {
    const completed = state.progress.filter(row => row.status==="completed").length;
    const inProgress = state.progress.filter(row => row.status==="in_progress").length;
    const recommendations = state.recommendations.map(rec =>
      '<article class="ht-recommendation"><span>' + esc(PATHS[rec.path_key]?.name || "پیشنهاد هالورا") + '</span><b>' + esc(rec.title) + '</b><p>' + esc(rec.reason) + '</p><small>وضعیت: ' + (rec.status==="accepted"?"پذیرفته‌شده":rec.status==="completed"?"تکمیل‌شده":rec.status==="dismissed"?"کنارگذاشته‌شده":"پیشنهادی") + '</small></article>'
    ).join("");
    return '<section class="ht-progress"><div class="ht-section-title"><div><span class="ht-kicker">مرور مسیر</span><h3>پیشرفت من</h3></div></div>' +
      '<div class="ht-stats"><div><span>فعالیت‌های تکمیل‌شده</span><b>' + fa(completed) + '</b></div><div><span>فعالیت‌های در حال انجام</span><b>' + fa(inProgress) + '</b></div></div>' +
      '<div class="ht-section-title"><div><span class="ht-kicker">پیشنهادهای هوشمند</span><h3>پیشنهادهای من</h3></div></div>' +
      (recommendations ? '<div class="ht-recommendations">' + recommendations + '</div>' : '<div class="ht-empty"><p>پس از تأیید محتوای گنجینه و اتصال دستیار هوشمند، پیشنهادهای متناسب با مسیرت اینجا نمایش داده می‌شوند.</p></div>') +
      '</section>';
  }

  async function runAdminHooshiTest(button) {
    if (!state.isAdmin || !state.user || !button) return;
    const status = root()?.querySelector("#ht-hooshi-test-status");
    button.disabled = true;
    button.textContent = "در حال آزمایش اتصال…";
    if (status) {
      status.textContent = "در حال ارسال درخواست آزمایشی امن…";
      status.dataset.state = "pending";
    }
    try {
      const { data, error } = await db.functions.invoke("halura-hooshi-admin-test", { body: {} });
      if (error) {
        let detail = error.message || "درخواست ناموفق بود.";
        try {
          const context = error.context;
          if (context && typeof context.json === "function") {
            const payload = await context.json();
            if (payload?.error) detail = payload.error;
            if (payload?.provider_status) detail += " · کد سرویس: " + payload.provider_status;
          }
        } catch (_) {}
        throw new Error(detail);
      }
      if (!data?.ok || !data?.message) throw new Error(data?.error || "پاسخ معتبر از سرویس دریافت نشد.");
      if (status) {
        status.textContent = "اتصال برقرار است؛ پاسخ دستیار: «" + String(data.message).slice(0,240) + "»";
        status.dataset.state = "success";
      }
    } catch (error) {
      console.error("Halura Hooshi admin test:", error);
      if (status) {
        status.textContent = "آزمایش اتصال انجام نشد: " + String(error?.message || "خطای نامشخص");
        status.dataset.state = "error";
      }
    } finally {
      button.disabled = false;
      button.textContent = "آزمایش اتصال";
    }
  }

  function renderAdmin() {
    const pathKey = state.path;
    const rows = state.full.filter(item => (item.path_keys||[]).includes(pathKey)).sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||"")));
    const adminGroups = (() => {
      const items = rows;
      if (!items.length) return '<div class="ht-empty"><h3>هنوز محتوایی برای این مسیر ثبت نشده است.</h3></div>';
      return '<section class="ht-admin-path-group" data-admin-group="' + pathKey + '"><div class="ht-section-title"><div><span class="ht-kicker">' + esc(PATHS[pathKey].name) + '</span><h3>محتواهای مسیر ' + esc(PATHS[pathKey].name) + ' · ' + fa(items.length) + ' مورد</h3></div></div><div class="ht-admin-list">' + items.map(item =>
        '<article class="ht-admin-row" data-admin-search="' + esc([item.title,item.summary,item.creator,(item.tags||[]).join(" "),item.source_name].filter(Boolean).join(" ").toLowerCase()) + '"><div class="ht-admin-row-main"><b>' + esc(item.title) + '</b><small>' + esc(TYPE_NAMES[item.content_type]||"محتوا") + '</small></div>' +
        '<details class="ht-admin-preview"><summary>جزئیات محتوا</summary>' +
        (item.summary ? '<p><b>خلاصه:</b> ' + esc(item.summary) + '</p>' : '') +
        (item.learning_objective ? '<p><b>هدف یادگیری:</b> ' + esc(item.learning_objective) + '</p>' : '') +
        (item.instructions ? '<p><b>روش اجرا:</b> ' + esc(item.instructions) + '</p>' : '') +
        (item.steps&&item.steps.length ? '<b>مراحل:</b>' + renderSteps(item.steps) : '') +
        (item.expected_outcome ? '<p><b>نتیجه مورد انتظار:</b> ' + esc(item.expected_outcome) + '</p>' : '') +
        (item.source_name ? '<p><b>منبع:</b> ' + esc(item.source_name) + (safeUrl(item.source_url) ? ' · <a href="' + esc(safeUrl(item.source_url)) + '" target="_blank" rel="noopener noreferrer">مشاهده مرجع</a>' : '') + '</p>' : '') +
        '</details><div class="ht-admin-actions"><button type="button" data-ht-action="archive" data-id="' + item.id + '">بایگانی</button></div></article>'
      ).join("") + '</div></section>';
    }).join("");
    return '<section class="ht-admin" data-admin-path="' + pathKey + '"><div class="ht-section-title"><div><span class="ht-kicker">مدیریت محتوای ' + esc(PATHS[pathKey].name) + '</span><h3>افزودن محتوا به گنجینه ' + esc(PATHS[pathKey].name) + '</h3></div><span class="ht-admin-mark">مدیر</span></div>' +
      '<section class="ht-hooshi-test" style="margin:18px 0;padding:16px;border:1px solid #d9e3d5;border-radius:16px;background:#f7faf6"><span class="ht-kicker">بررسی فنی · فقط مدیر</span><h3 style="margin:6px 0">آزمایش اتصال دستیار هوشمند</h3><p style="margin:0 0 12px">این آزمایش فقط یک پیام ثابت به سرویس هوش مصنوعی می‌فرستد؛ از نتیجه ارزیابی، اطلاعات شخصی یا سابقه گفت‌وگو استفاده نمی‌کند و خریدی هم ثبت نمی‌شود.</p><button type="button" class="ht-primary-btn" data-ht-action="hooshi-test">آزمایش اتصال</button><p id="ht-hooshi-test-status" role="status" aria-live="polite" style="margin:12px 0 0;overflow-wrap:anywhere"></p></section>' +
      '<form id="ht-admin-form" class="ht-admin-form">' +
        '<label>عنوان محتوا<input name="title" required maxlength="160"></label>' +
        '<label>نوع محتوا<select name="content_type"><option value="book">کتاب</option><option value="exercise">تمرین</option><option value="article">آموزش</option><option value="course">برنامه رشد</option><option value="movement">فعالیت</option><option value="breathing">تنفس</option><option value="audio">صوت</option></select></label>' +
        '<input type="hidden" name="path_key" value="' + pathKey + '">' +
        '<label>دسته‌بندی<select name="category_id">' + state.categories.filter(c=>c.path_key===pathKey).map(c=>'<option data-path="'+c.path_key+'" data-slug="'+c.slug+'" value="'+c.id+'">'+esc(c.title)+'</option>').join("") + '</select></label>' +
        '<label>نویسنده / پدیدآورنده<input name="creator" maxlength="160"></label>' +
        '<label>دسترسی<select name="access_level"><option value="paid">بسته پولی</option><option value="free">رایگان</option></select></label>' +
        '<label class="ht-wide">خلاصه محتوا<textarea name="summary" rows="3" required maxlength="3000"></textarea></label>' +
        '<label class="ht-wide">هدف یادگیری<textarea name="learning_objective" rows="2"></textarea></label>' +
        '<label class="ht-wide">روش اجرا / توضیحات<textarea name="instructions" rows="4"></textarea></label>' +
        '<label class="ht-wide">مراحل (هر مرحله در یک خط)<textarea name="steps" rows="4"></textarea></label>' +
        '<label class="ht-wide">نتیجه مورد انتظار<input name="expected_outcome"></label>' +
        '<label class="ht-wide">زمان مناسب پیشنهاد<textarea name="recommended_when" rows="2"></textarea></label>' +
        '<label class="ht-wide">محتوای مکمل (برای ارتباط با تمرین‌ها، چند مورد را انتخاب کن)<select name="related_content_ids" multiple size="4">' + rows.map(item=>'<option value="'+item.id+'">'+esc(PATHS[(item.path_keys||[])[0]]?.name||"")+' · '+esc(item.title)+'</option>').join("") + '</select></label>' +
        '<label class="ht-wide">کلیدواژه‌ها (با ویرگول جدا کن)<input name="tags" placeholder="تمرکز، عادت، یادگیری"></label>' +
        '<label class="ht-wide">شاخص‌های ارزیابی مرتبط (اختیاری؛ شناسه‌ها را با ویرگول جدا کن)<input name="assessment_targets" placeholder="rasta_balance_prioritization, rel_listening_clarifying_questions"><small>این شناسه‌ها مشخص می‌کنند محتوا برای کدام پاسخ‌های ارزیابی پیشنهاد شود.</small></label>' +
        '<label>نام منبع<input name="source_name"></label><label>پیوند منبع<input name="source_url" type="url" placeholder="https://…"></label>' +
        '<label class="ht-wide">نکته ایمنی / محدودیت کاربرد<textarea name="safety_note" rows="2"></textarea></label>' +
        '<button class="ht-primary-btn ht-wide" type="submit">ثبت محتوا</button>' +
      '</form>' +
      '<div class="ht-section-title"><div><span class="ht-kicker">کتابخانه محتوا</span><h3>محتواهای ثبت‌شده (' + fa(rows.length) + ')</h3></div></div>' +
      '<label class="ht-admin-search">جست‌وجوی محتوا<input type="search" id="ht-admin-search" placeholder="عنوان، کلمه‌ای از متن، نویسنده یا کلیدواژه…"></label>' +
      '<div id="ht-admin-groups">' + adminGroups + '<p class="ht-admin-no-results" hidden>محتوایی با این عبارت پیدا نشد.</p></div></section>';
  }

  async function saveNote(form) {
    const body = form.elements.body.value.trim();
    if (!body) return;
    const payload = {
      user_id:state.user.id,
      title:form.elements.title.value.trim() || "یادداشت من",
      body,
      path_key:form.elements.path_key.value || null,
      note_type:"personal",
      is_ai_share_allowed:true,
      updated_at:new Date().toISOString()
    };
    const {error} = await db.from("user_notes").insert(payload);
    if (error) { alert("ذخیره یادداشت انجام نشد. دوباره تلاش کن."); console.error(error); return; }
    await loadTreasure();
    state.tab="notes"; render();
  }

  async function createContent(form) {
    const title = form.elements.title.value.trim();
    const pathKey = form.elements.path_key.value;
    const type = form.elements.content_type.value;
    const steps = form.elements.steps.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const slug = "content-" + (window.crypto?.randomUUID ? window.crypto.randomUUID().slice(0,12) : Date.now().toString(36));
    const packageSlug = pathKey==="calm" ? "rasta-growth-plan" : "halura-growth-toolkit";
    const payload = {
      slug, content_type:type, title, practice_group:practiceGroupFor({content_type:type,title,summary:form.elements.summary.value.trim(),instructions:form.elements.instructions.value.trim(),tags:form.elements.tags.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean)}), creator:form.elements.creator.value.trim() || null,
      summary:form.elements.summary.value.trim(),
      instructions:form.elements.instructions.value.trim() || null,
      path_keys:[pathKey],
      related_content_ids:Array.from(form.elements.related_content_ids.selectedOptions).map(option=>option.value),
      tags:form.elements.tags.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean),
      assessment_targets:form.elements.assessment_targets.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean),
      source_name:form.elements.source_name.value.trim() || null,
      source_url:safeUrl(form.elements.source_url.value) || null,
      safety_note:form.elements.safety_note.value.trim() || null,
      is_published:true, access_level:form.elements.access_level.value, package_slug:packageSlug,
      learning_objective:form.elements.learning_objective.value.trim() || null,
      expected_outcome:form.elements.expected_outcome.value.trim() || null,
      recommended_when:form.elements.recommended_when.value.trim() || null,
      steps, review_status:"approved", ai_eligible:false
    };
    const {data,error} = await db.from("growth_content").insert(payload).select("id").single();
    if (error) { alert("ثبت محتوا انجام نشد؛ دسترسی مدیریت را بررسی کن."); console.error(error); return; }
    const categoryId = form.elements.category_id.value;
    if (categoryId) {
      const link = await db.from("growth_content_categories").insert({content_id:data.id,category_id:categoryId});
      if (link.error) console.warn("Content category link:",link.error.message);
    }
    await loadTreasure();
    state.tab="admin"; render();
  }


  async function markComplete(id) {
    const item = state.full.find(row=>row.id===id);
    if (!item) return;
    const pathKey = (item.path_keys||[]).find(k=>PATHS[k]) || state.path;
    const activityKey = "treasure:" + item.slug;
    const now = new Date().toISOString();
    const existing = state.progress.find(row=>row.activity_key===activityKey);
    const payload = {
      user_id:state.user.id, path_key:pathKey, domain_key:"treasure",
      activity_key:activityKey,
      activity_type:["book","course","article","audio"].includes(item.content_type)?"lesson":"exercise",
      status:"completed", content_id:id,
      progress_data:{content_title:item.title,xp_group:practiceGroupFor(item)},
      started_at:existing?.updated_at || now, completed_at:now, updated_at:now
    };
    const {error} = await db.from("user_activity_progress").upsert(payload,{onConflict:"user_id,activity_key"});
    if (error) { alert("ثبت پیشرفت انجام نشد."); console.error(error); return; }
    await loadTreasure();
    state.tab="library"; render();
    if(typeof window.updateJourneyXp==="function") await window.updateJourneyXp();
  }

  async function adminAction(action,id,button) {
    if (!state.isAdmin) return;
    if (action==="approve") {
      const toggle = root().querySelector('[data-ht-ai="' + id + '"]');
      const payload = {
        review_status:"approved",is_published:true,
        ai_eligible:!!toggle?.checked,reviewed_by:state.user.id,
        reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()
      };
      const {error} = await db.from("growth_content").update(payload).eq("id",id);
      if (error) { alert("تأیید محتوا انجام نشد."); console.error(error); return; }
    } else if (action==="archive") {
      const {error} = await db.from("growth_content").update({
        review_status:"archived",is_published:false,ai_eligible:false,updated_at:new Date().toISOString()
      }).eq("id",id);
      if (error) { alert("بایگانی محتوا انجام نشد."); console.error(error); return; }
    } else if (action==="delete-note") {
      const {error} = await db.from("user_notes").delete().eq("id",id).eq("user_id",state.user.id);
      if (error) { alert("حذف یادداشت انجام نشد."); console.error(error); return; }
      await loadTreasure(); state.tab="notes"; render(); return;
    }
    await loadTreasure(); state.tab="admin"; render();
  }

  function syncAdminCategoryOptions() {
    const form = root()?.querySelector("#ht-admin-form");
    if (!form) return;
    const pathKey = form.elements.path_key.value;
    const type = form.elements.content_type.value;
    const slugByType = {book:"books",exercise:"exercises",breathing:"exercises",movement:"activities",audio:"audio",course:"programs",article:"lessons"};
    const expected = slugByType[type];
    const select = form.elements.category_id;
    Array.from(select.options).forEach(option => {
      option.disabled = option.dataset.path !== pathKey || option.dataset.slug !== expected;
    });
    const first = Array.from(select.options).find(option=>!option.disabled);
    if (first && select.selectedOptions[0]?.disabled) select.value = first.value;
  }

  function bindEvents() {
    const el = root();
    if (!el || el.dataset.bound==="true") return;
    el.dataset.bound="true";
    el.addEventListener("click", async event => {
      const tab = event.target.closest("[data-ht-tab]");
      if (tab) { state.tab=tab.dataset.htTab; render(); return; }
      const path = event.target.closest("[data-ht-path]");
      if (path) {
        state.path=path.dataset.htPath;
        saveActiveTreasurePath(state.path);
        state.category="";
        state.group="all";
        render();
        return;
      }
      const group = event.target.closest("[data-ht-group]");
      if (group) { state.group=group.dataset.htGroup || "all"; render(); return; }
      const action = event.target.closest("[data-ht-action]");
      if (!action) return;
      if (action.dataset.htAction==="review-assessment") {
        if (state.path==="calm" && typeof window.openRastaHub==="function") window.openRastaHub();
        else if (typeof window.startPathAssessment==="function") window.startPathAssessment(state.path);
        return;
      }
      if (action.dataset.htAction==="review-next-step") {
        const targetId=action.dataset.id;
        state.tab="library"; state.group="all"; render();
        if(targetId) requestAnimationFrame(()=>document.getElementById("ht-content-"+targetId)?.scrollIntoView({behavior:"smooth",block:"center"}));
        return;
      }
      if (action.dataset.htAction==="toggle-detail") {
        const body = action.previousElementSibling;
        const expanded = body?.classList.toggle("is-expanded");
        body?.classList.toggle("is-collapsed",!expanded);
        action.setAttribute("aria-expanded",String(!!expanded));
        action.innerHTML = expanded ? 'بستن متن <span aria-hidden="true">⌃</span>' : 'ادامه مطلب <span aria-hidden="true">⌄</span>';
        return;
      }
      if (action.dataset.htAction==="package") return window.haluraStartTestPurchase(action.dataset.slug);
      if (action.dataset.htAction==="hooshi-test") return runAdminHooshiTest(action);
      if (action.dataset.htAction==="search") {
        state.query = el.querySelector("#ht-search")?.value || "";
        render(); return;
      }
      if (action.dataset.htAction==="complete") return markComplete(action.dataset.id);
      if (["approve","archive","delete-note"].includes(action.dataset.htAction)) return adminAction(action.dataset.htAction,action.dataset.id,action);
    });
    el.addEventListener("input", event => {
      if (event.target.id==="ht-admin-search") {
        const query = event.target.value.trim().toLocaleLowerCase();
        let visible = 0;
        el.querySelectorAll(".ht-admin-row[data-admin-search]").forEach(row => {
          const show = !query || row.dataset.adminSearch.includes(query);
          row.hidden = !show;
          if (show) visible++;
        });
        el.querySelectorAll("[data-admin-group]").forEach(group => {
          group.hidden = !group.querySelector(".ht-admin-row:not([hidden])");
        });
        const empty = el.querySelector(".ht-admin-no-results");
        if (empty) empty.hidden = visible>0;
      }
    });
    el.addEventListener("change", async event => {
      if (event.target.id==="ht-category") { state.category=event.target.value; render(); }
      if (event.target.closest("#ht-admin-form") && event.target.name==="content_type") syncAdminCategoryOptions();
    });
    el.addEventListener("submit", async event => {
      if (event.target.id==="ht-note-form") { event.preventDefault(); await saveNote(event.target); }
      if (event.target.id==="ht-rasta-ai-form") { event.preventDefault(); await sendGrowthAiMessage(event.target); }
      if (event.target.id==="ht-admin-form") { event.preventDefault(); await createContent(event.target); }
    });
  }

  const originalRender = render;
  render = function() { originalRender(); bindEvents(); syncAdminCategoryOptions(); };

  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",bindEvents);
  else bindEvents();
  window.onHaluraScreenChange = function(screen) {
    if (screen === "treasure") loadTreasure();
  };
})();