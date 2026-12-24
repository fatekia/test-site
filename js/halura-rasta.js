/* Halura Rasta: four independent assessment journeys */
(function(){
  "use strict";
  const sections = {
    balance:{id:"rasta_balance",title:"تعادل روزمره",subtitle:"زمان، مسئولیت‌ها و اولویت‌ها",shortDesc:"میان کارها، مسئولیت‌ها و زمان شخصی‌ات تعادل بیشتری پیدا کن",desc:"در این بخش، به نحوه تقسیم زمان و انرژی میان کارها، مسئولیت‌ها، استراحت و خواسته‌های شخصی‌ات نگاه می‌کنی. با شناخت اولویت‌ها و موقعیت‌هایی که برنامه روزانه‌ات را به‌هم می‌ریزند، می‌توانی راه‌های واقع‌بینانه‌تری برای ایجاد تعادل پیدا کنی.",focus:"شناخت ریتم روزانه و پیدا کردن جا برای اولویت‌های مهم",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="16"/><path d="M24 14v11l8 5"/><path d="M9 10l4 3M39 10l-4 3"/></svg>`},
    habits:{id:"rasta_habits",title:"عادت‌های روزانه",subtitle:"روتین‌ها و انتخاب‌های روزانه",shortDesc:"عادت‌های روزانه‌ات را بشناس و قدم‌های کوچک و ماندگار بساز",desc:"در این بخش، روال‌ها و انتخاب‌های تکرارشونده‌ات را بررسی می‌کنی؛ از عادت‌هایی که به برنامه روزانه‌ات کمک می‌کنند تا رفتارهایی که ممکن است وقت و انرژی‌ات را بگیرند. هدف، ساختن تغییرهای کوچک و قابل‌ادامه است، نه دنبال کردن برنامه‌های سخت و بی‌انعطاف.",focus:"ساختن عادت‌های کوچک، واقع‌بینانه و پایدار",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M37 20a14 14 0 0 0-25-6l-3 4"/><path d="M9 10v8h8"/><path d="M11 28a14 14 0 0 0 25 6l3-4"/><path d="M39 38v-8h-8"/></svg>`},
    energy:{id:"rasta_energy",title:"انرژی و بازیابی",subtitle:"شناخت انرژی و فرصت تجدید قوا",shortDesc:"الگوی انرژی‌ات را بشناس و فرصت بیشتری برای بازیابی پیدا کن",desc:"در این بخش، کیفیت استراحت، نشانه‌های خستگی و زمان‌هایی را که انرژی بیشتری یا کمتری داری مرور می‌کنی. همچنین بررسی می‌کنی چه فعالیت‌ها و شرایطی به بازیابی تو کمک می‌کنند تا بتوانی مکث‌ها و زمان استراحت را متناسب با زندگی روزمره‌ات تنظیم کنی.",focus:"شناخت الگوی انرژی و بهتر کردن فرصت‌های بازیابی",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="23" r="8"/><path d="M24 5v5M24 36v7M6 23h5M37 23h5M11 10l4 4M33 32l4 4M37 10l-4 4M15 32l-4 4"/></svg>`},
    care:{id:"rasta_care",title:"مراقبت از خود",subtitle:"نیازها، مکث و حمایت",shortDesc:"نیازهایت را جدی بگیر و راه‌های مراقبت متناسب با شرایطت را پیدا کن",desc:"در این بخش، به نیازهای شخصی‌ات در روزهای شلوغ و موقعیت‌های پرفشار توجه می‌کنی. بررسی می‌کنی چقدر می‌توانی به‌موقع مکث کنی، محدودیت‌هایت را بشناسی، کمک بخواهی و برای مراقبت از خودت جا باز کنی؛ بدون اینکه از خودت انتظار تغییرهای بزرگ و ناگهانی داشته باشی.",focus:"شناخت نیازها و انتخاب راه‌های امن و شدنی برای مراقبت",icon:`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 39S8 29 8 18a9 9 0 0 1 16-6 9 9 0 0 1 16 6c0 11-16 21-16 21Z"/><path d="M16 24h5l3-6 4 12 3-6h2"/></svg>`}
  };
  const opts=[["تقریباً هرگز",0],["به‌ندرت",1],["گاهی",2],["بیشتر روزها",3]];
  const ease=[["به‌خوبی",0],["معمولاً",1],["گاهی دشوار است",2],["اغلب دشوار است",3]];
  function test(name,desc,questions,tiers){
    return {cat:"psych",name:name,icon:"",engine:"score",betterHigh:false,price:0,duration:"۳ دقیقه",desc:desc,basis:"پرسش‌های تأملی هالورا؛ غیرتشخیصی",questions:questions.map(q=>({q:q[0],o:q[1]||opts})),tiers:tiers};
  }
  const commonTiers=[
    {max:33,title:"پایه‌های این بخش در وضعیت همراه‌تری هستند",text:"پاسخ‌هایت نشان می‌دهد در این موضوع، دشواری کمتری تجربه می‌کنی. می‌توانی عواملی را که به حفظ این وضعیت کمک می‌کنند بشناسی.",tips:["یک رفتار یا عادت مفید را که به تو کمک می‌کند شناسایی و حفظ کن.","برای هفته آینده یک هدف کوچک و واقع‌بینانه انتخاب کن."]},
    {max:66,title:"این بخش گاهی به توجه و بازبینی نیاز دارد",text:"در بعضی موقعیت‌ها این موضوع برایت آسان و در بعضی موقعیت‌ها دشوارتر است. یک تغییر کوچک و قابل انجام می‌تواند نقطه شروع خوبی باشد.",tips:["برای چند روز فقط یک موقعیت مرتبط با این موضوع را یادداشت کن.","یک تغییر کوچک انتخاب کن و در پایان هفته تجربه‌ات را مرور کن."]},
    {max:100,title:"این بخش فعلاً به توجه بیشتری نیاز دارد",text:"پاسخ‌هایت نشان می‌دهد در این موضوع با دشواری‌هایی روبه‌رو هستی. لازم نیست همه چیز را یک‌باره تغییر بدهی؛ از یک قدم کوچک شروع کن.",tips:["یک عامل مشخص را که بیشترین دشواری را ایجاد می‌کند پیدا کن.","از یک فرد قابل اعتماد یا متخصص مناسب، در صورت نیاز، کمک بگیر."]}
  ];
  TESTS.rasta_balance=test("تعادل در زندگی روزمره","مروری بر توازن زمان، مسئولیت‌ها و اولویت‌های روزانه.",[
    ["در روزهای معمولی، چقدر پیش می‌آید مسئولیت‌ها فرصت رسیدگی به کارهای مهم شخصی را از تو بگیرند؟"],
    ["چقدر برای هماهنگ کردن کارها و مسئولیت‌ها با زمان استراحتت دشواری داری؟"],
    ["چقدر احساس می‌کنی برنامه روزانه‌ات با اولویت‌های واقعی تو هماهنگ نیست؟"],
    ["چقدر پیش می‌آید برای انجام همه کارها از زمان شخصی یا فعالیت‌های دلخواهت صرف‌نظر کنی؟"],
    ["چقدر می‌توانی در طول هفته زمانی متناسب برای مسئولیت‌ها، استراحت و علایقت پیدا کنی؟",ease],
    ["چقدر پیش می‌آید تغییرهای پیش‌بینی‌نشده برنامه روزانه‌ات را به‌هم بریزند؟"],
    ["چقدر برای نه گفتن به کارهای کم‌اولویت که وقتت را می‌گیرند دشواری داری؟"],
    ["چقدر فرصت داری در پایان روز برنامه‌ات را مرور کنی و برای فردا اولویت بگذاری؟"]
  ],[
    {max:33,title:"تعادل روزمره‌ات در این مقطع همراهت است",text:"پاسخ‌هایت نشان می‌دهد در بیشتر روزها میان مسئولیت‌ها و زمان شخصی‌ات هماهنگی نسبی وجود دارد. عوامل کمک‌کننده را بشناس و حفظ کن.",tips:["سه اولویت اصلی هفته را مشخص کن و برای هرکدام زمان واقع‌بینانه بگذار.","یک فعالیت کوچک و دلخواه را در برنامه هفتگی نگه دار."]},
    {max:66,title:"چند بخش از برنامه روزانه‌ات به تنظیم نیاز دارد",text:"گاهی میان مسئولیت‌ها، اولویت‌ها و زمان شخصی‌ات ناهماهنگی ایجاد می‌شود. تغییر یک بخش کوچک از برنامه می‌تواند شروع مناسبی باشد.",tips:["برای یک هفته فقط یک اولویت را انتخاب کن و زمان مشخصی به آن بده.","در پایان روز، یک کار کم‌اولویت را که می‌تواند جابه‌جا شود مشخص کن."]},
    {max:100,title:"تعادل روزمره‌ات فعلاً فشار زیادی تحمل می‌کند",text:"هماهنگ کردن مسئولیت‌ها و نیازهای شخصی در این مقطع دشوار شده است. از بازبینی یک تعهد یا اولویت شروع کن.",tips:["فهرست کارها را مرور کن و یک مورد کم‌اولویت را سبک‌تر یا جابه‌جا کن.","اگر ممکن است، درباره تقسیم یک مسئولیت با فردی قابل اعتماد گفت‌وگو کن."]}
  ]);
  TESTS.rasta_habits=test("عادت‌ها و سبک زندگی","شناخت عادت‌های روزانه و میزان هماهنگی آن‌ها با سبک زندگی دلخواهت.",[
    ["چقدر پیش می‌آید برنامه‌ای که برای یک عادت کوچک در نظر گرفته‌ای، در شلوغی روز فراموش شود؟"],
    ["چقدر در حفظ یک روال ساده و تکرارشونده، مثل زمان مشخص برای مطالعه یا مرتب‌کردن وسایل، دشواری داری؟"],
    ["چقدر استفاده از تلفن یا صفحه‌نمایش، زمان برنامه‌ریزی‌شده برای کارهای دیگر را جابه‌جا می‌کند؟"],
    ["وقتی یک عادت تازه را شروع می‌کنی، چقدر پیش می‌آید هدف را بزرگ‌تر از زمان و توان در دسترست انتخاب کنی؟"],
    ["چقدر برای تشخیص عادت‌هایی که به سبک زندگی دلخواهت کمک می‌کنند، نیاز به فکر و بررسی داری؟"],
    ["وقتی یک روز از عادت دلخواهت جا می‌مانی، چقدر برگشتن به آن برایت دشوار می‌شود؟"],
    ["چقدر محیط اطرافت انجام عادت‌هایی را که می‌خواهی آسان یا دشوار می‌کند؟"],
    ["چقدر می‌توانی پیشرفت یک عادت را بدون سخت‌گیری و با معیارهای واقع‌بینانه دنبال کنی؟"]
  ],[
    {max:33,title:"عادت‌های روزانه‌ات پایه‌های مناسبی دارند",text:"در بیشتر مواقع می‌توانی روال‌های ساده را حفظ کنی و درباره انتخاب‌هایت آگاهانه تصمیم بگیری.",tips:["یکی از عادت‌های مفیدت را انتخاب کن و دلیل موفقیتش را یادداشت کن.","اگر عادت تازه‌ای اضافه می‌کنی، آن را کوچک و مشخص نگه دار."]},
    {max:66,title:"چند عادتت با کمی بازبینی بهتر می‌شوند",text:"برخی روال‌ها در روزهای شلوغ به‌هم می‌ریزند. کوچک‌تر کردن هدف و پیوند دادن آن به یک کار ثابت می‌تواند کمک کند.",tips:["یک عادت دو دقیقه‌ای انتخاب کن و آن را به یک زمان ثابت پیوند بده.","برای استفاده از صفحه‌نمایش یک زمان پایان یا وقفه مشخص در نظر بگیر."]},
    {max:100,title:"وقت خوبی برای بازطراحی چند عادت روزانه است",text:"حفظ روال‌های دلخواه در این مقطع دشوار است. به‌جای برنامه سنگین، فقط یک تغییر کوچک را برای چند روز امتحان کن.",tips:["یک عادت را انتخاب کن و نسخه بسیار ساده آن را برای سه روز انجام بده.","مانع اصلی انجام آن را یادداشت کن و فقط همان مانع را کوچک‌تر کن."]}
  ]);
  TESTS.rasta_energy=test("انرژی، استراحت و بازیابی","مروری بر کیفیت استراحت، شناخت انرژی و فرصت بازیابی در روزهای اخیر.",[
    ["در دو هفته گذشته، چند وقت یک‌بار پس از خواب یا استراحت هنوز احساس می‌کردی به بازیابی بیشتری نیاز داری؟"],
    ["چقدر در طول روز متوجه می‌شوی چه زمان‌هایی انرژی‌ات کمتر یا بیشتر است؟",ease],
    ["چقدر پیش می‌آید بدون وقفه به کار یا فعالیت ادامه بدهی، حتی وقتی خسته شده‌ای؟"],
    ["چقدر کیفیت خواب یا زمان استراحتت برای بازیابی انرژی کافی نبوده است؟"],
    ["چقدر برای پیدا کردن روش‌های استراحت متناسب با شرایط خودت نیاز به آزمون و بررسی داری؟"],
    ["چقدر شلوغی ذهنی یا تعدد کارها باعث می‌شود انرژی‌ات زودتر از انتظار کم شود؟"],
    ["چقدر در طول روز فرصت وقفه و استراحت کوتاه پیدا می‌کنی؟",ease],
    ["چقدر تشخیص اینکه کدام فعالیت‌ها انرژی‌ات را می‌گیرند یا به تو انرژی می‌دهند دشوار است؟"]
  ],[
    {max:33,title:"نشانه‌های بازیابی در پاسخ‌هایت امیدوارکننده‌اند",text:"معمولاً می‌توانی نیاز به استراحت را تشخیص بدهی و فرصت‌هایی برای بازیابی پیدا کنی.",tips:["روشی را که به تو کمک می‌کند آرام‌تر شوی شناسایی و حفظ کن.","برای روزهای شلوغ هم یک مکث کوتاه و انعطاف‌پذیر در نظر بگیر."]},
    {max:66,title:"شناخت انرژی و استراحتت می‌تواند دقیق‌تر شود",text:"در برخی روزها فرصت بازیابی کافی یا شناخت نشانه‌های خستگی دشوار می‌شود. ثبت کوتاه تجربه‌ها می‌تواند الگوی شخصی‌ات را روشن‌تر کند.",tips:["برای چند روز، زمان‌هایی را که انرژی‌ات تغییر می‌کند یادداشت کن.","یک استراحت کوتاه و بی‌فشار را در میانه روز امتحان کن."]},
    {max:100,title:"بازیابی و استراحتت به توجه بیشتری نیاز دارد",text:"خستگی یا کمبود فرصت استراحت در روزهای اخیر پررنگ بوده است. اگر خستگی یا اختلال خواب مداوم و آزاردهنده است، بهتر است با متخصص سلامت گفت‌وگو کنی.",tips:["برای چند روز، یک زمان آرام و قابل‌دسترس برای استراحت در نظر بگیر.","اگر خستگی مداوم است یا زندگی روزمره را مختل می‌کند، از متخصص سلامت راهنمایی بگیر."]}
  ]);
  TESTS.rasta_care=test("مراقبت از خود و مدیریت فشار","شناخت نیازهای شخصی و راه‌های مراقبت متناسب هنگام فشارهای روزمره.",[
    ["چقدر پیش می‌آید نیاز به استراحت، خلوت یا کمک را نادیده بگیری تا کارهای دیگر را تمام کنی؟"],
    ["وقتی فشار روزمره زیاد می‌شود، چقدر تشخیص اینکه در آن لحظه به چه چیزی نیاز داری دشوار است؟"],
    ["چقدر برای درخواست کمک یا صحبت با فرد قابل اعتماد درباره یک مسئولیت دشوار مکث می‌کنی؟"],
    ["چقدر می‌توانی بین مسئولیت‌های دیگران و زمان لازم برای رسیدگی به نیازهای خودت مرز بگذاری؟",ease],
    ["وقتی برنامه مطابق انتظار پیش نمی‌رود، چقدر با خودت سخت‌گیر می‌شوی؟"],
    ["چقدر بیان کردن نیازها و محدودیت‌هایت برای دیگران دشوار است؟"],
    ["چقدر هنگام استراحت کردن احساس می‌کنی باید هم‌زمان کار دیگری هم انجام بدهی؟"],
    ["چقدر می‌توانی روشی متناسب با شرایط خودت برای آرام شدن و بازیابی تمرکز پیدا کنی؟",ease]
  ],[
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
    const score=document.getElementById("rasta-overall-score"),caption=document.getElementById("rasta-overall-caption"),fill=document.getElementById("rasta-overall-fill"),note=document.getElementById("rasta-overall-note");
    if(score)score.textContent=avg===null?"—":fa(avg)+" از ۱۰۰";
    if(caption)caption.textContent=done.length?fa(done.length)+" از ۴ بخش ارزیابی شده":"هنوز ارزیابی‌ای تکمیل نکرده‌ای.";
    if(fill)fill.style.width=(avg===null?0:avg)+"%";
    if(note)note.textContent=avg===null?"با تکمیل هر بخش، برآیند ارزیابی‌های رستا در این نوار نمایش داده می‌شود.": "میانگین دشواری گزارش‌شده در "+fa(done.length)+" بخش تکمیل‌شده از ۴ بخش: "+fa(avg)+" از ۱۰۰. این عدد فقط یک نمای کلی توصیفی است.";
    const grid=document.getElementById("rasta-section-grid");if(!grid)return;
    grid.innerHTML=keys.map((key,index)=>{
      const s=sections[key],v=all[key],done=!!(v&&v.completed),doneText=done?"ارزیابی تکمیل شده":"هنوز ارزیابی نشده",level=done?(v.pct<34?"دشواری کمتر":v.pct<67?"نیازمند توجه گاه‌به‌گاه":"دشواری بیشتر"):"پس از ارزیابی نمایش داده می‌شود";
      return '<article class="rasta-section-card rasta-map-card'+(index===0?' rasta-section-card-featured':'')+'" data-section="'+key+'"><div class="rasta-section-card-top"><span class="rasta-section-icon">'+s.icon+'</span><span class="rasta-section-number">بُعد '+fa(index+1)+' از ۴</span></div><h3>'+s.title+'</h3><span class="rasta-section-subtitle">'+s.subtitle+'</span><div class="rasta-map-status"><div><span>وضعیت ارزیابی</span><b>'+doneText+'</b></div><div><span>نتیجه فعلی</span><b>'+level+'</b></div><div><span>گنجینه رشد</span><b>بسته این بخش هنوز فعال نشده</b></div></div>'+(done?'<div class="rasta-map-score">شاخص دشواری گزارش‌شده: '+fa(v.pct)+' از ۱۰۰</div>':'')+'<button type="button" class="rasta-section-enter" onclick="openRastaSection(\''+key+'\')">'+(done?'مرور نتیجه و ادامه مسیر':'شروع ارزیابی این بخش')+' <span>←</span></button></article>';
    }).join("");
  }
  function openHub(){renderHub();go("rasta");syncResultsFromAccount().then(renderHub);}
  function openSection(key){
    const s=sections[key];if(!s)return;activeSection=key;try{sessionStorage.setItem("halura_rasta_active_section",key);}catch(e){}
    const v=readResults()[key],root=document.getElementById("rasta-detail-content");
    root.innerHTML='<article class="rasta-detail-card" data-section="'+key+'"><span class="rasta-hub-kicker">رستا · بخش '+fa(Object.keys(sections).indexOf(key)+1)+' از ۴</span><h2>'+s.title+'</h2><p class="rasta-detail-lead">'+s.desc+'</p><div class="rasta-detail-steps"><div><span>۱</span><b>ارزیابی اولیه</b><small>پرسش‌های اختصاصی همین موضوع</small></div><div><span>۲</span><b>شناخت نتیجه</b><small>برداشت روشن از پاسخ‌ها و نقطه شروع</small></div><div><span>۳</span><b>جعبه ابزار رشد</b><small>تمرین، پیشنهاد و منابع مرتبط</small></div><div><span>۴</span><b>پیگیری پیشرفت</b><small>مرور تجربه و ارزیابی دوباره</small></div></div>'+(v&&v.completed?'<div class="rasta-last-result">ارزیابی این بخش تکمیل شده · شاخص دشواری '+fa(v.pct)+' از ۱۰۰</div>':'')+'<button type="button" class="rasta-detail-start" onclick="continueRastaSection(\''+key+'\')">'+(v&&v.completed?'ادامه مسیر رشد':'شروع ارزیابی اولیه')+' <span>←</span></button>'+(v&&v.completed?'<button type="button" class="rasta-detail-retake" onclick="retakeRastaAssessment(\''+key+'\')">ارزیابی دوباره</button>':'')+'<p class="rasta-detail-note">پاسخ‌ها برای شناخت و انتخاب تمرین طراحی شده‌اند؛ نتیجه تشخیص تخصصی یا قضاوت درباره تو نیست.</p></article>';
    go("rasta-detail");
  }
  function startAssessment(){const s=sections[activeSection];if(s&&TESTS[s.id])window.startTest(s.id);}
  function retakeAssessment(key){const s=sections[key];if(!s||!TESTS[s.id])return;activeSection=key;cur=s.id;answers=[];qi=0;window.startTest(s.id);}
  function restoreSavedResult(key){
    const s=sections[key],v=readResults()[key];
    if(!s||!v||!v.completed)return false;
    activeSection=key;cur=s.id;
    answers=Array.isArray(v.answers)?v.answers.slice():[];
    const card=document.getElementById("r-card");
    if(!card)return false;
    card.innerHTML=resultHtml(TESTS[cur],{pct:Number(v.pct)||0});
    return true;
  }
  function resultHtml(t,r){
    const tier=getTier(t,r.pct),sectionKey=Object.keys(sections).find(k=>sections[k].id===cur),s=sections[sectionKey];
    const status=r.pct<34?"این بخش یکی از نقطه‌قوت‌های فعلی توست":r.pct<67?"در این بخش توانایی‌هایی داری که می‌توانی بیشتر تقویتشان کنی":"این بخش می‌تواند اولویت رشد تو در ادامه مسیر باشد";
    const notes={
      balance:r.pct<34?"پاسخ‌هایت نشان می‌دهد در ایجاد تعادل روزمره، وضعیت نسبتاً خوبی داری. این توانایی را حفظ کن و از آن در روزهای شلوغ هم کمک بگیر":"قرار نیست همه‌چیز را یک‌باره تغییر بدهی؛ گاهی یک انتخاب کوچک می‌تواند شروع یک روز متعادل‌تر باشد",
      habits:r.pct<34?"پاسخ‌هایت نشان می‌دهد عادت‌های روزانه‌ات در حال حاضر از نقاط قوت تو هستند. تداوم همین انتخاب‌های مفید ارزشمند است":"تغییرهای ماندگار، از قدم‌های کوچکی شروع می‌شوند که تکرارشان می‌کنی",
      energy:r.pct<34?"پاسخ‌هایت نشان می‌دهد در شناخت و مدیریت انرژی و بازیابی، نقطه قوت‌هایی داری. مراقب باش برای حفظ آن‌ها به استراحت هم بها بدهی":"به نیازهای خودت فرصت شنیده‌شدن بده؛ استراحت هم بخشی از مسیر رشد است",
      care:r.pct<34?"پاسخ‌هایت نشان می‌دهد توجه به نیازهای خودت و مراقبت روزمره، از توانایی‌های فعلی توست. این توجه را در برنامه‌ات حفظ کن":"مراقبت از خود با توجه به نیازهای کوچک روزمره شروع می‌شود؛ برای خودت هم به‌اندازه دیگران جا باز کن"
    };
    const note=notes[sectionKey]||"هر قدم کوچک و پیوسته می‌تواند راه را برای تغییرهای ماندگار هموار کند";
    const recommendation=r.pct<34
      ? 'نتیجه این ارزیابی نشان می‌دهد این بخش در حال حاضر از نقطه‌قوت‌های توست. پیشنهاد می‌کنیم فعلاً ارزیابی بخش‌های دیگر رستا را هم انجام بدهی و بعد درباره انتخاب بسته تصمیم بگیری.'
      : r.pct<67
        ? 'بر اساس پاسخ‌هایت، پرداختن بیشتر به این بخش می‌تواند برایت مفید باشد. بسته رشد «'+s.title+'» یکی از مسیرهای پیشنهادی هالوراست؛ می‌توانی جزئیات گنجینه آن را ببینی و در صورت تمایل تهیه‌اش کنی.'
        : 'بر اساس پاسخ‌هایت، این بخش می‌تواند اولویت رشد تو باشد. پیشنهاد هالورا شروع از بسته رشد «'+s.title+'» است تا با تمرین‌ها و برنامه اختصاصی، این مسیر را قدم‌به‌قدم پیش ببری.';
    return '<div class="rasta-result-top"><button type="button" class="rasta-result-back" onclick="returnToRastaDetail()">→ بازگشت به بخش رستا</button></div><section class="rasta-spectrum" aria-label="طیف پاسخ‌ها"><div class="rasta-spectrum-head"><b>جایگاه پاسخ‌هایت در طیف</b></div><div class="rasta-spectrum-track"><div class="rasta-spectrum-marker" style="left:'+r.pct+'%"></div></div><div class="rasta-spectrum-labels"><span>دشواری کمتر</span><span>گاهی نیاز به توجه</span><span>دشواری بیشتر</span></div></section><section class="rasta-overview"><span class="rasta-eyebrow">نتیجه ارزیابی · '+s.title+'</span><h3>'+status+'</h3><p class="rasta-overview-note">'+note+'</p></section><section class="rasta-recommendation"><span class="rasta-eyebrow">ادامه مسیر پیشنهادی هالورا</span><h4>پیشنهاد ما برای قدم بعدی</h4><p>'+recommendation+'</p></section><section class="rasta-treasure"><h4>گنجینه رشد هالورا</h4><p class="rasta-treasure-intro">محتوای اختصاصی این بخش پس از تهیه بسته آن در دسترس قرار می‌گیرد.</p><div class="rasta-treasure-grid rasta-treasure-locked"><article><b>تمرین‌های اختصاصی</b></article><article><b>دفترچه مشاهده</b></article><article><b>منابع یادگیری</b></article><article><b>برنامه رشد شخصی</b></article><article class="rasta-treasure-ai"><b>دستیار هوشمند رشد</b></article></div><div class="rasta-treasure-price"><div><b>بسته رشد · '+s.title+'</b><strong>۵۰۰٬۰۰۰ تومان</strong></div><button class="rasta-buy-soon" type="button" disabled>به‌زودی</button></div><div class="rasta-coming-soon">بسته این بخش و پرداخت آنلاین هنوز فعال نشده‌اند. ارزیابی و مشاهده نتیجه رایگان است و می‌توانی بدون خرید، ارزیابی بخش‌های دیگر را هم انجام بدهی.</div></section><div class="rasta-next-tests"><button class="btn btn-primary" type="button" onclick="openRastaHub()">بازگشت به نقشه رشد من <span>←</span></button></div>'
  }
  const oldShow=window.showResult;
  window.showResult=function(){
    oldShow.apply(this,arguments);
    if(cur&&cur.indexOf("rasta_")===0){
      const t=TESTS[cur],r=calc(),card=document.getElementById("r-card");
      if(card)card.innerHTML=resultHtml(t,r);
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