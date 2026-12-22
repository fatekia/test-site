/* Halura Growth Toolkit — curated, adaptive starter recommendations */
(() => {
  const db = window.haluraSupabase;
  const root = document.getElementById("dashboardContent");
  if (!db || !root) return;

  const library = {
    calm: {
      title: "رستا · تعادل و زندگی",
      reason: "پیشنهادها بر محور عادت‌های روزانه، انرژی، استراحت و مدیریت زمان انتخاب شده‌اند.",
      book: { title: "هنر استراحت", author: "کلودیا هموند", task: "شناخت شکل‌های مختلف استراحت و پیدا کردن مکث‌های کوتاه و واقع‌بینانه در روز." },
      practice: "برای یک هفته، روزی یک‌بار سطح انرژی‌ات را از ۱ تا ۵ ثبت کن و بنویس چه چیزی روی آن اثر گذاشته است.",
      movement: "یک وقفه حرکتی کوتاه و ملایم متناسب با توان و شرایطت؛ مثل چند دقیقه راه‌رفتن آرام یا کشش بدون فشار.",
      learning: "یک محتوای کوتاه درباره ساخت عادت‌های کوچک و پایدار انتخاب کن و فقط یک ایده را در هفته امتحان کن."
    },
    self: {
      title: "ژرفا · خودشناسی و کشف",
      reason: "پیشنهادها به شناخت ارزش‌ها، توانایی‌ها، الگوهای فکری و هدف‌های شخصی کمک می‌کنند.",
      book: { title: "زندگی خود را دوباره بیافرینید", author: "جفری یانگ و ژانت کلوسکو", task: "هنگام مطالعه، موقعیت‌هایی را یادداشت کن که در آن‌ها یک الگوی تکراری را در رفتار یا تصمیم‌هایت می‌بینی؛ بدون برچسب‌زدن به خودت." },
      practice: "سه موقعیت از هفته را بنویس: چه اتفاقی افتاد، چه احساسی داشتی و چه چیزی برایت مهم بود؟",
      movement: "یک پیاده‌روی آرام و بدون حواس‌پرتی؛ در پایان فقط سه چیزی را که متوجه‌شان شدی یادداشت کن.",
      learning: "یک محتوای مقدماتی درباره ارزش‌های فردی یا تفکر نقادانه ببین و یک نکته کاربردی از آن استخراج کن."
    },
    rel: {
      title: "مهرانا · روابط و ارتباط انسانی",
      reason: "پیشنهادها بر گوش‌دادن فعال، بیان روشن خواسته‌ها، همدلی و گفت‌وگوی سازنده متمرکزند.",
      book: { title: "ارتباط بدون خشونت", author: "مارشال روزنبرگ", task: "در هر بخش، یک نمونه از تبدیل قضاوت به مشاهده و بیان نیاز را برای موقعیت‌های روزمره یادداشت کن." },
      practice: "در یک گفت‌وگوی کم‌تنش، پیش از پاسخ‌دادن حرف طرف مقابل را با یک جمله کوتاه بازگو کن تا مطمئن شوی درست فهمیده‌ای.",
      movement: "یک تمرین تنفس آرام و کوتاه پیش از گفت‌وگوی مهم؛ اگر ناراحت‌کننده بود متوقفش کن.",
      learning: "یک محتوای آموزشی کوتاه درباره گوش‌دادن فعال یا حل تعارض انتخاب کن و یک مهارت را در گفت‌وگوی بعدی تمرین کن."
    },
    work: {
      title: "فردا · مهارت، توانمندی و آینده",
      reason: "پیشنهادها به یادگیری پیوسته، تمرکز، مدیریت کارها و تبدیل هدف به اقدام کوچک کمک می‌کنند.",
      book: { title: "کار عمیق", author: "کال نیوپورت", task: "ایده‌های کتاب را با برنامه واقعی خودت تطبیق بده و یک بازه کوتاه تمرکز را آزمایش کن." },
      practice: "یک هدف کوچک و قابل مشاهده برای این هفته تعیین کن؛ آن را به نخستین اقدام ۱۵ تا ۲۰ دقیقه‌ای تقسیم کن.",
      movement: "بین دو بازه کاری، از جای خود بلند شو و چند دقیقه حرکت سبک یا قدم‌زدن انجام بده.",
      learning: "یک درس کوتاه مرتبط با مهارت مورد علاقه‌ات انتخاب کن و در پایان، یک خروجی کوچک بساز."
    }
  };

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const fa = value => Number(value || 0).toLocaleString("fa-IR");
  let renderToken = 0;

  async function getRecommendation() {
    const { data: sessionData } = await db.auth.getSession();
    const user = sessionData?.session?.user;
    if (!user) return { key: "calm", source: "default" };
    const { data, error } = await db.from("assessment_results")
      .select("path_key,result_data,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw error;
    const latest = data?.[0];
    const key = ["calm","self","rel","work"].includes(latest?.path_key) ? latest.path_key : "calm";
    return { key, source: latest ? "assessment" : "starter", result: latest?.result_data || null };
  }

  function toolkitMarkup(key, source) {
    const item = library[key] || library.calm;
    const sourceLabel = source === "assessment" ? "بر پایه آخرین ارزیابی ثبت‌شده" : "پیشنهادهای آغازین؛ با تکمیل ارزیابی دقیق‌تر می‌شوند";
    return `
      <section class="hgt-toolkit" id="halura-growth-toolkit">
        <div class="hgt-heading">
          <span class="hd-kicker">جعبه ابزار رشد</span>
          <h3>قدم بعدی تو، با پیشنهادهای کاربردی</h3>
          <p>${esc(sourceLabel)}. این پیشنهادها راهنمای عمومی رشد هستند، نه تشخیص یا توصیه تخصصی.</p>
        </div>
        <div class="hgt-focus">
          <span>محور پیشنهادی فعلی</span><strong>${esc(item.title)}</strong>
          <p>${esc(item.reason)}</p>
        </div>
        <div class="hgt-grid">
          <article class="hgt-card hgt-book">
            <span class="hgt-card-kicker">کتاب پیشنهادی</span>
            <h4>${esc(item.book.title)}</h4>
            <p class="hgt-author">${esc(item.book.author)}</p>
            <p>${esc(item.book.task)}</p>
            <button type="button" class="hgt-action" data-hgt-plan>برای مطالعه‌اش برنامه بچین ←</button>
          </article>
          <article class="hgt-card">
            <span class="hgt-card-kicker">تمرین عملی</span><h4>یک تمرین کوچک</h4><p>${esc(item.practice)}</p>
          </article>
          <article class="hgt-card">
            <span class="hgt-card-kicker">حرکت و بازیابی</span><h4>وقفه‌ای برای خودت</h4><p>${esc(item.movement)}</p>
            <small>فعالیت را متناسب با شرایط و توان خودت انتخاب کن؛ در صورت درد یا ناراحتی متوقفش کن.</small>
          </article>
          <article class="hgt-card">
            <span class="hgt-card-kicker">یادگیری تکمیلی</span><h4>یک محتوای آموزشی</h4><p>${esc(item.learning)}</p>
          </article>
        </div>
        <div class="hgt-plan" id="hgt-plan" hidden>
          <div class="hgt-plan-head"><div><span class="hgt-card-kicker">برنامه مطالعه کتاب</span><h4>${esc(item.book.title)}</h4></div><button type="button" class="hgt-close" data-hgt-close aria-label="بستن">×</button></div>
          <p>برنامه را با زمان واقعی خودت تنظیم کن؛ قرار نیست با سرعت دیگران پیش بروی.</p>
          <div class="hgt-plan-fields">
            <label>روزانه چند دقیقه وقت داری؟<input type="number" min="5" max="180" step="5" value="20" id="hgt-minutes"></label>
            <label>چند روز در هفته؟<select id="hgt-days"><option value="3">۳ روز</option><option value="4">۴ روز</option><option value="5" selected>۵ روز</option><option value="6">۶ روز</option><option value="7">هر روز</option></select></label>
          </div>
          <button type="button" class="hgt-generate" data-hgt-generate>ساخت برنامه مطالعه</button>
          <div class="hgt-plan-output" id="hgt-plan-output" aria-live="polite"></div>
        </div>
        <p class="hgt-note">این نسخه از جعبه ابزار با بانک پیشنهادهای منتخب کار می‌کند. شخصی‌سازی عمیق‌تر بر اساس پاسخ تک‌تک پرسش‌ها و هوش مصنوعی، مرحله بعدی توسعه است.</p>
      </section>`;
  }

  async function render() {
    const token = ++renderToken;
    if (!root.isConnected || !root.querySelector(".hd-welcome") || root.querySelector("#halura-growth-toolkit")) return;
    try {
      const recommendation = await getRecommendation();
      if (token !== renderToken || !root.isConnected || root.querySelector("#halura-growth-toolkit")) return;
      root.insertAdjacentHTML("beforeend", toolkitMarkup(recommendation.key, recommendation.source));
    } catch (error) {
      console.warn("Halura growth toolkit:", error);
      if (token === renderToken && root.isConnected && !root.querySelector("#halura-growth-toolkit")) {
        root.insertAdjacentHTML("beforeend", toolkitMarkup("calm", "starter"));
      }
    }
  }

  const observer = new MutationObserver(() => {
    if (root.querySelector(".hd-welcome") && !root.querySelector("#halura-growth-toolkit")) render();
  });
  observer.observe(root, { childList: true, subtree: true });

  root.addEventListener("click", event => {
    if (event.target.closest("[data-hgt-plan]")) {
      const panel = root.querySelector("#hgt-plan");
      if (panel) { panel.hidden = false; panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    }
    if (event.target.closest("[data-hgt-close]")) {
      const panel = root.querySelector("#hgt-plan");
      if (panel) panel.hidden = true;
    }
    if (event.target.closest("[data-hgt-generate]")) {
      const minutesInput = root.querySelector("#hgt-minutes");
      const daysInput = root.querySelector("#hgt-days");
      const output = root.querySelector("#hgt-plan-output");
      const minutes = Math.max(5, Math.min(180, Number(minutesInput?.value) || 20));
      const days = Math.max(3, Math.min(7, Number(daysInput?.value) || 5));
      const weekly = minutes * days;
      const pages = Math.max(5, Math.round(weekly / 3));
      const sessions = Array.from({length: days}, (_, i) => `<li><b>روز ${fa(i+1)}:</b> ${fa(minutes)} دقیقه مطالعه؛ حدود ${fa(Math.max(2,Math.round(pages/days)))} صفحه، سپس یک نکته مهم را یادداشت کن.</li>`).join("");
      if (output) output.innerHTML = `<div class="hgt-plan-summary">برنامه هفتگی تو: ${fa(weekly)} دقیقه مطالعه، با هدف تقریبی ${fa(pages)} صفحه در هفته.</div><ol>${sessions}</ol><p>پایان هفته، ۱۰ دقیقه برای مرور نکته‌ها و تنظیم برنامه هفته بعد کنار بگذار. تعداد صفحه‌ها تخمینی است؛ اگر متن دشوار بود، کمتر بخوان و با آرامش ادامه بده.</p>`;
    }
  });
})();