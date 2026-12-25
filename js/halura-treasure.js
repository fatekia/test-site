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
    daily:{title:"تمرین‌های روزانه",short:"روزانه",description:"قدم‌های کوتاه و ساده برای روزمره."},
    weekly:{title:"تمرین‌های هفتگی",short:"هفتگی",description:"مرور تجربه‌ها و پیگیری روند رشد."},
    practical:{title:"تمرین‌های عملی",short:"عملی",description:"به‌کارگیری آموخته‌ها در موقعیت‌های واقعی."},
    reflection:{title:"تأمل و خودشناسی",short:"تأمل و خودشناسی",description:"نوشتن و فکر کردن برای شناخت بهتر خود."}
  };
  function practiceGroupFor(item) {
    const tags = Array.isArray(item.tags) ? item.tags.join(" ") : String(item.tags || "");
    const text = (String(item.title || "") + " " + String(item.summary || "") + " " + tags).toLowerCase();
    if (/(هفتگ|مرور هفته|پایان هفته|هفته‌ای|weekly)/i.test(text)) return "weekly";
    if (/(تأمل|تامل|خودشناسی|یادداشت|ارزش‌ها|ارزش ها|احساس|هیجان|بازاندیش|reflection)/i.test(text)) return "reflection";
    if (/(عملی|کاربردی|اجرا در|گفت.?وگو|مهارت|حل مسئله|تصمیم‌گیری|تصمیم گیری|practical)/i.test(text)) return "practical";
    if (/(روزانه|هر روز|روزمره|daily)/i.test(text)) return "daily";
    if (item.content_type === "course") return "weekly";
    if (["movement"].includes(item.content_type)) return "practical";
    if (["article","book","audio"].includes(item.content_type)) return "reflection";
    return "daily";
  }
  const state = {
    user:null, isAdmin:false, tab:"library", path:"calm", category:"", group:"all",
    query:"", categories:[], catalog:[], full:[], notes:[], progress:[],
    saved:[], recommendations:[], categoryLinks:[], resources:[], packages:[], entitlements:[], paymentRecords:[], rastaScores:{},
    rastaAiConversationId:null, rastaAiMessages:[], rastaAiConsent:false, rastaAiBusy:false, rastaAiStatus:"",
    busy:false
  };
  const root = () => document.getElementById("treasureContent");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
  const fa = value => Number(value || 0).toLocaleString("fa-IR");
  const dateFa = value => value ? new Date(value).toLocaleDateString("fa-IR") : "";
  const fullById = () => Object.fromEntries(state.full.map(item => [item.id,item]));
  const contentProgress = () => Object.fromEntries(state.progress.filter(row => row.content_id).map(row => [row.content_id,row]));
  const savedSet = () => new Set(state.saved.map(row => row.content_id));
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

  window.openHaluraTreasure = function(pathKey) {
    if (PATHS[pathKey]) state.path = pathKey;
    state.tab = "library";
    state.category = "";
    state.group = "all";
    window.go("treasure");
    loadTreasure();
  };

  function packageTestKey(slug) { return "halura_test_package_access_" + slug; }
  function packageTestActive(slug) { try { return localStorage.getItem(packageTestKey(slug)) === "1"; } catch (_) { return false; } }
  
  function ensureTestCheckoutStyles() {
    if (document.getElementById("ht-test-checkout-style")) return;
    const style = document.createElement("style");
    style.id = "ht-test-checkout-style";
    style.textContent = `
      .ht-checkout-backdrop{position:fixed;inset:0;z-index:10020;display:grid;place-items:center;padding:16px;background:rgba(28,35,27,.58);backdrop-filter:blur(5px);overflow:auto}
      .ht-checkout-dialog{position:relative;width:min(100%,520px);max-height:calc(100dvh - 32px);overflow:auto;background:#fffefa;border:1px solid #e6e8df;border-radius:24px;box-shadow:0 24px 80px #15201245;color:#343b31}
      .ht-checkout-top{padding:22px 24px 17px;background:linear-gradient(135deg,#f1f5ed,#faf6ed);border-bottom:1px solid #e8e9df}
      .ht-checkout-brand{display:flex;align-items:center;justify-content:space-between;gap:12px}
      .ht-checkout-brand b{font-size:1.05rem;color:#40523b}
      .ht-checkout-brand span{font-size:.72rem;color:#66745e;border:1px solid #d5dfce;border-radius:99px;padding:5px 10px}
      .ht-checkout-title{font-size:1.28rem;margin:20px 0 5px;color:#30392e}
      .ht-checkout-sub{font-size:.85rem;color:#697164;line-height:1.9;margin:0}
      .ht-checkout-body{padding:22px 24px 24px}
      .ht-checkout-steps{display:flex;align-items:center;gap:8px;margin-bottom:20px;font-size:.73rem;color:#71806a}
      .ht-checkout-steps i{height:1px;flex:1;background:#dce4d6}
      .ht-checkout-order{padding:16px;border:1px solid #e5e8df;border-radius:16px;background:#fff;margin-bottom:16px}
      .ht-checkout-order small{display:block;color:#788071;font-size:.75rem;margin-bottom:7px}
      .ht-checkout-order b{font-size:.98rem;color:#374332}
      .ht-checkout-order p{margin:6px 0 0;color:#7a8075;font-size:.8rem;line-height:1.8}
      .ht-checkout-total{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding-top:13px;border-top:1px dashed #dfe3d8}
      .ht-checkout-total span{font-size:.84rem;color:#5e6859}
      .ht-checkout-total strong{font-size:1.1rem;color:#405b39}
      .ht-checkout-method{display:flex;align-items:center;gap:12px;padding:13px;border:1px solid #dce5d6;border-radius:14px;background:#f7faf4;margin:16px 0}
      .ht-checkout-method em{font-style:normal;width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:#e6eee0;color:#4f6848;font-size:1.15rem}
      .ht-checkout-method b{display:block;font-size:.84rem}
      .ht-checkout-method small{display:block;color:#788071;font-size:.72rem;margin-top:3px}
      .ht-checkout-warning{padding:12px 13px;border-radius:12px;background:#fff7e8;border:1px solid #f0dfbd;color:#765c2e;font-size:.77rem;line-height:1.9;margin:14px 0}
      .ht-checkout-consent{display:flex;align-items:flex-start;gap:9px;font-size:.78rem;line-height:1.9;color:#5e665a;margin:15px 0}
      .ht-checkout-consent input{margin-top:5px;accent-color:#657d5d}
      .ht-checkout-actions{display:flex;gap:10px;margin-top:18px}
      .ht-checkout-primary,.ht-checkout-secondary{border:0;border-radius:13px;padding:13px 16px;font:inherit;font-size:.86rem;font-weight:750;cursor:pointer}
      .ht-checkout-primary{flex:1;background:#607a58;color:#fff;box-shadow:0 5px 14px #607a5833}
      .ht-checkout-primary:disabled{opacity:.42;cursor:not-allowed;box-shadow:none}
      .ht-checkout-secondary{background:#f0f1eb;color:#586151}
      .ht-checkout-success{text-align:center;padding:32px 24px 26px}
      .ht-checkout-success-mark{width:72px;height:72px;display:grid;place-items:center;margin:0 auto 17px;border-radius:50%;background:#e8f1e4;color:#55794d;font-size:2rem;box-shadow:0 0 0 9px #f3f7ef}
      .ht-checkout-success h3{font-size:1.35rem;color:#3e5938;margin:0 0 9px}
      .ht-checkout-success p{font-size:.85rem;line-height:2;color:#697164;margin:0 0 14px}
      .ht-checkout-receipt{padding:12px;border:1px dashed #d8dfd1;border-radius:12px;background:#fafbf8;font-size:.78rem;color:#697164;margin:16px 0}
      .ht-checkout-success .ht-checkout-primary{width:100%}
      .ht-checkout-close{border:0;background:transparent;color:#7b8276;font-size:1.35rem;cursor:pointer;padding:3px 8px}
      @media(max-width:480px){.ht-checkout-backdrop{padding:8px}.ht-checkout-dialog{border-radius:19px;max-height:calc(100dvh - 16px)}.ht-checkout-top{padding:18px 18px 14px}.ht-checkout-body{padding:18px}.ht-checkout-actions{flex-direction:column-reverse}.ht-checkout-secondary{width:100%}}
      @media(prefers-reduced-motion:reduce){.ht-checkout-backdrop *{scroll-behavior:auto!important}}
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
    const overlay = document.createElement("div");
    overlay.id = "ht-test-checkout";
    overlay.className = "ht-checkout-backdrop";
    overlay.innerHTML =
      '<section class="ht-checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="ht-checkout-title">' +
        '<header class="ht-checkout-top"><div class="ht-checkout-brand"><b>هالورا</b><div style="display:flex;align-items:center;gap:8px"><span>درگاه آزمایشی</span><button class="ht-checkout-close" type="button" aria-label="بستن">×</button></div></div>' +
        '<h2 class="ht-checkout-title" id="ht-checkout-title">تکمیل سفارش</h2><p class="ht-checkout-sub">یک قدم تا شروع مسیر رشدت فاصله داری.</p></header>' +
        '<div class="ht-checkout-body"><div class="ht-checkout-steps"><b>۱. مرور سفارش</b><i></i><b>۲. تأیید آزمایشی</b></div>' +
        '<div class="ht-checkout-order"><small>خلاصه سفارش</small><b>' + esc(pkg.title || "بسته رشد هالورا") + '</b>' +
        '<p>' + esc(pkg.subtitle || pkg.description || "دسترسی به محتوای اختصاصی و برنامه رشد") + '</p>' +
        '<div class="ht-checkout-total"><span>مبلغ نمایشی سفارش</span><strong>' + testPriceLabel(pkg) + '</strong></div></div>' +
        '<div class="ht-checkout-method"><em>▣</em><div><b>پرداخت از طریق درگاه هالورا</b><small>شبیه‌سازی‌شده · بدون اتصال بانکی</small></div></div>' +
        '<div class="ht-checkout-warning"><b>حالت آزمایشی</b><br>این صفحه فقط برای بررسی تجربه خرید ساخته شده است. هیچ مبلغی دریافت نمی‌شود، اطلاعات کارت بانکی وارد نمی‌کنی و هیچ تراکنش یا رسید بانکی واقعی ایجاد نخواهد شد.</div>' +
        '<label class="ht-checkout-consent"><input id="ht-checkout-confirm" type="checkbox"><span>می‌دانم این یک خرید آزمایشی است و با تأیید آن فقط دسترسی آزمایشی روی همین مرورگر فعال می‌شود.</span></label>' +
        '<div class="ht-checkout-actions"><button type="button" class="ht-checkout-secondary" data-ht-checkout-back>بازگشت</button><button type="button" class="ht-checkout-primary" data-ht-checkout-pay disabled>پرداخت آزمایشی و تکمیل سفارش</button></div>' +
        '</div></section>';
    document.body.appendChild(overlay);
    const checkbox = overlay.querySelector("#ht-checkout-confirm");
    const pay = overlay.querySelector("[data-ht-checkout-pay]");
    checkbox.addEventListener("change", () => { pay.disabled = !checkbox.checked; });
    overlay.querySelector(".ht-checkout-close").addEventListener("click", closeTestCheckout);
    overlay.querySelector("[data-ht-checkout-back]").addEventListener("click", closeTestCheckout);
    pay.addEventListener("click", () => {
      if (!checkbox.checked) return;
      if (!state.isAdmin) {
        overlay.querySelector(".ht-checkout-warning").textContent = "خرید آزمایشی فعلاً فقط برای حساب مدیریتی هالورا فعال است.";
        return;
      }
      try {
        localStorage.setItem(packageTestKey(pkg.slug), "1");
      } catch (_) {
        overlay.querySelector(".ht-checkout-warning").textContent = "مرورگر اجازه ذخیره وضعیت آزمایشی را نداد. لطفاً تنظیمات ذخیره‌سازی مرورگر را بررسی کن.";
        return;
      }
      state.path = targetPath;
      state.tab = "library";
      renderTestCheckoutSuccess(pkg, targetPath);
    });
    overlay.addEventListener("click", event => { if (event.target === overlay) closeTestCheckout(); });
    overlay.addEventListener("keydown", event => { if (event.key === "Escape") closeTestCheckout(); });
    pay.focus();
  }

  function renderTestCheckoutSuccess(pkg, targetPath) {
    const overlay = document.getElementById("ht-test-checkout");
    if (!overlay) return;
    overlay.innerHTML =
      '<section class="ht-checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="ht-checkout-success-title">' +
        '<div class="ht-checkout-success"><div class="ht-checkout-success-mark">✓</div>' +
        '<span class="ht-kicker">پایان شبیه‌سازی خرید</span><h3 id="ht-checkout-success-title">خرید آزمایشی با موفقیت انجام شد!</h3>' +
        '<p>دسترسی آزمایشی بسته <b>' + esc(pkg.title || "گنجینه رشد") + '</b> برای حساب مدیریتی تو روی همین مرورگر فعال شد. همراه هوشمند رستا هم برای آزمایش در دسترس خواهد بود.</p>' +
        '<div class="ht-checkout-receipt">کد پیگیری آزمایشی: <b>TEST-' + String(Date.now()).slice(-8) + '</b><br>این کد رسید بانکی یا شماره تراکنش واقعی نیست.</div>' +
        '<div class="ht-checkout-warning">هیچ پولی کسر نشده و هیچ پرداخت بانکی یا سابقه خرید واقعی در سوپابیس ثبت نشده است. این دسترسی فقط برای حساب مدیریتی و آزمایش پیش از انتشار فعال است.</div>' +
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
      if (lookup.error || !lookup.data) { alert("اطلاعات بسته در دسترس نیست. بارگذاری گنجینه را دوباره امتحان کن."); return; }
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
    if (!state.isAdmin) {
      alert("درگاه پرداخت واقعی هنوز وصل نشده است؛ خرید آزمایشی فعلاً فقط برای حساب مدیریتی فعال است.");
      return;
    }
    const allowedPaths = (pkg.path_keys || []).filter(key => PATHS[key]);
    const targetPath = preferredPath && allowedPaths.includes(preferredPath) ? preferredPath : (allowedPaths[0] || state.path);
    const now = Date.now();
    let entitlementActive = state.entitlements.some(row => row.package_id===pkg.id && row.status==="active" && (!row.starts_at || new Date(row.starts_at).getTime()<=now) && (!row.expires_at || new Date(row.expires_at).getTime()>now));
    if (!entitlementActive) {
      const entitlement = await db.from("user_entitlements").select("package_id,status,starts_at,expires_at").eq("user_id",data.session.user.id).eq("package_id",pkg.id).eq("status","active").maybeSingle();
      const row = entitlement.data;
      entitlementActive = !!row && (!row.starts_at || new Date(row.starts_at).getTime()<=now) && (!row.expires_at || new Date(row.expires_at).getTime()>now);
    }
    if (entitlementActive) { window.openHaluraTreasure(targetPath); return; }
    renderTestCheckout(pkg, targetPath);
  };


  const withTreasureTimeout = (promise, ms, label) => Promise.race([
    promise,
    new Promise((_,reject) => setTimeout(() => reject(new Error(label + " بیش از زمان معمول طول کشید.")),ms))
  ]);

  async function loadTreasure(retryAttempt=0) {
    const el = root();
    if (!el) return;
    el.innerHTML = '<div class="ht-loading">در حال آماده‌سازی گنجینه رشد هالورا…</div>';
    let stage = "شروع بارگذاری";
    try {
      stage = "بررسی نشست کاربر";
      const user = await withTreasureTimeout(getUser(),15000,"بررسی نشست کاربر");
      state.user = user;
      if (!user) {
        el.innerHTML = '<div class="ht-empty"><span class="ht-kicker">گنجینه رشد هالورا</span><h2>برای ورود به فضای شخصی گنجینه، وارد حساب کاربری‌ات شو.</h2><p>یادداشت‌ها و پیشرفت‌ها فقط در حساب خودت ذخیره می‌شوند.</p><button class="btn btn-primary" type="button" id="ht-login">ورود به حساب</button></div>';
        el.querySelector("#ht-login")?.addEventListener("click", () => { window.authTab("login"); window.go("signup"); });
        return;
      }

      stage = "دریافت اطلاعات گنجینه از پایگاه داده";
      const results = await withTreasureTimeout(Promise.all([
        db.from("treasure_categories").select("id,category_key,path_key,slug,title,description,content_type,sort_order").eq("is_active",true).order("sort_order"),
        db.from("growth_content_catalog").select("id,slug,content_type,title,path_keys,tags,duration_minutes,difficulty,access_level,package_slug").eq("is_published",true).order("title"),
        db.from("growth_content").select("id,slug,content_type,title,creator,summary,instructions,duration_minutes,difficulty,path_keys,tags,source_name,source_url,safety_note,access_level,package_slug,learning_objective,expected_outcome,recommended_when,audience_notes,steps,review_status,ai_eligible,is_published,updated_at"),
        db.from("user_notes").select("id,path_key,title,body,note_type,is_ai_share_allowed,created_at,updated_at").is("archived_at",null).order("updated_at",{ascending:false}).limit(80),
        db.from("user_activity_progress").select("id,path_key,activity_key,activity_type,status,progress_data,content_id,completed_at,updated_at").eq("user_id",user.id).order("updated_at",{ascending:false}).limit(300),
        db.from("user_saved_contents").select("content_id,created_at").order("created_at",{ascending:false}),
        db.from("ai_recommendations").select("id,path_key,content_id,title,reason,status,created_at").order("created_at",{ascending:false}).limit(12),
        db.from("halura_admins").select("user_id").eq("user_id",user.id).maybeSingle(),
        db.from("growth_content_categories").select("content_id,category_id"),
        db.from("growth_packages").select("id,slug,title,subtitle,description,path_keys,price_amount,currency,is_active").eq("is_active",true).order("title"),
        db.from("user_entitlements").select("package_id,status,starts_at,expires_at").eq("user_id",user.id),
        db.from("payment_records").select("package_id,status,verified_at,created_at").eq("user_id",user.id).eq("status","paid").not("verified_at","is",null)
      ]),20000,"دریافت اطلاعات گنجینه");
      stage = "بررسی پاسخ‌های پایگاه داده";
      const required = results.slice(0,7);
      for (const result of required) if (result.error) throw result.error;
      state.categories = results[0].data || [];
      state.catalog = results[1].data || [];
      state.full = results[2].data || [];
      state.notes = results[3].data || [];
      state.progress = results[4].data || [];
      state.rastaScores = state.progress
        .filter(row => row.path_key==="calm" && row.activity_type==="assessment" && row.status==="completed" && String(row.activity_key||"").startsWith("rasta:"))
        .sort((a,b)=>new Date(b.updated_at||0)-new Date(a.updated_at||0))
        .reduce((latest,row)=>{ const key=String(row.activity_key).slice(6); if(!latest[key]) latest[key]=Math.max(0,Math.min(100,Number(row.progress_data?.pct)||0)); return latest; },{});
      state.saved = results[5].data || [];
      state.recommendations = results[6].data || [];
      state.isAdmin = !results[7].error && !!results[7].data;
      state.categoryLinks = results[8].error ? [] : (results[8].data || []);
      state.packages = results[9].error ? [] : (results[9].data || []);
      state.entitlements = results[10].error ? [] : (results[10].data || []);
      state.paymentRecords = results[11].error ? [] : (results[11].data || []);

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
      ["library","کتابخانه گنجینه","library"],
      ["notes","دفتر من","notebook-pen"],
      ["saved","ذخیره‌شده‌ها","bookmark"]
    ];
    if (state.isAdmin) tabs.push(["admin","مدیریت محتوا","settings"]);
    el.innerHTML =
      '<div class="ht-header"><div><span class="ht-kicker">گنجینه اختصاصی مسیر '+esc(PATHS[state.path].name)+'</span><h2>گنجینه رشد '+esc(PATHS[state.path].name)+'</h2></div><div class="ht-header-mark" aria-hidden="true">✧</div></div>' +
      '<div class="ht-tabs" role="tablist">' + tabs.map(t =>
        '<button type="button" role="tab" aria-selected="' + (state.tab===t[0]?'true':'false') + '" class="' + (state.tab===t[0]?'active':'') + '" data-ht-tab="' + t[0] + '">' + esc(t[1]) + '</button>'
      ).join("") + '</div>' +
      '<div id="ht-tab-content">' + renderTab() + '</div>';
  }


  function canAccessContent(item) {
    if (item.access_level !== "paid") return true;
    const pkg = state.packages.find(entry => entry.slug===item.package_slug);
    if (!pkg) return false;
    if (state.isAdmin && packageTestActive(pkg.slug)) return true;
    const now = Date.now();
    return state.entitlements.some(row => row.package_id===pkg.id && row.status==="active" && (!row.starts_at || new Date(row.starts_at).getTime()<=now) && (!row.expires_at || new Date(row.expires_at).getTime()>now));
  }

  function renderTab() {
    if (state.tab==="notes") return renderJournal();
    if (state.tab==="saved") return renderSaved();
    if (state.tab==="admin" && state.isAdmin) return renderAdmin();
    return renderLibrary();
  }

  function renderLibrary() {
    const allFull = fullById();
    const full = Object.fromEntries(state.catalog.filter(item => (item.path_keys || []).includes(state.path) && canAccessContent(item)).map(item => [item.id,allFull[item.id]]).filter(entry => !!entry[1]));
    const filtered = state.catalog.filter(item => (item.path_keys || []).includes(state.path));
    const personalized = state.path==="calm" ? recommendedRastaContent(filtered,state.rastaScores) : filtered;
    const grouped = personalized.map(item => ({item,group:practiceGroupFor(item)}));
    const visibleItems = state.group==="all" ? personalized : grouped.filter(entry=>entry.group===state.group).map(entry=>entry.item);
    const groupCounts = Object.keys(PRACTICE_GROUPS).reduce((counts,key)=>{counts[key]=grouped.filter(entry=>entry.group===key).length;return counts;},{});
    const groupFilters = '<nav class="ht-practice-groups" aria-label="دسته‌بندی تمرین‌ها">' +
      '<button type="button" data-ht-group="all" class="'+(state.group==="all"?"active":"")+'">همه <small>'+fa(personalized.length)+'</small></button>' +
      Object.entries(PRACTICE_GROUPS).map(([key,group])=>'<button type="button" data-ht-group="'+key+'" class="'+(state.group===key?"active":"")+'">'+esc(group.title)+' <small>'+fa(groupCounts[key])+'</small></button>').join("") +
      '</nav>';
    const otherPaths = Object.keys(PATHS).filter(key => key !== state.path).map(key =>
      '<button type="button" class="ht-path-chip" data-ht-path="' + key + '" data-path="' + key + '"><b>' + PATHS[key].name + '</b><small>' + PATHS[key].subtitle + '</small><span>ورود به گنجینه</span></button>'
    ).join("");
    return '<section class="ht-library">' +
      '<div class="ht-section-title"><div><span class="ht-kicker">' + PATHS[state.path].name + '</span><h3>پیشنهادهای متناسب با ارزیابی تو</h3></div><span class="ht-count">' + fa(personalized.length) + ' عنوان</span></div>' +
      (state.path==="calm" ? rastaRecommendationSummary(state.rastaScores,personalized.length) : '') +
      '<div class="ht-practice-groups-intro"><b>دسته‌بندی محتوا</b><span>می‌توانی بر اساس زمانی که داری یا نوع فعالیت، یک گروه را انتخاب کنی.</span></div>' + groupFilters +
      (visibleItems.length ? '<div class="ht-content-grid">' + visibleItems.map(item => renderContentCard(item,full[item.id])).join("") + '</div>' : '<div class="ht-empty"><h3>'+(personalized.length ? "در این دسته هنوز محتوایی منتشر نشده است." : (state.path==="calm" ? "با نمره‌های فعلی، محتوای منتشرشده و مرتبطی برای نمایش نداریم." : "هنوز محتوایی در این مسیر ثبت نشده."))+'</h3><p>'+(state.path==="calm" ? "محتوای نامرتبط جایگزین پیشنهادهای متناسب نمی‌شود." : "با انتشار محتوای این مسیر، عنوان‌های مرتبط اینجا نمایش داده می‌شوند.")+'</p></div>') +
      (state.path==="calm" ? renderRastaCompanion() : "") +
      '<section class="ht-other-paths"><div class="ht-section-title"><div><span class="ht-kicker">ادامه مسیر رشد</span><h3>گنجینه‌های دیگر هالورا</h3></div></div><div class="ht-path-switch">' + otherPaths + '</div></section>' +
      '</section>';
  }


  function hasVerifiedRastaAccess() {
    if (state.isAdmin && packageTestActive("rasta-growth-plan")) return true;
    const pkg = state.packages.find(item => item.slug === "rasta-growth-plan");
    if (!pkg) return false;
    const now = Date.now();
    const entitlement = state.entitlements.some(row =>
      row.package_id === pkg.id && row.status === "active" &&
      (!row.starts_at || new Date(row.starts_at).getTime() <= now) &&
      (!row.expires_at || new Date(row.expires_at).getTime() > now)
    );
    const payment = state.paymentRecords.some(row =>
      row.package_id === pkg.id && row.status === "paid" && !!row.verified_at
    );
    return entitlement && payment;
  }

  function renderRastaCompanion() {
    const access = hasVerifiedRastaAccess();
    const messages = state.rastaAiMessages.map(item =>
      '<div style="padding:10px 12px;border-radius:12px;margin:8px 0;background:' +
      (item.role === "assistant" ? "#f1f6f0" : "#f7f3eb") +
      '"><b>' + (item.role === "assistant" ? "همراه رشد رستا" : "تو") +
      '</b><p style="white-space:pre-wrap;margin:5px 0 0">' + esc(item.content) + '</p></div>'
    ).join("");
    if (!access) {
      return '<section class="ht-rasta-ai" style="margin:22px 0;padding:18px;border:1px solid #dce5d8;border-radius:18px;background:#f8faf7">' +
        '<span class="ht-kicker">همراه هوشمند رشد رستا</span><h3 style="margin:6px 0 8px">گفت‌وگوی شخصی با همراه رشد</h3>' +
        '<p>این قابلیت پس از خرید واقعی بسته گنجینه رشد رستا و تأیید پرداخت فعال می‌شود. خرید آزمایشی مرورگر برای دسترسی به دستیار کافی نیست.</p>' +
        '</section>';
    }
    return '<section class="ht-rasta-ai" style="margin:22px 0;padding:18px;border:1px solid #dce5d8;border-radius:18px;background:#f8faf7">' +
      '<span class="ht-kicker">ویژه خریداران بسته رستا</span><h3 style="margin:6px 0 8px">همراه هوشمند رشد رستا</h3>' +
      '<p>می‌توانی درباره نتیجه رستا، تمرین‌های تأییدشده و قدم بعدی مسیرت سؤال کنی. دستیار درمانگر یا ابزار تشخیص پزشکی و روان‌شناختی نیست.</p>' +
      '<label style="display:flex;gap:9px;align-items:flex-start;margin:12px 0;font-size:13px;line-height:1.9"><input id="ht-rasta-ai-consent" type="checkbox" ' + (state.rastaAiConsent ? "checked" : "") + ' style="margin-top:5px">' +
      '<span>رضایت می‌دهم نتیجه ارزیابی رستا و پیشرفت ثبت‌شده‌ام برای شخصی‌سازی پاسخ‌ها به سرویس هوش مصنوعی ارسال شود. یادداشت‌های خصوصی من ارسال نمی‌شوند.</span></label>' +
      '<div class="ht-rasta-ai-messages" aria-live="polite">' + messages + '</div>' +
      (state.rastaAiStatus ? '<p role="status" style="color:#805b36">' + esc(state.rastaAiStatus) + '</p>' : '') +
      '<form id="ht-rasta-ai-form" style="display:grid;gap:9px;margin-top:12px">' +
      '<textarea name="message" rows="3" maxlength="1600" required placeholder="مثلاً از نتیجه رستا چه قدم کوچکی می‌توانم شروع کنم؟" style="width:100%;padding:12px;border:1px solid #d7dfd2;border-radius:12px;font:inherit"></textarea>' +
      '<button class="ht-primary-btn" type="submit" ' + (state.rastaAiBusy ? "disabled" : "") + '>' + (state.rastaAiBusy ? "در حال دریافت پاسخ…" : "ارسال پیام") + '</button></form>' +
      '<small style="display:block;margin-top:10px;line-height:1.8;color:#667064">هر پیام ممکن است هزینه مصرف API ایجاد کند. متن گفت‌وگو برای ادامه مکالمه در حساب تو ذخیره می‌شود.</small>' +
      '</section>';
  }

  async function sendRastaAiMessage(form) {
    if (!hasVerifiedRastaAccess()) {
      state.rastaAiStatus = "برای استفاده از همراه هوشمند، دسترسی بسته رستا لازم است.";
      render();
      return;
    }
    if (!state.rastaAiConsent) {
      state.rastaAiStatus = "برای ارسال اطلاعات ارزیابی و پیشرفت، ابتدا رضایت خودت را فعال کن.";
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
      const body = {message, test_mode: state.isAdmin && packageTestActive("rasta-growth-plan")};
      if (state.rastaAiConversationId) body.conversation_id = state.rastaAiConversationId;
      else body.consent_to_personalization = true;
      const {data,error} = await db.functions.invoke("halura-rasta-companion",{body});
      if (error) throw error;
      if (!data || !data.reply) throw new Error(data?.error || "پاسخ معتبری از دستیار دریافت نشد.");
      state.rastaAiConversationId = data.conversation_id || state.rastaAiConversationId;
      state.rastaAiMessages.push({role:"assistant",content:String(data.reply)});
      state.rastaAiStatus = "پاسخ دریافت شد · " + fa(data.remaining_today) + " پیام از سهمیه امروز باقی مانده";
    } catch (error) {
      console.error("Halura Rasta AI:",error);
      const detail = error?.context?.error || error?.message || "خطای نامشخص";
      const messages = {
        active_purchase_required:"دسترسی فعال به بسته رستا پیدا نشد.",
        verified_payment_required:"پرداخت بسته هنوز تأیید نشده است.",
        personalization_consent_required:"رضایت شخصی‌سازی لازم است.",
        daily_limit_reached:"سهمیه روزانه گفت‌وگو به پایان رسیده است.",
        assistant_not_configured:"تنظیمات دستیار کامل نیست."
      };
      state.rastaAiStatus = messages[detail] || "ارسال پیام انجام نشد. کمی بعد دوباره تلاش کن.";
    } finally {
      state.rastaAiBusy = false;
      render();
    }
  }

  // Rasta recommendations are driven by completed assessment scores.
  // Scores below 34 do not trigger exercises; 34-66 show foundational items; 67+ prioritize additional support.
  const RASTA_CONTENT_RULES = {
    "program-calm-five-day-rhythm": [{section:"balance",min:34,reason:"برای بازبینی ریتم روزانه و انتخاب یک تغییر کوچک"},{section:"habits",min:34,reason:"برای ساخت عادت‌های کوچک و قابل‌تداوم"}],
    "rasta-care-pressure-map": [{section:"balance",min:34,reason:"برای شناسایی سرچشمه‌های فشار در زندگی روزمره"}],
    "rasta-care-thoughts-reality": [{section:"care",min:34,reason:"برای بررسی منصفانه‌تر افکار درگیرکننده"}],
    "rasta-care-emotion-pause": [{section:"care",min:34,reason:"برای شناخت احساس و نیاز پیش از واکنش"}],
    "rasta-care-boundaries": [{section:"balance",min:67,reason:"برای تنظیم درخواست‌ها متناسب با ظرفیت روزانه"}],
    "rasta-care-stepwise-problem-solving": [{section:"balance",min:67,reason:"برای تبدیل فشارهای پراکنده به یک اقدام روشن"}],
    "article-habit-basics": [{section:"habits",min:34,reason:"برای ساخت و تثبیت عادت‌های کوچک"}],
    "exercise-energy-log": [{section:"habits",min:67,reason:"برای مشاهده و پیگیری الگوی عادت‌ها"},{section:"energy",min:34,reason:"برای شناخت تغییرات انرژی روزانه"}],
    "book-rest-art": [{section:"energy",min:34,reason:"برای شناخت روش‌های استراحت و بازیابی"}],
    "breath-natural-pause": [{section:"energy",min:34,reason:"برای ایجاد یک مکث کوتاه و بدون فشار"}],
    "breath-soft-exhale": [{section:"energy",min:67,reason:"برای توجه آرام به روند طبیعی بازدم"}],
    "move-gentle-walk": [{section:"energy",min:67,reason:"برای افزودن وقفه حرکتی متناسب به روز"}],
    "move-shoulder-release": [{section:"energy",min:67,reason:"برای یک وقفه حرکتی بسیار ملایم"}]
  };
  function recommendedRastaContent(items,scores) {
    const rank={balance:0,habits:1,energy:2,care:3};
    return items.map(item=>{
      const rules=RASTA_CONTENT_RULES[item.slug]||[];
      const matches=rules.filter(rule=>Number(scores?.[rule.section]??-1)>=rule.min)
        .sort((a,b)=>(Number(scores[b.section]||0)-Number(scores[a.section]||0)));
      if(!matches.length)return null;
      const best=matches[0];
      return {...item,_rastaReason:best.reason,_rastaScore:Number(scores[best.section]||0),_rastaSection:best.section};
    }).filter(Boolean).sort((a,b)=>b._rastaScore-a._rastaScore || rank[a._rastaSection]-rank[b._rastaSection]);
  }
  function rastaRecommendationSummary(scores,count) {
    const labels={balance:"تعادل روزمره",habits:"عادت‌های روزانه",energy:"انرژی و بازیابی",care:"مراقبت از خود"};
    const active=Object.entries(scores||{}).filter(([,score])=>Number(score)>=34).sort((a,b)=>b[1]-a[1]);
    if(!Object.keys(scores||{}).length)return '<p class="ht-recommendation-note">برای انتخاب تمرین‌های مناسب، ابتدا ارزیابی‌های رستا را تکمیل کن. فقط بخش‌هایی که نمره‌شان نشان‌دهنده نیاز به توجه باشد، مبنای پیشنهاد قرار می‌گیرند.</p>';
    if(!active.length)return '<p class="ht-recommendation-note">نمره‌های فعلی‌ات در بازه دشواری کمتر قرار دارند؛ بنابراین تمرین‌های مداخله‌ای به تو پیشنهاد نمی‌شوند. اینجا فقط محتوای متناسب با نیازهای ثبت‌شده نمایش داده می‌شود.</p>';
    return '<p class="ht-recommendation-note">پیشنهادها بر اساس نمره‌های ثبت‌شده انتخاب شده‌اند: '+active.map(([key,score])=>labels[key]+' ('+fa(score)+' از ۱۰۰)').join('، ')+'. '+(count?'تمرین‌های مرتبط در اولویت نمایش‌اند.':'برای این بخش‌ها هنوز محتوای اختصاصیِ منتشرشده کافی نداریم؛ محتوای نامرتبط جایگزین نمی‌شود.')+'</p>';
  }

  function renderContentCard(item, full) {
    const saved = savedSet().has(item.id);
    const progress = contentProgress()[item.id];
    const resources = state.resources.filter(r => r.content_id===item.id);
    const steps = full && Array.isArray(full.steps) ? full.steps : [];
    const detail = full
      ? '<div class="ht-content-detail">' +
          (full.learning_objective ? '<p><b>هدف یادگیری:</b> ' + esc(full.learning_objective) + '</p>' : '') +
          (full.summary ? '<p>' + esc(full.summary) + '</p>' : '') +
          (full.instructions ? '<p><b>روش اجرا:</b><br>' + esc(full.instructions) + '</p>' : '') +
          (steps.length ? '<ol>' + steps.map(step => '<li>' + esc(step) + '</li>').join("") + '</ol>' : '') +
          (full.expected_outcome ? '<p><b>نتیجه مورد انتظار:</b> ' + esc(full.expected_outcome) + '</p>' : '') +
          (full.recommended_when ? '<p><b>زمان مناسب:</b> ' + esc(full.recommended_when) + '</p>' : '') +
          (full.safety_note ? '<p class="ht-safety"><b>نکته:</b> ' + esc(full.safety_note) + '</p>' : '') +
          (resources.length ? '<div class="ht-resources">' + resources.map(r => {
            const url = safeUrl(r.url);
            return url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + ' ↗</a>' : '<span>' + esc(r.title) + '</span>';
          }).join("") + '</div>' : '') +
        '</div>'
      : '<div class="ht-locked-copy"><span>محتوای کامل در بسته رشد مرتبط قرار دارد.</span><small>پس از فعال‌شدن دسترسی، توضیحات و مراحل اجرا اینجا نمایش داده می‌شود.</small></div>';
    return '<article class="ht-content-card">' +
      '<div class="ht-content-top"><span class="ht-type">' + esc(TYPE_NAMES[item.content_type] || "منبع") + '</span><span class="ht-content-group">' + esc(PRACTICE_GROUPS[practiceGroupFor(item)].short) + '</span><span class="ht-access">' + (full?'قابل مشاهده':'عنوان') + '</span></div>' +
      '<h4>' + esc(item.title) + '</h4>' +
      (item._rastaReason ? '<p class="ht-recommendation-reason">پیشنهاد بر اساس ارزیابی: ' + esc(item._rastaReason) + '</p>' : '') +
      (full && full.creator ? '<p class="ht-creator">' + esc(full.creator) + '</p>' : '') +
      '<div class="ht-meta">' + (item.duration_minutes ? '<span>' + fa(item.duration_minutes) + ' دقیقه</span>' : '') + '<span>' + (item.difficulty==="beginner"?"مقدماتی":item.difficulty==="intermediate"?"متوسط":"پیشرفته") + '</span></div>' +
      detail +
      '<div class="ht-card-actions">' +
        '<button type="button" class="ht-secondary-btn" data-ht-action="save" data-id="' + item.id + '">' + (saved?'حذف از ذخیره‌ها':'ذخیره برای بعد') + '</button>' +
        (full ? '<button type="button" class="ht-primary-btn" data-ht-action="complete" data-id="' + item.id + '">' + (progress?.status==="completed"?'انجام‌شده ✓':'ثبت انجام تمرین') + '</button>' : '') +
      '</div>' +
      '</article>';
  }

  function renderJournal() {
    return '<div class="ht-journal">' + renderNotes() + renderProgress() + '</div>';
  }

  function renderNotes() {
    const noteCards = state.notes.map(note =>
      '<article class="ht-note-card"><div class="ht-note-head"><div><b>' + esc(note.title) + '</b><small>' + dateFa(note.updated_at) + (note.path_key?' · '+esc(PATHS[note.path_key]?.name||""):"") + '</small></div><button type="button" class="ht-delete-note" data-ht-action="delete-note" data-id="' + note.id + '" aria-label="حذف یادداشت">حذف</button></div><p>' + esc(note.body) + '</p>' +
      (note.is_ai_share_allowed?'<span class="ht-note-consent">اجازه استفاده در پیشنهادهای شخصی هوشمند فعال است</span>':'<span class="ht-note-private">فقط برای خودت</span>') + '</article>'
    ).join("");
    return '<section class="ht-notes"><div class="ht-section-title"><div><span class="ht-kicker">ثبت تجربه‌ها</span><h3>یادداشت‌ها و آموخته‌های من</h3></div><span class="ht-count">' + fa(state.notes.length) + ' یادداشت</span></div>' +
      '<form id="ht-note-form" class="ht-note-form"><label>عنوان یادداشت<input name="title" maxlength="90" placeholder="مثلاً چیزی که امروز فهمیدم"></label><label>مسیر مرتبط<select name="path_key"><option value="">بدون مسیر مشخص</option>' + Object.keys(PATHS).map(k=>'<option value="'+k+'">'+PATHS[k].name+'</option>').join("") + '</select></label><label>یادداشت<textarea name="body" rows="5" maxlength="6000" required placeholder="ایده، تجربه یا آموخته‌ات را اینجا بنویس…"></textarea></label><label class="ht-consent"><input type="checkbox" name="ai_consent"> اجازه می‌دهم دستیار هوشمند در پیشنهادهای شخصی بعدی از این یادداشت استفاده کند.</label><button class="ht-primary-btn" type="submit">ذخیره یادداشت</button></form>' +
      '<div class="ht-notes-list">' + (noteCards || '<div class="ht-empty"><h3>هنوز یادداشتی ثبت نکرده‌ای.</h3><p>هر ایده یا آموخته‌ای را می‌توانی اینجا نگه داری.</p></div>') + '</div></section>';
  }

  function renderSaved() {
    const ids = savedSet();
    const allFull = fullById();
    const full = Object.fromEntries(state.catalog.filter(item => ids.has(item.id) && canAccessContent(item)).map(item => [item.id,allFull[item.id]]).filter(entry => !!entry[1]));
    const items = state.catalog.filter(item => ids.has(item.id));
    return '<section class="ht-saved"><div class="ht-section-title"><div><span class="ht-kicker">برای بعد نگه داشته‌ای</span><h3>محتوای ذخیره‌شده</h3></div><span class="ht-count">' + fa(items.length) + ' عنوان</span></div>' +
      (items.length ? '<div class="ht-content-grid">' + items.map(item=>renderContentCard(item,full[item.id])).join("") + '</div>' : '<div class="ht-empty"><h3>هنوز محتوایی ذخیره نکرده‌ای.</h3><p>از کتابخانه گنجینه می‌توانی هر عنوانی را برای بعد نگه داری.</p></div>') +
      '</section>';
  }

  function renderProgress() {
    const completed = state.progress.filter(row => row.status==="completed").length;
    const inProgress = state.progress.filter(row => row.status==="in_progress").length;
    const recommendations = state.recommendations.map(rec =>
      '<article class="ht-recommendation"><span>' + esc(PATHS[rec.path_key]?.name || "پیشنهاد هالورا") + '</span><b>' + esc(rec.title) + '</b><p>' + esc(rec.reason) + '</p><small>وضعیت: ' + (rec.status==="accepted"?"پذیرفته‌شده":rec.status==="completed"?"تکمیل‌شده":rec.status==="dismissed"?"کنارگذاشته‌شده":"پیشنهادی") + '</small></article>'
    ).join("");
    const saved = savedSet();
    return '<section class="ht-progress"><div class="ht-section-title"><div><span class="ht-kicker">مرور مسیر</span><h3>پیشرفت من</h3></div></div>' +
      '<div class="ht-stats"><div><span>فعالیت‌های تکمیل‌شده</span><b>' + fa(completed) + '</b></div><div><span>فعالیت‌های در حال انجام</span><b>' + fa(inProgress) + '</b></div><div><span>محتوای ذخیره‌شده</span><b>' + fa(saved.size) + '</b></div></div>' +
      '<div class="ht-section-title"><div><span class="ht-kicker">مرور مسیر</span><h3>آخرین فعالیت‌ها</h3></div></div>' +
      (state.progress.length ? '<div class="ht-activity-list">' + state.progress.slice(0,12).map(row => '<div><span>' + esc(PATHS[row.path_key]?.name || "هالورا") + '</span><b>' + esc(row.activity_key.replace(/^treasure:/,"")) + '</b><small>' + (row.status==="completed"?"تکمیل‌شده":row.status==="in_progress"?"در حال انجام":"شروع‌نشده") + ' · ' + dateFa(row.updated_at) + '</small></div>').join("") + '</div>' : '<div class="ht-empty"><p>با انجام اولین فعالیت، سابقه پیشرفتت اینجا ثبت می‌شود.</p></div>') +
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
      status.textContent = "در حال ارسال درخواست آزمایشی امن به هوشی…";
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
        status.textContent = "اتصال برقرار است؛ پاسخ هوشی: «" + String(data.message).slice(0,240) + "»";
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
      button.textContent = "آزمایش اتصال هوشی";
    }
  }

  function renderAdmin() {
    const rows = state.full.slice().sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||"")));
    const options = state.categories.filter(c=>c.path_key==="calm");
    return '<section class="ht-admin"><div class="ht-section-title"><div><span class="ht-kicker">فضای مدیریت</span><h3>افزودن محتوای تازه</h3></div><span class="ht-admin-mark">مدیر</span></div>' +
      '<section class="ht-hooshi-test" style="margin:18px 0;padding:16px;border:1px solid #d9e3d5;border-radius:16px;background:#f7faf6"><span class="ht-kicker">بررسی فنی · فقط مدیر</span><h3 style="margin:6px 0">آزمایش اتصال دستیار هوشمند</h3><p style="margin:0 0 12px">این آزمایش فقط یک پیام ثابت به هوشی می‌فرستد؛ از نتیجه ارزیابی، اطلاعات شخصی یا سابقه گفت‌وگو استفاده نمی‌کند و خریدی هم ثبت نمی‌شود.</p><button type="button" class="ht-primary-btn" data-ht-action="hooshi-test">آزمایش اتصال هوشی</button><p id="ht-hooshi-test-status" role="status" aria-live="polite" style="margin:12px 0 0;overflow-wrap:anywhere"></p></section>' +
      '<p class="ht-admin-note">محتوای تازه ابتدا پیش‌نویس می‌ماند. پس از بررسی می‌توانی آن را منتشر کنی و در صورت تأیید کیفیت، برای استفاده دستیار هم مجاز کنی.</p>' +
      '<form id="ht-admin-form" class="ht-admin-form">' +
        '<label>عنوان محتوا<input name="title" required maxlength="160"></label>' +
        '<label>نوع محتوا<select name="content_type"><option value="book">کتاب</option><option value="exercise">تمرین</option><option value="article">آموزش</option><option value="course">برنامه رشد</option><option value="movement">فعالیت</option><option value="breathing">تنفس</option><option value="audio">صوت</option></select></label>' +
        '<label>مسیر<select name="path_key">' + Object.keys(PATHS).map(k=>'<option value="'+k+'">'+PATHS[k].name+'</option>').join("") + '</select></label>' +
        '<label>دسته‌بندی<select name="category_id">' + state.categories.map(c=>'<option data-path="'+c.path_key+'" data-slug="'+c.slug+'" value="'+c.id+'">'+esc(PATHS[c.path_key]?.name||"")+' · '+esc(c.title)+'</option>').join("") + '</select></label>' +
        '<label>نویسنده / پدیدآورنده<input name="creator" maxlength="160"></label>' +
        '<label>مدت زمان (دقیقه)<input name="duration" type="number" min="1" max="240"></label>' +
        '<label>سطح<select name="difficulty"><option value="beginner">مقدماتی</option><option value="intermediate">متوسط</option><option value="advanced">پیشرفته</option></select></label>' +
        '<label>دسترسی<select name="access_level"><option value="paid">بسته پولی</option><option value="free">رایگان</option></select></label>' +
        '<label class="ht-wide">خلاصه محتوا<textarea name="summary" rows="3" required maxlength="3000"></textarea></label>' +
        '<label class="ht-wide">هدف یادگیری<textarea name="learning_objective" rows="2"></textarea></label>' +
        '<label class="ht-wide">روش اجرا / توضیحات<textarea name="instructions" rows="4"></textarea></label>' +
        '<label class="ht-wide">مراحل (هر مرحله در یک خط)<textarea name="steps" rows="4"></textarea></label>' +
        '<label class="ht-wide">نتیجه مورد انتظار<input name="expected_outcome"></label>' +
        '<label class="ht-wide">زمان مناسب پیشنهاد<textarea name="recommended_when" rows="2"></textarea></label>' +
        '<label class="ht-wide">کلیدواژه‌ها (با ویرگول جدا کن)<input name="tags" placeholder="تمرکز، عادت، یادگیری"></label>' +
        '<label>نام منبع<input name="source_name"></label><label>پیوند منبع<input name="source_url" type="url" placeholder="https://…"></label>' +
        '<label class="ht-wide">نکته ایمنی / محدودیت کاربرد<textarea name="safety_note" rows="2"></textarea></label>' +
        '<button class="ht-primary-btn ht-wide" type="submit">ذخیره به‌عنوان پیش‌نویس</button>' +
      '</form>' +
      '<div class="ht-section-title"><div><span class="ht-kicker">بازبینی محتوا</span><h3>محتواهای ثبت‌شده (' + fa(rows.length) + ')</h3></div></div>' +
      '<div class="ht-admin-list">' + rows.map(item =>
        '<article class="ht-admin-row"><div class="ht-admin-row-main"><b>' + esc(item.title) + '</b><small>' + esc((item.path_keys||[]).map(k=>PATHS[k]?.name||k).join("، ")) + ' · ' + esc(item.review_status) + '</small></div>' +
        '<details class="ht-admin-preview"><summary>مشاهده پیش‌نویس و جزئیات</summary>' +
        (item.summary ? '<p><b>خلاصه:</b> ' + esc(item.summary) + '</p>' : '') +
        (item.learning_objective ? '<p><b>هدف یادگیری:</b> ' + esc(item.learning_objective) + '</p>' : '') +
        (item.instructions ? '<p><b>روش اجرا:</b> ' + esc(item.instructions) + '</p>' : '') +
        ((item.steps||[]).length ? '<b>نگاه تخصصی و مراحل:</b><ol>' + item.steps.map(step=>'<li>' + esc(step) + '</li>').join("") + '</ol>' : '') +
        (item.expected_outcome ? '<p><b>نتیجه مورد انتظار:</b> ' + esc(item.expected_outcome) + '</p>' : '') +
        (item.recommended_when ? '<p><b>زمان پیشنهاد:</b> ' + esc(item.recommended_when) + '</p>' : '') +
        (item.safety_note ? '<p class="ht-safety"><b>نکته ایمنی:</b> ' + esc(item.safety_note) + '</p>' : '') +
        (item.source_name ? '<p><b>منبع:</b> ' + esc(item.source_name) + (safeUrl(item.source_url) ? ' · <a href="' + esc(safeUrl(item.source_url)) + '" target="_blank" rel="noopener noreferrer">مشاهده مرجع</a>' : '') + '</p>' : '') +
        '</details>' +
        '<label class="ht-ai-toggle"><input type="checkbox" data-ht-ai="' + item.id + '" ' + (item.ai_eligible?'checked':'') + '> اجازه استفاده دستیار</label>' +
        '<div class="ht-admin-actions"><button type="button" data-ht-action="approve" data-id="' + item.id + '">تأیید و انتشار</button><button type="button" data-ht-action="archive" data-id="' + item.id + '">بایگانی</button></div></article>'
      ).join("") + '</div></section>';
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
      is_ai_share_allowed:!!form.elements.ai_consent.checked,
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
    const duration = form.elements.duration.value;
    const steps = form.elements.steps.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const slug = "content-" + (window.crypto?.randomUUID ? window.crypto.randomUUID().slice(0,12) : Date.now().toString(36));
    const packageSlug = pathKey==="calm" ? "rasta-growth-plan" : "halura-growth-toolkit";
    const payload = {
      slug, content_type:type, title, creator:form.elements.creator.value.trim() || null,
      summary:form.elements.summary.value.trim(),
      instructions:form.elements.instructions.value.trim() || null,
      duration_minutes:duration ? Number(duration) : null,
      difficulty:form.elements.difficulty.value, path_keys:[pathKey],
      tags:form.elements.tags.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean),
      source_name:form.elements.source_name.value.trim() || null,
      source_url:safeUrl(form.elements.source_url.value) || null,
      safety_note:form.elements.safety_note.value.trim() || null,
      is_published:false, access_level:form.elements.access_level.value, package_slug:packageSlug,
      learning_objective:form.elements.learning_objective.value.trim() || null,
      expected_outcome:form.elements.expected_outcome.value.trim() || null,
      recommended_when:form.elements.recommended_when.value.trim() || null,
      steps, review_status:"draft", ai_eligible:false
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
      progress_data:{content_title:item.title},
      started_at:existing?.updated_at || now, completed_at:now, updated_at:now
    };
    const {error} = await db.from("user_activity_progress").upsert(payload,{onConflict:"user_id,activity_key"});
    if (error) { alert("ثبت پیشرفت انجام نشد."); console.error(error); return; }
    await loadTreasure();
    state.tab="library"; render();
  }

  async function toggleSaved(id) {
    const exists = savedSet().has(id);
    const query = exists
      ? db.from("user_saved_contents").delete().eq("user_id",state.user.id).eq("content_id",id)
      : db.from("user_saved_contents").insert({user_id:state.user.id,content_id:id});
    const {error} = await query;
    if (error) { alert("ذخیره محتوا انجام نشد."); console.error(error); return; }
    await loadTreasure();
    state.tab="library"; render();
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
      if (path) { state.path=path.dataset.htPath; state.category=""; state.group="all"; render(); return; }
      const group = event.target.closest("[data-ht-group]");
      if (group) { state.group=group.dataset.htGroup || "all"; render(); return; }
      const action = event.target.closest("[data-ht-action]");
      if (!action) return;
      if (action.dataset.htAction==="package") return window.haluraStartTestPurchase(action.dataset.slug);
      if (action.dataset.htAction==="hooshi-test") return runAdminHooshiTest(action);
      if (action.dataset.htAction==="search") {
        state.query = el.querySelector("#ht-search")?.value || "";
        render(); return;
      }
      if (action.dataset.htAction==="save") return toggleSaved(action.dataset.id);
      if (action.dataset.htAction==="complete") return markComplete(action.dataset.id);
      if (["approve","archive","delete-note"].includes(action.dataset.htAction)) return adminAction(action.dataset.htAction,action.dataset.id,action);
    });
    el.addEventListener("change", event => {
      if (event.target.id==="ht-category") { state.category=event.target.value; render(); }
      if (event.target.id==="ht-rasta-ai-consent") { state.rastaAiConsent=!!event.target.checked; }
      if (event.target.closest("#ht-admin-form") && ["path_key","content_type"].includes(event.target.name)) syncAdminCategoryOptions();
    });
    el.addEventListener("submit", async event => {
      if (event.target.id==="ht-note-form") { event.preventDefault(); await saveNote(event.target); }
      if (event.target.id==="ht-rasta-ai-form") { event.preventDefault(); await sendRastaAiMessage(event.target); }
      if (event.target.id==="ht-admin-form") { event.preventDefault(); await createContent(event.target); }
    });
  }

  const originalRender = render;
  render = function() { originalRender(); bindEvents(); syncAdminCategoryOptions(); };

  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",bindEvents);
  else bindEvents();
  window.addEventListener("popstate",() => {
    if (document.getElementById("screen-treasure")?.classList.contains("active")) loadTreasure();
  });
})();