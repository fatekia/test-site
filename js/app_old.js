/* کد قدیمی SPA (مرجع برای انتقال به صفحات جدید) */

/* ═══════════ دسته‌بندی‌ها ═══════════ */
/* CATS -> data.js */;

/* محورهای تست تیپ شخصیتی */
const AXES = {
  EI:{p0:'I', p1:'E', n0:'درون‌گرا',   n1:'برون‌گرا'},
  SN:{p0:'S', p1:'N', n0:'جزئی‌نگر',   n1:'کل‌نگر'},
  TF:{p0:'T', p1:'F', n0:'منطق‌محور',  n1:'احساس‌محور'},
  JP:{p0:'J', p1:'P', n0:'منظم',       n1:'منعطاف'}
};

/* ═══════════ تست‌ها ═══════════ */
/* TESTS -> data.js */;
/* ═══════════ ابزارها ═══════════ */
const $ = id => document.getElementById(id);
const fa = n => Number(n).toLocaleString("fa-IR");
const PRICE = p => fa(p) + " تومان";
const paidKey = id => "ty_paid_" + id;
let cur = null, qi = 0, answers = [];

/* ═══════════ ناوبری ═══════════ */
function go(screen){
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $("screen-" + screen).classList.add("active");
  window.scrollTo({top:0, behavior:"smooth"});
  if(screen === "home") renderHome();
}
function scrollToCats(e){ e.preventDefault(); $("cats").scrollIntoView({behavior:"smooth"}); }

/* ═══════════ کارت‌ها ═══════════ */
function testCard(id){
  const t = TESTS[id], cat = CATS.find(c => c.id === t.cat);
  const isPaid = localStorage.getItem(paidKey(id));
  return `<div class="card" onclick="startTest('${id}')">
    <div class="icon">${t.icon}</div>
    <h3>${t.name}</h3>
    <p>${t.desc}</p>
    <div class="meta">
      <span class="badge">${cat.icon} ${cat.name.split(" ")[0]} · ${fa(t.questions.length)} سؤال</span>
      <span>${isPaid ? "✅ خریداری‌شده" : "🔓 " + PRICE(t.price)}</span>
    </div>
  </div>`;
}
function renderHome(){
  const cg = $("cat-grid"); cg.innerHTML = "";
  CATS.forEach(c => {
    const ids = Object.keys(TESTS).filter(id => TESTS[id].cat === c.id);
    const el = document.createElement("div");
    el.className = "card cat-card"; el.onclick = () => openCat(c.id);
    el.innerHTML = `
      <div class="icon">${c.icon}</div>
      <h3>${c.name}</h3>
      <p>${c.desc}</p>
      <div class="cnt">${ids.length ? fa(ids.length) + " تست آماده" : "🚧 به‌زودی"}</div>`;
    cg.appendChild(el);
  });
  const tg = $("test-grid"); tg.innerHTML = "";
  Object.keys(TESTS).forEach(id => tg.insertAdjacentHTML("beforeend", testCard(id)));
}
function openCat(cid){
  const c = CATS.find(x => x.id === cid);
  const ids = Object.keys(TESTS).filter(id => TESTS[id].cat === cid);
  $("c-title").textContent = c.icon + " " + c.name;
  $("c-desc").textContent = c.desc;
  const g = $("c-grid"); g.innerHTML = "";
  ids.forEach(id => g.insertAdjacentHTML("beforeend", testCard(id)));
  $("c-empty").style.display = ids.length ? "none" : "block";
  g.style.display = ids.length ? "grid" : "none";
  go("category");
}

/* ═══════════ اجرای تست ═══════════ */
function startTest(id){
  cur = id; qi = 0;
  answers = new Array(TESTS[id].questions.length).fill(null);
  $("t-name").textContent = TESTS[cur].icon + " " + TESTS[cur].name;
  renderQ();
  go("test");
}
function renderQ(){
  const t = TESTS[cur], q = t.questions[qi];
  $("t-count").textContent = `سؤال ${fa(qi+1)} از ${fa(t.questions.length)}`;
  $("t-bar").style.width = ((qi) / t.questions.length * 100) + "%";
  $("q-text").textContent = q.q;
  const box = $("q-opts"); box.innerHTML = "";
  const keys = ["الف","ب","ج","د"];
  q.o.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "opt" + (answers[qi] === i ? " sel" : "");
    b.innerHTML = `<span class="k">${keys[i]}</span><span>${opt[0]}</span>`;
    b.onclick = () => { answers[qi] = i; renderQ(); };
    box.appendChild(b);
  });
  $("btn-prev").style.visibility = qi === 0 ? "hidden" : "visible";
  $("btn-next").textContent = qi === t.questions.length - 1 ? "دیدن نتیجه 🎉" : "بعدی";
}
function prevQ(){ if(qi > 0){ qi--; renderQ(); } }
function nextQ(){
  if(answers[qi] === null){ alert("لطفاً یکی از گزینه‌ها را انتخاب کنید"); return; }
  if(qi < TESTS[cur].questions.length - 1){ qi++; renderQ(); }
  else finish();
}

