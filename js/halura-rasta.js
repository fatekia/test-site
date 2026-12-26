/* Halura Rasta: four independent assessment journeys */
(function(){
  "use strict";
  const sections = {
    balance:{id:"rasta_balance",title:"تعادل روزمره",subtitle:"زمان، مسئولیت‌ها و اولویت‌ها",shortDesc:"میان کارها، مسئولیت‌ها و زمان شخصی‌ات تعادل بیشتری پیدا کن",desc:"زمان، مسئولیت‌ها و اولویت‌هایت را مرور می‌کنی تا تعادل مناسب‌تری در زندگی روزمره پیدا کنی.",focus:"شناخت ریتم روزانه و پیدا کردن جا برای اولویت‌های مهم",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="16"/><path d="M24 14v11l8 5"/><path d="M9 10l4 3M39 10l-4 3"/></svg>`},
    habits:{id:"rasta_habits",title:"عادت‌های روزانه",subtitle:"روتین‌ها و انتخاب‌های روزانه",shortDesc:"عادت‌های روزانه‌ات را بشناس و قدم‌های کوچک و ماندگار بساز",desc:"عادت‌های روزانه‌ات را می‌سنجی و راه‌های ساختن روال‌های ساده و ماندگار را پیدا می‌کنی.",focus:"ساختن عادت‌های کوچک، واقع‌بینانه و پایدار",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M37 20a14 14 0 0 0-25-6l-3 4"/><path d="M9 10v8h8"/><path d="M11 28a14 14 0 0 0 25 6l3-4"/><path d="M39 38v-8h-8"/></svg>`},
    energy:{id:"rasta_energy",title:"انرژی و بازیابی",subtitle:"شناخت انرژی و فرصت تجدید قوا",shortDesc:"الگوی انرژی‌ات را بشناس و فرصت بیشتری برای بازیابی پیدا کن",desc:"الگوی انرژی و استراحتت را می‌شناسی و راه‌های بهتر بازیابی را بررسی می‌کنی.",focus:"شناخت الگوی انرژی و بهتر کردن فرصت‌های بازیابی",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="23" r="8"/><path d="M24 5v5M24 36v7M6 23h5M37 23h5M11 10l4 4M33 32l4 4M37 10l-4 4M15 32l-4 4"/></svg>`},
    care:{id:"rasta_care",title:"مراقبت از خود",subtitle:"نیازها، مکث و حمایت",shortDesc:"نیازهایت را جدی بگیر و راه‌های مراقبت متناسب با شرایطت را پیدا کن",desc:"به نیازها و مرزهای شخصی‌ات توجه می‌کنی و راه‌های مراقبت از خود را می‌سنجی.",focus:"شناخت نیازها و انتخاب راه‌های امن و شدنی برای مراقبت",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 39S8 29 8 18a9 9 0 0 1 16-6 9 9 0 0 1 16 6c0 11-16 21-16 21Z"/><path d="M16 24h5l3-6 4 12 3-6h2"/></svg>`}
  };
  const opts=[["تقریباً هیچ‌وقت",0],["به‌ندرت",1],["گاهی",2],["بیشتر مواقع",3]];

  function test(name,desc,questions,tiers){
    return {cat:"psych",name:name,icon:"",engine:"score",betterHigh:false,price:0,duration:"۳ دقیقه",desc:desc,basis:"پرسش‌های تأملی هالورا؛ غیرتشخیصی",questions:questions.map(q=>({q:q[0],o:q[1]||opts})),tiers:tiers};
  }
  const commonTiers=[
    {max:33,title:"پایه‌های این بخش در وضعیت همراه‌تری هستند",text:"پاسخ‌هایت نشان می‌دهد در این موضوع، دشواری کمتری تجربه می‌کنی. می‌توانی عواملی را که به حفظ این وضعیت کمک می‌کنند بشناسی.",tips:["یک رفتار یا عادت مفید را که به تو کمک می‌کند شناسایی و حفظ کن.","برای هفته آینده یک هدف کوچک و واقع‌بینانه انتخاب کن."]},
    {max:66,title:"این بخش گاهی به توجه و بازبینی نیاز دارد",text:"در بعضی موقعیت‌ها این موضوع برایت آسان و در بعضی موقعیت‌ها دشوارتر است. یک تغییر کوچک و قابل انجام می‌تواند نقطه شروع خوبی باشد.",tips:["برای چند روز فقط یک موقعیت مرتبط با این موضوع را یادداشت کن.","یک تغییر کوچک انتخاب کن و در پایان هفته تجربه‌ات را مرور کن."]},
    {max:100,title:"این بخش فعلاً به توجه بیشتری نیاز دارد",text:"پاسخ‌هایت نشان می‌دهد در این موضوع با دشواری‌هایی روبه‌رو هستی. لازم نیست همه چیز را یک‌باره تغییر بدهی؛ از یک قدم کوچک شروع کن.",tips:["یک عامل مشخص را که بیشترین دشواری را ایجاد می‌کند پیدا کن.","از یک فرد قابل اعتماد یا متخصص مناسب، در صورت نیاز، کمک بگیر."]}
  ];
  TESTS.rasta_balance=test("تعادل در زندگی روزمره","مروری بر توازن زمان، مسئولیت‌ها و اولویت‌های روزانه.",[["چقدر پیش می‌آید مسئولیت‌ها فرصت رسیدگی به کارهای مهم شخصی‌ات را بگیرند؟"],["چقدر هماهنگ کردن کارها با زمان استراحتت برایت دشوار می‌شود؟"],["چقدر برنامه روزانه‌ات با اولویت‌هایی که برایت مهم‌اند هماهنگ نیست؟"],["چقدر تغییرهای پیش‌بینی‌نشده برنامه‌ات را به‌هم می‌ریزند؟"],["چقدر نه گفتن به کارهای کم‌اهمیتی که وقتت را می‌گیرند برایت دشوار است؟"]],[
    {max:33,title:"تعادل روزمره‌ات در این مقطع همراهت است",text:"پاسخ‌هایت نشان می‌دهد در بیشتر روزها میان مسئولیت‌ها و زمان شخصی‌ات هماهنگی نسبی وجود دارد. عوامل کمک‌کننده را بشناس و حفظ کن.",tips:["سه اولویت اصلی هفته را مشخص کن و برای هرکدام زمان واقع‌بینانه بگذار.","یک فعالیت کوچک و دلخواه را در برنامه هفتگی نگه دار."]},
    {max:66,title:"چند بخش از برنامه روزانه‌ات به تنظیم نیاز دارد",text:"گاهی میان مسئولیت‌ها، اولویت‌ها و زمان شخصی‌ات ناهماهنگی ایجاد می‌شود. تغییر یک بخش کوچک از برنامه می‌تواند شروع مناسبی باشد.",tips:["برای یک هفته فقط یک اولویت را انتخاب کن و زمان مشخصی به آن بده.","در پایان روز، یک کار کم‌اولویت را که می‌تواند جابه‌جا شود مشخص کن."]},
    {max:100,title:"تعادل روزمره‌ات فعلاً فشار زیادی تحمل می‌کند",text:"هماهنگ کردن مسئولیت‌ها و نیازهای شخصی در این مقطع دشوار شده است. از بازبینی یک تعهد یا اولویت شروع کن.",tips:["فهرست کارها را مرور کن و یک مورد کم‌اولویت را سبک‌تر یا جابه‌جا کن.","اگر ممکن است، درباره تقسیم یک مسئولیت با فردی قابل اعتماد گفت‌وگو کن."]}
  ]);
  TESTS.rasta_habits=test("عادت‌ها و سبک زندگی","شناخت عادت‌های روزانه و میزان هماهنگی آن‌ها با سبک زندگی دلخواهت.",[["چقدر پیش می‌آید عادت کوچکی را که برای خودت در نظر گرفته‌ای، در شلوغی روز فراموش کنی؟"],["چقدر حفظ یک روال ساده و تکرارشونده، مثل مطالعه یا مرتب کردن وسایل، برایت دشوار است؟"],["چقدر استفاده از تلفن یا صفحه‌نمایش، زمان کارهای برنامه‌ریزی‌شده‌ات را می‌گیرد؟"],["اگر چند روز از یک عادت فاصله بگیری، چقدر شروع دوباره آن برایت دشوار می‌شود؟"],["چقدر پیگیری پیشرفت یک عادت با معیارهای واقع‌بینانه برایت دشوار است؟"]],[
    {max:33,title:"عادت‌های روزانه‌ات پایه‌های مناسبی دارند",text:"در بیشتر مواقع می‌توانی روال‌های ساده را حفظ کنی و درباره انتخاب‌هایت آگاهانه تصمیم بگیری.",tips:["یکی از عادت‌های مفیدت را انتخاب کن و دلیل موفقیتش را یادداشت کن.","اگر عادت تازه‌ای اضافه می‌کنی، آن را کوچک و مشخص نگه دار."]},
    {max:66,title:"چند عادتت با کمی بازبینی بهتر می‌شوند",text:"برخی روال‌ها در روزهای شلوغ به‌هم می‌ریزند. کوچک‌تر کردن هدف و پیوند دادن آن به یک کار ثابت می‌تواند کمک کند.",tips:["یک عادت دو دقیقه‌ای انتخاب کن و آن را به یک زمان ثابت پیوند بده.","برای استفاده از صفحه‌نمایش یک زمان پایان یا وقفه مشخص در نظر بگیر."]},
    {max:100,title:"وقت خوبی برای بازطراحی چند عادت روزانه است",text:"حفظ روال‌های دلخواه در این مقطع دشوار است. به‌جای برنامه سنگین، فقط یک تغییر کوچک را برای چند روز امتحان کن.",tips:["یک عادت را انتخاب کن و نسخه بسیار ساده آن را برای سه روز انجام بده.","مانع اصلی انجام آن را یادداشت کن و فقط همان مانع را کوچک‌تر کن."]}
  ]);
  TESTS.rasta_energy=test("انرژی، استراحت و بازیابی","مروری بر کیفیت استراحت، شناخت انرژی و فرصت بازیابی در روزهای اخیر.",[["در دو هفته گذشته، چقدر پس از خواب یا استراحت همچنان احساس می‌کردی به استراحت بیشتری نیاز داری؟"],["چقدر تشخیص زمان‌هایی که انرژی‌ات کمتر یا بیشتر است برایت دشوار می‌شود؟"],["چقدر پیش می‌آید با وجود خستگی، بدون وقفه به فعالیت ادامه بدهی؟"],["چقدر خواب یا زمان استراحتت برای بازیابی انرژی کافی نبوده است؟"],["چقدر در طول روز پیدا کردن فرصتی برای یک استراحت کوتاه برایت دشوار است؟"]],[
    {max:33,title:"نشانه‌های بازیابی در پاسخ‌هایت امیدوارکننده‌اند",text:"معمولاً می‌توانی نیاز به استراحت را تشخیص بدهی و فرصت‌هایی برای بازیابی پیدا کنی.",tips:["روشی را که به تو کمک می‌کند آرام‌تر شوی شناسایی و حفظ کن.","برای روزهای شلوغ هم یک مکث کوتاه و انعطاف‌پذیر در نظر بگیر."]},
    {max:66,title:"شناخت انرژی و استراحتت می‌تواند دقیق‌تر شود",text:"در برخی روزها فرصت بازیابی کافی یا شناخت نشانه‌های خستگی دشوار می‌شود. ثبت کوتاه تجربه‌ها می‌تواند الگوی شخصی‌ات را روشن‌تر کند.",tips:["برای چند روز، زمان‌هایی را که انرژی‌ات تغییر می‌کند یادداشت کن.","یک استراحت کوتاه و بی‌فشار را در میانه روز امتحان کن."]},
    {max:100,title:"بازیابی و استراحتت به توجه بیشتری نیاز دارد",text:"خستگی یا کمبود فرصت استراحت در روزهای اخیر پررنگ بوده است. اگر خستگی یا اختلال خواب مداوم و آزاردهنده است، بهتر است با متخصص سلامت گفت‌وگو کنی.",tips:["برای چند روز، یک زمان آرام و قابل‌دسترس برای استراحت در نظر بگیر.","اگر خستگی مداوم است یا زندگی روزمره را مختل می‌کند، از متخصص سلامت راهنمایی بگیر."]}
  ]);
  TESTS.rasta_care=test("مراقبت از خود و مدیریت فشار","شناخت نیازهای شخصی و راه‌های مراقبت متناسب هنگام فشارهای روزمره.",[["چقدر پیش می‌آید نیاز به استراحت یا کمک را نادیده بگیری تا کارهای دیگر را تمام کنی؟"],["وقتی تحت فشار هستی، چقدر تشخیص اینکه به چه چیزی نیاز داری برایت دشوار می‌شود؟"],["چقدر درخواست کمک از فردی قابل اعتماد برایت دشوار است؟"],["چقدر بیان نیازها و محدودیت‌هایت برای دیگران دشوار است؟"],["وقتی کاری مطابق انتظارت پیش نمی‌رود، چقدر با خودت سخت‌گیر می‌شوی؟"]],[
    {max:33,title:"برای نیازهای خودت جا باز می‌کنی",text:"معمولاً می‌توانی نیازهایت را ببینی و هنگام فشار، راهی برای مراقبت از خود پیدا کنی.",tips:["یک روش مراقبت ساده و در دسترس را برای روزهای شلوغ حفظ کن.","با خودت همان‌قدر منصف باش که با یک دوست رفتار می‌کنی."]},
    {max:66,title:"مراقبت از خودت گاهی زیر فشار می‌رود",text:"در بعضی موقعیت‌ها رسیدگی به نیازهای خودت به تعویق می‌افتد. توجه به نشانه‌های خستگی و درخواست حمایت می‌تواند نقطه شروع باشد.",tips:["وقتی فشار بالا می‌رود، از خودت بپرس اکنون به چه چیز کوچکی نیاز دارم؟","یک مسئولیت قابل تقسیم را با فردی قابل اعتماد مطرح کن."]},
    {max:100,title:"نیازهای خودت در شلوغی‌ها جا می‌مانند",text:"مراقبت از خود و مرزبندی در این مقطع دشوار شده است. قدم‌های کوچک و حمایت گرفتن می‌تواند کمک‌کننده باشد.",tips:["یک نیاز ساده را نام ببر و برای آن زمان یا حمایت مشخصی در نظر بگیر.","اگر فشارها سنگین یا مداوم‌اند، با فرد قابل اعتماد یا متخصص مناسب صحبت کن."]}
  ]);
  let activeSection="balance";
  function readResults(){try{return JSON.parse(localStorage.getItem("halura_rasta_section_results")||"{}")||{};}catch(e){return {};}}
  function persistResults(all){try{localStorage.setItem("halura_rasta_section_results",JSON.stringify(all));}catch(e){}}
  async function syncResultsFromAccount(){
    const db=window.haluraSupabase;if(!db)return;
    try{
      const {data:{session}}=await db.auth.getSession();if(!session?.user)return;
      const {data,error}=await db.from("user_activity_progress").select("activity_key,progress_data,status,updated_at").eq("user_id",session.user.id).like("activity_key","rasta:%");
      if(error){console.warn("Halura Rasta progress load:",error.message);return;}
      const all=readResults();
      (data||[]).forEach(row=>{
        const key=row.activity_key.slice(6),p=row.progress_data||{};
        if(sections[key]&&row.status==="completed"&&(!all[key]||!all[key].completed||new Date(row.updated_at||0)>new Date(all[key].updatedAt||0))){
          all[key]={pct:Math.max(0,Math.min(100,Number(p.pct)||0)),answers:Array.isArray(p.answers)?p.answers:[],completed:true,updatedAt:row.updated_at||new Date().toISOString()};
        }
      });
      persistResults(all);
    }catch(e){console.warn("Halura Rasta account sync:",e.message);}
  }
  function saveResult(key,pct){
    const all=readResults(),now=new Date().toISOString();
    all[key]={pct:Math.max(0,Math.min(100,Number(pct)||0)),answers:Array.isArray(answers)?answers.slice():[],completed:true,updatedAt:now};
    persistResults(all);
    const db=window.haluraSupabase;
    if(db)db.auth.getSession().then(async ({data})=>{
      const user=data?.session?.user;if(!user)return;
      const payload={user_id:user.id,path_key:"calm",domain_key:key,activity_key:"rasta:"+key,activity_type:"assessment",status:"completed",progress_data:{pct:all[key].pct,answers:all[key].answers},completed_at:now,updated_at:now};
      const {error}=await db.from("user_activity_progress").upsert(payload,{onConflict:"user_id,activity_key"});
      if(error)console.warn("Halura Rasta progress save:",error.message);
      await db.from("path_progress").upsert({user_id:user.id,path_key:"calm",status:"in_progress",current_stage:"rasta:"+key,last_activity_at:now,updated_at:now},{onConflict:"user_id,path_key"});
      if(typeof window.updateJourneyXp==="function") await window.updateJourneyXp();
    }).catch(e=>console.warn("Halura Rasta save:",e.message));
  }
  function continueSection(key){
    const s=sections[key],v=readResults()[key];if(!s||!v?.completed)return startAssessment();
    activeSection=key;cur=s.id;
    answers=Array.isArray(v.answers)?v.answers.slice():[];
    if(answers.length===TESTS[cur].questions.length&&answers.every(x=>x!==null&&x!==undefined)){
      window.showResult();
    }else{
      const card=document.getElementById("r-card");
      if(card)card.innerHTML=resultHtml(TESTS[cur],{pct:v.pct});
    }
    go("result");
  }
  function renderHub(){
    const all=readResults(),keys=Object.keys(sections),done=keys.filter(k=>all[k]&&all[k].completed);
    const avg=done.length?Math.round(done.reduce((sum,k)=>sum+all[k].pct,0)/done.length):null;
    const score=document.getElementById("rasta-overall-score"),caption=document.getElementById("rasta-overall-caption"),fill=document.getElementById("rasta-overall-fill");
    if(score)score.textContent=avg===null?"—":fa(avg)+" از ۱۰۰";
    if(caption)caption.textContent=done.length?fa(done.length)+" از ۴ بخش ارزیابی شده":"هنوز ارزیابی‌ای تکمیل نکرده‌ای.";
    if(fill)fill.style.width=(avg===null?0:avg)+"%";
    const grid=document.getElementById("rasta-section-grid");if(!grid)return;
    grid.innerHTML=keys.map((key,index)=>{
      const s=sections[key],v=all[key],done=!!(v&&v.completed),doneText=done?"ارزیابی تکمیل شده":"هنوز ارزیابی نشده",level=done?(v.pct<34?"دشواری کمتر":v.pct<67?"نیازمند توجه گاه‌به‌گاه":"دشواری بیشتر"):"پس از ارزیابی نمایش داده می‌شود";
      return '<article class="rasta-section-card rasta-map-card'+(index===0?' rasta-section-card-featured':'')+'" data-section="'+key+'"><div class="rasta-section-card-top"><span class="rasta-section-icon">'+s.icon+'</span></div><h3>'+s.title+'</h3><span class="rasta-section-subtitle">'+s.subtitle+'</span><button type="button" class="rasta-section-enter" onclick="openRastaSection(\''+key+'\')">'+(done?'مشاهده نتیجه':'شروع ارزیابی این بخش')+' <span>←</span></button></article>';
    }).join("");
  }
  function openHub(){document.body.setAttribute("data-halura-path","calm");renderHub();go("rasta");syncResultsFromAccount().then(renderHub);}
  function openSection(key){
    const s=sections[key];if(!s)return;
    activeSection=key;document.body.setAttribute("data-halura-path","calm");
    try{sessionStorage.setItem("halura_rasta_active_section",key);}catch(e){}
    continueSection(key);
  }
  function startAssessment(){const s=sections[activeSection];if(s&&TESTS[s.id])window.startTest(s.id);}
  function retakeAssessment(key){const s=sections[key];if(!s||!TESTS[s.id])return;activeSection=key;document.body.setAttribute("data-halura-path","calm");cur=s.id;answers=[];qi=0;window.startTest(s.id);}
  function restoreSavedResult(key){
    const s=sections[key],v=readResults()[key];
    if(!s||!v||!v.completed)return false;
    activeSection=key;cur=s.id;
    answers=Array.isArray(v.answers)?v.answers.slice():[];
    const card=document.getElementById("r-card");
    if(!card)return false;
    card.classList.add("rasta-result-card");card.innerHTML=resultHtml(TESTS[cur],{pct:Number(v.pct)||0});
    return true;
  }
  window.haluraResultMarkup = function(config){
    const esc=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    const pct=Math.max(0,Math.min(100,Math.round(Number(config.pct)||0)));
    const pathName=config.pathName||"رستا", pathKey=config.pathKey||"calm";
    const packageName=config.packageName||("بسته رشد "+pathName);
    const packageSlug=config.packageSlug||(pathKey==="calm"?"rasta-growth-plan":({self:"deepa-growth-plan",rel:"mehrana-growth-plan",work:"farda-growth-plan"}[pathKey]||"halura-growth-toolkit"));
    const treasureName="گنجینه رشد "+pathName;
    const tier=pct<=33?"strong":pct<=66?"middle":"support";
    const status=config.status||(tier==="strong"?"این بخش از نقطه‌قوت‌های فعلی توست":tier==="middle"?"این بخش گاهی به توجه و بازبینی نیاز دارد":"این بخش فعلاً به توجه بیشتری نیاز دارد");
    const interpretation=config.interpretation|| (tier==="strong"?"پاسخ‌هایت نشان می‌دهد در این زمینه وضعیت همراهی داری. نقاط قوتت را بشناس و روندهای مفیدت را ادامه بده.":tier==="middle"?"تجربه‌ات در این زمینه بسته به موقعیت متفاوت است؛ یک تغییر کوچک و واقع‌بینانه می‌تواند کمک‌کننده باشد.":"پاسخ‌هایت نشان می‌دهد توجه بیشتر به این زمینه می‌تواند به رشد و تعادل تو کمک کند.");
    let userName="دوست عزیز";
    const hello=document.querySelector("#authArea .hello");
    if(hello){const candidate=(hello.textContent||"").trim();if(candidate&&!candidate.includes("@")&&candidate!=="حساب کاربری")userName=candidate.split(/\s+/)[0];}
    let aggregateNote="", aggregateTarget=null;
    try{
      const rasta=JSON.parse(localStorage.getItem("halura_rasta_section_results")||"{}");
      const pathways=JSON.parse(localStorage.getItem("halura_pathway_results_v1")||"{}");
      const all=[];
      Object.entries(rasta).forEach(([key,v])=>{if(v&&v.completed&&Number.isFinite(Number(v.pct)))all.push({path:"calm",pct:Number(v.pct),key});});
      Object.entries(pathways).forEach(([key,v])=>{const path=key.split("_")[0];if(["self","rel","work"].includes(path)&&v&&v.completed&&Number.isFinite(Number(v.pct)))all.push({path,pct:Number(v.pct),key});});
      if(all.length>=2){
        const names={calm:"رستا",self:"ژرفا",rel:"مهرانا",work:"فردا"};
        const means=Object.keys(names).map(path=>({path,avg:all.filter(x=>x.path===path).reduce((s,x)=>s+x.pct,0)/(all.filter(x=>x.path===path).length||1),count:all.filter(x=>x.path===path).length})).filter(x=>x.count);
        const priority=means.sort((a,b)=>b.avg-a.avg)[0];
        const overall=all.reduce((s,x)=>s+x.pct,0)/all.length;
        if(overall>=34&&priority){aggregateTarget={path:priority.path,name:names[priority.path],avg:Math.round(priority.avg)};aggregateNote="با کنار هم گذاشتن "+fa(all.length)+" ارزیابی تکمیل‌شده، "+names[priority.path]+" در حال حاضر بیشترین زمینه را برای توجه و تمرین نشان می‌دهد.";}else{aggregateNote="جمع‌بندی ارزیابی‌ها نشان می‌دهد چند نقطه قوت داری؛ همین روندها را حفظ کن و ارزیابی‌های دیگر را هم در زمان مناسب کامل کن.";}
      }
    }catch(_){}
    const showPackageRecommendation=tier!=="strong";
    const targetPathKey=aggregateTarget?.path||pathKey;
    const targetPathName=aggregateTarget?.name||pathName;
    const targetPackageName="گنجینه رشد "+targetPathName;
    const targetPackageSlug=targetPathKey==="calm"?"rasta-growth-plan":({self:"deepa-growth-plan",rel:"mehrana-growth-plan",work:"farda-growth-plan"}[targetPathKey]||packageSlug);
    const recommendationLabel=tier==="support"?"پیشنهاد هالورا برای ادامه مسیر تو":"یک پیشنهاد اختیاری برای ادامه مسیرت";
    const recommendationMessage=aggregateTarget
      ?"با توجه به جمع‌بندی ارزیابی‌هایت، پیشنهاد هالورا این است که مسیر "+targetPathName+" را با گنجینه مرتبط آن ادامه بدهی؛ تمرین‌ها و منابع این مسیر می‌توانند به رشد گام‌به‌گام تو کمک کنند."
      :tier==="support"
        ?"با توجه به نتیجه ارزیابی‌ات در زمینه «"+(config.sectionTitle||pathName)+"»، پیشنهاد هالورا تهیه "+treasureName+" است تا با تمرین‌ها و منابع مرتبط، این زمینه را گام‌به‌گام تقویت کنی."
        :"در این زمینه بعضی موقعیت‌ها برایت آسان‌تر و بعضی دشوارترند. اگر دوست داری با تمرین‌ها و منابع مرتبط منظم‌تر پیش بروی، "+treasureName+" می‌تواند همراهت باشد.";
    const aggregateHtml=aggregateNote?'<p class="rasta-aggregate-note">'+esc(aggregateNote)+'</p>':"";
    return '<div class="rasta-result-top"><button type="button" class="rasta-result-back" onclick="'+esc(config.backAction||"openRastaHub()")+'">→ '+esc(config.backLabel||"بازگشت به نقشه رشد")+'</button></div>'+
      '<section class="rasta-spectrum" aria-label="شاخص توصیفی دشواری پاسخ‌ها"><div class="rasta-spectrum-head"><b>جایگاه پاسخ‌هایت در طیف</b><strong>'+fa(pct)+' از ۱۰۰</strong></div>'+
      '<div class="rasta-spectrum-track"><div class="rasta-spectrum-marker" style="left:'+pct+'%"></div></div>'+
      '<div class="rasta-spectrum-labels"><span>۰ · دشواری کمتر</span><span>۵۰ · میانه طیف</span><span>۱۰۰ · دشواری بیشتر</span></div></section>'+
      '<section class="rasta-result-summary"><span class="rasta-eyebrow">نتیجه ارزیابی · '+esc(config.sectionTitle||"")+'</span><h3>'+esc(status)+'</h3><p>'+esc(interpretation)+'</p>'+aggregateHtml+'</section>'+
      (showPackageRecommendation?'<section class="rasta-recommendation"><span class="rasta-eyebrow">'+esc(recommendationLabel)+'</span><h4>'+esc(userName)+' عزیز، پیشنهاد هالورا برای تو</h4><p>'+esc(recommendationMessage)+'</p></section>'+
      '<section class="rasta-treasure halura-treasure"><span class="rasta-treasure-kicker">امکانات بسته</span><h4>با تهیه این بسته به چه چیزهایی دسترسی پیدا می‌کنی؟</h4>'+
      '<div class="rasta-treasure-grid"><article><b>تمرین‌های کاربردی</b><p>قدم‌های کوچک و مرتبط با نتیجه ارزیابی‌ات</p></article><article><b>یادداشت و ثبت پیشرفت</b><p>ثبت تجربه‌ها و دنبال‌کردن تغییراتت</p></article><article><b>منابع منتخب</b><p>مطالب و کتاب‌های مرتبط با موضوع این مسیر</p></article><article><b>برنامه رشد شخصی</b><p>پیشنهاد مسیر و ترتیب انجام تمرین‌ها</p></article><article class="rasta-treasure-ai"><b>همراه هوشمند رشد</b><p>این قابلیت پس از فعال‌شدن سرویس در دسترس قرار می‌گیرد.</p></article></div>'+
      '<div class="rasta-treasure-price"><div><b>'+esc(aggregateTarget?targetPackageName:packageName)+'</b><small>اشتراک یک‌ماهه · جزئیات قیمت در مرحله خرید</small></div><button type="button" class="rasta-test-buy" data-halura-package-button="'+esc(targetPackageSlug)+'" onclick="window.haluraStartTestPurchase(&quot;'+esc(targetPackageSlug)+'&quot;,&quot;'+esc(targetPathKey)+'&quot;)">مشاهده گنجینه و ادامه</button></div>'+
      '<p class="rasta-test-note">ارزیابی‌ها رایگان‌اند؛ اشتراک فقط برای دسترسی به محتوای گنجینه است.</p></section>':'<section class="rasta-recommendation rasta-strength-note"><span class="rasta-eyebrow">نقطه قوت تو</span><h4>'+esc(userName)+' عزیز، آفرین!</h4><p>نتیجه این ارزیابی نشان می‌دهد در این زمینه وضعیت خوبی داری. همین روند مثبت را حفظ کن؛ در این مرحله نیازی به پیشنهاد خرید نیست.</p></section>')+
      '<div class="rasta-result-actions"><button type="button" class="rasta-result-retake" onclick="retake()">ارزیابی دوباره</button></div>';
  };
  function resultHtml(t,r){
    const tier=getTier(t,r.pct),sectionKey=Object.keys(sections).find(k=>sections[k].id===cur),s=sections[sectionKey];
    const status=tier.title;
    return window.haluraResultMarkup({pct:r.pct,sectionTitle:s?s.title:t.name,status,interpretation:tier.text,tips:tier.tips,pathName:"رستا",pathKey:"calm",packageName:"گنجینه رشد رستا",packageSlug:"rasta-growth-plan",backLabel:"بازگشت به نقشه رستا",backAction:"openRastaHub()"});
  }
  const oldShow=window.showResult;
  window.showResult=function(){
    oldShow.apply(this,arguments);
    if(cur&&cur.indexOf("rasta_")===0){
      const t=TESTS[cur],r=calc(),card=document.getElementById("r-card");
      if(card){card.classList.add("rasta-result-card");card.innerHTML=resultHtml(t,r);}
    }
  };
  const oldFinish=window.finish;
  window.finish=function(){
    if(cur&&cur.indexOf("rasta_")===0){
      const key=Object.keys(sections).find(k=>sections[k].id===cur),r=calc();
      if(key)saveResult(key,r.pct);
    }
    oldFinish.apply(this,arguments);
  };
  const oldStartPath=window.startPathAssessment;
  window.startPathAssessment=function(key){if(key==="calm"){openHub();return;}if(oldStartPath)oldStartPath(key);};
  window.openPathTests=function(){if(activePath==="calm")openHub();else window.startPathAssessment(activePath);};
  window.openRastaHub=openHub;
  window.continueRastaSection=continueSection;
  window.retakeRastaAssessment=retakeAssessment;
  window.restoreRastaSavedResult=restoreSavedResult;
  window.renderRastaHub=renderHub;
  window.openRastaSection=openSection;
  window.startRastaSectionAssessment=startAssessment;
  window.returnFromResult=function(){if(cur&&cur.indexOf("rasta_")===0)openHub();else go("home");};
  window.returnToRastaDetail=function(){if(activeSection)openSection(activeSection);else openHub();};
  const oldSelect=window.selectPathTab;
  window.selectPathTab=function(key){oldSelect(key);const c=document.getElementById("path-cta");if(c)c.innerHTML=(key==="calm"?"ورود به مسیر رستا":"ورود به مسیر "+({self:"ژرفا",rel:"مهرانا",work:"فردا"}[key]))+' <span>←</span>';};
  renderHub();
  if(location.hash === "#view-rasta") openHub();
})();