/* ═══════════ امتیازدهی ═══════════ */
function getTier(t, pct){ return t.tiers.find(x => pct <= x.max) || t.tiers[t.tiers.length - 1]; }
function calc(){
  const t = TESTS[cur];
  if(t.engine === "dims"){
    const sc = {EI:0, SN:0, TF:0, JP:0}, n = {EI:0, SN:0, TF:0, JP:0};
    t.questions.forEach((q, i) => {
      if(answers[i] === null) return;
      sc[q.d] += q.o[answers[i]][1]; n[q.d]++;
    });
    const pct = {}, letters = {};
    for(const k in AXES){
      pct[k] = n[k] ? Math.round(sc[k] / n[k] * 100) : 0;
      letters[k] = pct[k] >= 50 ? AXES[k].p1 : AXES[k].p0;
    }
    const code = letters.EI + letters.SN + letters.TF + letters.JP;
    return {engine:"dims", pct, letters, code};
  }
  if(t.engine === "type"){
    const cnt = {};
    t.questions.forEach((q, i) => {
      const k = q.o[answers[i]][1];
      cnt[k] = (cnt[k] || 0) + 1;
    });
    let best = null;
    for(const k in cnt) if(best === null || cnt[k] > cnt[best]) best = k;
    return {engine:"type", type:best, pct:Math.round((cnt[best] || 0) / t.questions.length * 100)};
  }
  if(t.engine === "quiz"){
    let c = 0;
    t.questions.forEach((q, i) => { if(q.o[answers[i]][1] === 1) c++; });
    return {engine:"quiz", correct:c, pct:Math.round(c / t.questions.length * 100)};
  }
  let sum = 0, max = 0;
  t.questions.forEach((q, i) => {
    sum += q.o[answers[i]][1];
    max += Math.max(...q.o.map(x => x[1]));
  });
  return {engine:"score", pct:Math.round(sum / max * 100)};
}
function previewOf(t, r){
  if(r.engine === "dims"){ const ty = t.types[r.code]; return [ty.name, ty.text]; }
  if(r.engine === "type"){ const ty = t.types[r.type]; return [ty.name, ty.text]; }
  const tier = getTier(t, r.pct); return [tier.title, tier.text];
}
function finish(){
  const t = TESTS[cur];
  if(localStorage.getItem(paidKey(cur))){ showResult(); go("result"); return; }
  const [title, text] = previewOf(t, calc());
  $("lk-title").textContent = title;
  $("lk-text").textContent = text;
  $("lk-test-name").textContent = t.name;
  $("lk-price").textContent = PRICE(t.price);
  $("gw-item").textContent = "گزارش " + t.name;
  $("gw-amount").innerHTML = fa(t.price) + ' <small style="font-size:.9rem">تومان</small>';
  $("gw-ref").textContent = "REF-" + Date.now().toString().slice(-8);
  go("locked");
}

/* ═══════════ پرداخت نمایشی ═══════════ */
function doPay(){
  $("gw-form").style.display = "none";
  $("gw-loading").style.display = "block";
  setTimeout(() => {
    $("gw-loading").style.display = "none";
    $("gw-ok").style.display = "block";
    setTimeout(() => {
      localStorage.setItem(paidKey(cur), "1");
      $("gw-form").style.display = "block";
      $("gw-ok").style.display = "none";
      showResult(); go("result");
    }, 1400);
  }, 1600);
}

/* ═══════════ نمایش نتیجه ═══════════ */
function ringHTML(num, lbl, color, isCode){
  return `<div class="ring" style="background:${color}">
    <div class="num${isCode ? " code" : ""}">${num}</div><div class="lbl">${lbl}</div></div>`;
}
function showResult(){
  const t = TESTS[cur], r = calc();
  let html = "";

  if(r.engine === "dims"){
    const ty = t.types[r.code];
    let bars = "";
    for(const k in AXES){
      const a = AXES[k], p = r.pct[k];
      bars += `<div class="bar-wrap">
        <div class="bar-title"><span>${a.n1} ${fa(p)}٪</span><span>${a.n0}</span></div>
        <div class="bar"><div style="width:${p}%; background:${ty.color}"></div></div>
      </div>`;
    }
    html = `
      <div class="score-ring">
        ${ringHTML(r.code, "تیپ شما", ty.color, true)}
        <div><h3>${ty.name}</h3><p>نتیجه ۱۲ پرسش شما در چهار محور شخصیتی</p></div>
      </div>
      ${bars}
      <h4>تحلیل تیپ شما</h4>
      <p>${ty.text}</p>
      <h4>شغل‌های همسو با این تیپ</h4>
      <div class="chips">${(ty.jobs || []).map(j => `<span class="chip">${j}</span>`).join("")}</div>
      <h4>نکته مهم</h4>
      <p style="font-size:.85rem; color:var(--muted)">تیپ شخصیتی یک جهت‌گیری طبیعی است، نه برچسب؛ همه افراد می‌توانند در موقعیت‌های مختلف از محورهای مقابل استفاده کنند.</p>`;
  }
  else if(r.engine === "type"){
    const ty = t.types[r.type];
    const items = (ty.jobs || ty.tips || []).map(x =>
      `<li><span>${ty.jobs ? "📌" : "✅"}</span><span>${x}</span></li>`).join("");
    html = `
      <div class="score-ring">
        ${ringHTML(fa(r.pct) + "٪", "همخوانی", ty.color)}
        <div><h3>${ty.name}</h3><p>بر اساس ${fa(t.questions.length)} پرسش شما</p></div>
      </div>
      <div class="bar"><div style="width:${r.pct}%; background:${ty.color}"></div></div>
      <div class="bar-labels"><span>کمتر</span><span>بیشتر</span></div>
      <h4>تحلیل نتیجه</h4>
      <p>${ty.text}</p>
      <h4>${ty.jobs ? "شغل‌های پیشنهادی" : "راه‌های تقویت یادگیری"}</h4>
      <ul class="tips">${items}</ul>`;
  }
  else if(r.engine === "quiz"){
    const tier = getTier(t, r.pct);
    const list = t.questions.map((q, i) => {
      const ok = q.o[answers[i]][1] === 1;
      const right = q.o.find(x => x[1] === 1)[0];
      return `<li><span class="${ok ? "ok" : "no"}">${ok ? "✅" : "❌"}</span>
        <span><b>${q.q}</b>${ok ? "" : `<br><span style="color:var(--muted)">پاسخ درست: ${right}</span>`}</span></li>`;
    }).join("");
    html = `
      <div class="score-ring">
        ${ringHTML(fa(r.pct) + "٪", "پاسخ درست", "#5b5bd6")}
        <div><h3>${tier.title}</h3><p>${fa(r.correct)} پاسخ درست از ${fa(t.questions.length)} سؤال</p></div>
      </div>
      <div class="bar"><div style="width:${r.pct}%; background:#5b5bd6"></div></div>
      <div class="bar-labels"><span>۰٪</span><span>۱۰۰٪</span></div>
      <h4>تحلیل نتیجه</h4>
      <p>${tier.text}</p>
      <h4>پیشنهادها</h4>
      <ul class="tips">${tier.tips.map(x => `<li><span>✅</span><span>${x}</span></li>`).join("")}</ul>
      <h4>پاسخ‌ها</h4>
      <ul class="qlist">${list}</ul>`;
  }
  else {
    const tier = getTier(t, r.pct);
    const goodness = t.betterHigh ? r.pct : 100 - r.pct;
    const color = goodness >= 66 ? "#28a745" : goodness >= 34 ? "#f59e0b" : "#e5484d";
    html = `
      <div class="score-ring">
        ${ringHTML(fa(r.pct) + "٪", t.betterHigh ? "امتیاز شما" : "شاخص", color)}
        <div><h3>${tier.title}</h3><p>نتیجه آزمون ${t.name}</p></div>
      </div>
      <div class="bar"><div style="width:${r.pct}%; background:${color}"></div></div>
      <div class="bar-labels"><span>${t.betterHigh ? "کمتر" : "بهتر"}</span><span>${t.betterHigh ? "بهتر" : "بیشتر"}</span></div>
      <h4>تحلیل نتیجه</h4>
      <p>${tier.text}</p>
      <h4>پیشنهادهای عملی</h4>
      <ul class="tips">${tier.tips.map(x => `<li><span>✅</span><span>${x}</span></li>`).join("")}</ul>
      <h4>توجه مهم</h4>
      <p style="font-size:.85rem; color:var(--muted)">این آزمون جنبه خودارزیابی دارد و جایگزین تشخیص یا درمان توسط روان‌پزشک یا روان‌شناس متخصص نیست.</p>`;
  }
  $("r-card").innerHTML = html;
}
function retake(){ startTest(cur); }

/* ═══════════ شروع ═══════════ */
renderHome();
