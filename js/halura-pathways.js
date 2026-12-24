/* Halura Pathways: three complete four-domain journeys matching the Rasta structure. */
(function(){
  "use strict";
  const PATH_META = {
    self:{name:"ژرفا",subtitle:"خودشناسی و کشف",description:"چهار بُعد برای شناخت ارزش‌ها، توانایی‌ها، الگوهای ذهنی و جهت شخصی.",kicker:"مسیر رشد · ژرفا",title:"لایه‌های عمیق‌تر خودت را کشف کن",lead:"ژرفا کمک می‌کند خودت را از زاویه‌های مختلف بشناسی؛ نه برای برچسب زدن، بلکه برای انتخاب‌های آگاهانه‌تر.",icon:"✧",tagline:"آرام‌تر به درونت نگاه کن و خودت را دقیق‌تر بشناس."},
    rel:{name:"مهرانا",subtitle:"روابط و ارتباط انسانی",description:"چهار بُعد برای پرورش گفت‌وگو، همدلی، مرزهای سالم و مدیریت اختلاف.",kicker:"مسیر رشد · مهرانا",title:"رابطه‌ها را آگاهانه‌تر و انسانی‌تر بساز",lead:"مهرانا به کیفیت ارتباط‌ها نگاه می‌کند؛ از شنیدن و فهم متقابل تا احترام، مرزبندی و ترمیم رابطه.",icon:"♡",tagline:"با گفت‌وگو، درک متقابل و احترام، پیوندهای سالم‌تری بساز."},
    work:{name:"فردا",subtitle:"مهارت، توانمندی و آینده",description:"چهار بُعد برای کشف علاقه‌ها، یادگیری، اقدام هدفمند و آمادگی برای آینده.",kicker:"مسیر رشد · فردا",title:"توانمندی‌هایت را به قدم‌های آینده تبدیل کن",lead:"فردا کمک می‌کند علاقه و توانایی را به یادگیری، مهارت و اقدام‌های کوچک و قابل پیگیری پیوند بدهی.",icon:"⌁",tagline:"توانایی‌هایت را پرورش بده و قدم بعدی آینده‌ات را بساز."}
  };
  const DATA = {
    self:[
      {key:"values",title:"ارزش‌ها و هویت",subtitle:"چیزهایی که برایت مهم‌اند",desc:"ارزش‌ها، باورها و ویژگی‌هایی را مرور می‌کنی که در انتخاب‌ها و رفتارهای روزمره‌ات نقش دارند.",focus:"شناخت ارزش‌های شخصی و هماهنگی انتخاب‌ها با آن‌ها",questions:[
        "چقدر برایت دشوار است تشخیص بدهی در یک تصمیم، کدام ارزش شخصی برایت مهم‌تر است؟",
        "چقدر پیش می‌آید برای راضی نگه داشتن دیگران، چیزی را انتخاب کنی که با باورهایت هماهنگ نیست؟",
        "چقدر داشتن توصیفی روشن و واقع‌بینانه از ویژگی‌های مهم خودت برایت دشوار است؟",
        "چقدر تشخیص تفاوت میان خواسته خودت و انتظاری که دیگران از تو دارند دشوار است؟",
        "چقدر فکر کردن درباره چیزهایی که برایت مهم‌اند، بدون مقایسه خودت با دیگران برایت دشوار است؟",
        "چقدر پیش می‌آید در موقعیت‌های مختلف، تصویر متفاوت یا متناقضی از خودت داشته باشی؟",
        "چقدر برای نام بردن از سه ارزش مهم زندگی‌ات به زمان و فکر بیشتری نیاز داری؟",
        "چقدر تصمیم‌های روزمره‌ات با چیزهایی که واقعاً برایت مهم‌اند فاصله پیدا می‌کنند؟"
      ],insights:[
        ["ارزش‌هایت راهنمای نسبتاً روشنی هستند","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی چیزهای مهم برای خودت را تشخیص بدهی و آن‌ها را در انتخاب‌هایت در نظر بگیری.","سه ارزشی را که بیشتر در تصمیم‌هایت دیده می‌شوند بنویس و یک نمونه واقعی برای هرکدام پیدا کن."],
        ["شناخت ارزش‌هایت می‌تواند روشن‌تر شود","در بعضی موقعیت‌ها خواسته‌ها، انتظار دیگران و اولویت‌های خودت با هم آمیخته می‌شوند. کمی مکث و نوشتن می‌تواند به تفکیک آن‌ها کمک کند.","یک تصمیم کوچک پیش رو را بنویس و مشخص کن کدام بخش آن خواسته خودت و کدام بخش انتظار دیگران است."],
        ["وقت بیشتری برای شناخت اولویت‌های خودت لازم داری","پاسخ‌هایت نشان می‌دهد تشخیص ارزش‌ها و هماهنگ کردن انتخاب‌ها با آن‌ها گاهی دشوار است. لازم نیست فوراً پاسخ قطعی پیدا کنی؛ مشاهده تجربه‌ها نقطه شروع خوبی است.","در پایان چند روز، موقعیتی را یادداشت کن که در آن احساس رضایت یا نارضایتی داشتی و ببین چه ارزشی در آن پررنگ بوده است."]
      ]},
      {key:"strengths",title:"توانایی‌ها و علاقه‌ها",subtitle:"آنچه در تو ظرفیت رشد دارد",desc:"علاقه‌ها، توانایی‌های تجربه‌شده و زمینه‌هایی را بررسی می‌کنی که دوست داری در آن‌ها رشد کنی.",focus:"تشخیص علاقه پایدار، توانایی و زمینه‌های قابل پرورش",questions:[
        "چقدر تشخیص علاقه‌های واقعی خودت از چیزهایی که صرفاً محبوب یا پرطرفدارند دشوار است؟",
        "چقدر نام بردن از توانایی‌هایی که در کارها و تجربه‌های روزمره نشان می‌دهی برایت دشوار است؟",
        "چقدر پیش می‌آید به دلیل ترس از خوب نبودن، تجربه یک فعالیت تازه را کنار بگذاری؟",
        "چقدر برای پیدا کردن فرصت امتحان کردن علاقه‌هایت با محدودیت روبه‌رو می‌شوی؟",
        "چقدر بازخورد دیگران باعث می‌شود برداشتت از توانایی‌های خودت به‌سرعت تغییر کند؟",
        "چقدر تشخیص تفاوت میان چیزی که در آن مهارت داری و چیزی که از انجامش لذت می‌بری برایت دشوار است؟",
        "چقدر دشوار است یک علاقه را برای مدتی مشخص دنبال کنی تا بهتر بشناسی‌اش؟",
        "چقدر برای انتخاب یک زمینه رشد، میان گزینه‌های متعدد سردرگم می‌شوی؟"
      ],insights:[
        ["علاقه‌ها و توانایی‌هایت نشانه‌های قابل اتکایی دارند","پاسخ‌هایت نشان می‌دهد می‌توانی بخشی از ظرفیت‌ها و علاقه‌هایت را تشخیص بدهی. تجربه کردن و بازبینی آن‌ها به شناخت دقیق‌تر کمک می‌کند.","یک توانایی و یک علاقه را انتخاب کن و برای هرکدام یک تجربه کوچک در هفته آینده در نظر بگیر."],
        ["برای روشن‌تر شدن علاقه‌ها و توانایی‌ها جا وجود دارد","ممکن است علاقه، مهارت و نظر دیگران گاهی با هم اشتباه گرفته شوند. تجربه‌های کوچک می‌توانند تصویر واقعی‌تری بسازند.","سه فعالیت را بنویس: از چه کاری لذت می‌بری، در چه کاری تجربه داری و دوست داری چه چیزی را یاد بگیری."],
        ["کشف ظرفیت‌هایت به فرصت تجربه بیشتری نیاز دارد","پاسخ‌هایت نشان می‌دهد انتخاب زمینه رشد یا اعتماد به تجربه کردن گزینه‌های تازه گاهی دشوار است. لازم نیست از ابتدا بهترین گزینه را پیدا کنی.","یک فعالیت کم‌هزینه و کوتاه را فقط برای تجربه کردن امتحان کن و بعد از آن بنویس چه چیزی درباره خودت فهمیدی."]
      ]},
      {key:"thinking",title:"الگوهای فکر و تصمیم",subtitle:"شیوه تحلیل و انتخاب",desc:"نحوه بررسی اطلاعات، دیدن گزینه‌ها و تصمیم‌گیری در موقعیت‌های روزمره را می‌سنجی.",focus:"افزایش وضوح فکر، بررسی گزینه‌ها و تصمیم‌گیری سنجیده",questions:[
        "چقدر پیش می‌آید پیش از بررسی اطلاعات کافی، درباره یک موضوع به نتیجه قطعی برسی؟",
        "چقدر هنگام روبه‌رو شدن با مسئله‌ای تازه، پیدا کردن چند راه‌حل متفاوت برایت دشوار است؟",
        "چقدر نظر اولیه‌ات را حتی پس از دیدن شواهد تازه تغییر دادن دشوار می‌دانی؟",
        "چقدر سنجیدن پیامدهای کوتاه‌مدت و بلندمدت گزینه‌ها هنگام تصمیم‌گیری برایت دشوار است؟",
        "چقدر نگرانی از اشتباه باعث می‌شود تصمیم‌های ساده را بیش از اندازه عقب بیندازی؟",
        "چقدر جدا کردن واقعیت‌های قابل مشاهده از برداشت‌ها و حدس‌های خودت برایت دشوار است؟",
        "چقدر در زمان شلوغی ذهن، اولویت‌بندی مسئله‌ها برایت دشوار می‌شود؟",
        "چقدر پیش می‌آید پس از یک تصمیم، بدون بررسی نتیجه آن، مدام درباره انتخابت تردید کنی؟"
      ],insights:[
        ["در تصمیم‌گیری از چند زاویه نگاه می‌کنی","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی اطلاعات و گزینه‌ها را بررسی کنی. حفظ همین عادت به تصمیم‌های سنجیده‌تر کمک می‌کند.","برای یک تصمیم پیش رو، دو گزینه و پیامد احتمالی هرکدام را کوتاه بنویس."],
        ["فرایند تصمیم‌گیری‌ات گاهی به مکث بیشتری نیاز دارد","در بعضی موقعیت‌ها عجله، تردید یا شلوغی ذهن می‌تواند بررسی گزینه‌ها را دشوار کند. یک روش ساده و ثابت می‌تواند کمک‌کننده باشد.","پیش از تصمیم بعدی، واقعیت‌ها، حدس‌ها و اطلاعاتی را که هنوز نمی‌دانی در سه ستون جدا کن."],
        ["روشن کردن مسیر فکر می‌تواند اولویت رشد تو باشد","پاسخ‌هایت نشان می‌دهد بررسی اطلاعات، دیدن گزینه‌ها یا رسیدن به تصمیم در برخی موقعیت‌ها دشوار می‌شود. تمرین مرحله‌ای بهتر از تلاش برای تصمیم بی‌نقص است.","یک مسئله کوچک را انتخاب کن؛ آن را تعریف کن، سه گزینه بنویس و فقط یک قدم بعدی را مشخص کن."]
      ]},
      {key:"awareness",title:"خودآگاهی هیجانی و انعطاف",subtitle:"شناخت احساس و سازگاری با تغییر",desc:"توانایی تشخیص احساس‌ها، فهم نیازهای پشت آن‌ها و سازگار شدن با تغییرهای روزمره را بررسی می‌کنی.",focus:"نام‌گذاری احساس‌ها، شناخت واکنش‌ها و انعطاف در موقعیت‌های تازه",questions:[
        "چقدر تشخیص نام احساسی که در یک موقعیت تجربه می‌کنی برایت دشوار است؟",
        "چقدر پیش می‌آید پیش از فهمیدن دلیل ناراحتی یا هیجانت واکنش نشان بدهی؟",
        "چقدر تشخیص نیاز یا خواسته‌ای که پشت یک احساس قرار دارد برایت دشوار است؟",
        "چقدر تغییر ناگهانی برنامه‌ها باعث می‌شود ادامه کار برایت دشوار شود؟",
        "چقدر پذیرفتن اینکه ممکن است درباره موضوعی اشتباه کرده باشی برایت سخت است؟",
        "چقدر بازگشت به کارهای معمول پس از یک تجربه ناخوشایند برایت دشوار است؟",
        "چقدر در بیان احساس خود با واژه‌های روشن و بدون سرزنش دیگران دشواری داری؟",
        "چقدر پذیرفتن و بررسی هم‌زمان چند احساس متفاوت در یک موقعیت برایت دشوار است؟"
      ],insights:[
        ["نشانه‌های درونی‌ات را نسبتاً خوب می‌شناسی","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی احساس‌ها و واکنش‌هایت را مشاهده کنی و با تغییرها کنار بیایی.","در پایان روز یک احساس پررنگ را نام ببر و بنویس چه نیاز یا موقعیتی با آن همراه بوده است."],
        ["خودآگاهی هیجانی‌ات با تمرین بیشتر روشن می‌شود","گاهی تشخیص احساس، نیاز پشت آن یا سازگاری با تغییر به زمان بیشتری نیاز دارد. مشاهده بدون قضاوت می‌تواند شروع مناسبی باشد.","وقتی احساس پررنگی داری، پیش از واکنش سه چیز را یادداشت کن: چه اتفاقی افتاد، چه احساسی دارم، به چه چیزی نیاز دارم؟"],
        ["شناخت احساس و واکنش‌ها می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد فهمیدن یا بیان کردن تجربه درونی در برخی موقعیت‌ها دشوار می‌شود. این مهارت‌ها قابل تمرین‌اند و لازم نیست همیشه پاسخ فوری داشته باشی.","یک موقعیت ساده را مرور کن و احساس، نیاز و واکنش دلخواهت را جداگانه بنویس؛ اگر فشار عاطفی مداوم است از فرد قابل اعتماد کمک بگیر."]
      ]}
    ],
    rel:[
      {key:"listening",title:"گفت‌وگو و شنیدن",subtitle:"بیان روشن و شنیدن فعال",desc:"کیفیت گفت‌وگو، شنیدن بدون پیش‌داوری و بیان روشن خواسته‌ها را بررسی می‌کنی.",focus:"تقویت شنیدن فعال، پرسیدن سؤال روشن و بیان محترمانه",questions:[
        "چقدر هنگام گفت‌وگو پیش می‌آید به‌جای شنیدن کامل، پاسخ خودت را در ذهن آماده کنی؟",
        "چقدر بیان خواسته یا نظر متفاوتت با لحنی روشن و محترمانه برایت دشوار است؟",
        "چقدر پیش می‌آید منظور طرف مقابل را بدون پرسیدن سؤال روشن، حدس بزنی؟",
        "چقدر بازگو کردن حرف طرف مقابل با زبان خودت هنگام اختلاف نظر برایت دشوار است؟",
        "چقدر در گفتن اینکه موضوعی را متوجه نشده‌ای یا نیاز به توضیح بیشتری داری مکث می‌کنی؟",
        "چقدر پیش می‌آید لحن یا شیوه بیان، اصل پیام تو را برای دیگران مبهم کند؟",
        "چقدر برقرار کردن تعادل میان بیان نظر خودت و فرصت دادن به طرف مقابل در گفت‌وگو برایت دشوار است؟",
        "چقدر هنگام گفت‌وگوی دشوار، حفظ آرامش و تمرکز بر موضوع برایت سخت می‌شود؟"
      ],insights:[
        ["گفت‌وگوهایت پایه‌های خوبی دارند","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی گوش بدهی و دیدگاه خودت را منتقل کنی. توجه به تفاوت سبک‌های ارتباطی این توانایی را تقویت می‌کند.","در یک گفت‌وگو، پیش از پاسخ دادن یک سؤال روشن‌کننده بپرس و خلاصه‌ای از حرف طرف مقابل بگو."],
        ["در بعضی گفت‌وگوها به مکث و شفافیت بیشتری نیاز داری","گاهی سرعت پاسخ، حدس زدن منظور یا دشواری بیان خواسته‌ها باعث سوءتفاهم می‌شود. چند عادت کوچک می‌تواند کیفیت ارتباط را بهتر کند.","از جمله‌ای مانند «اگر درست فهمیده باشم، منظورت این است که…» برای روشن کردن پیام استفاده کن."],
        ["مهارت گفت‌وگوی روشن می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد شنیدن، بیان خواسته یا حفظ تمرکز در گفت‌وگوهای دشوار گاهی چالش‌برانگیز است. می‌توانی از موقعیت‌های ساده و امن تمرین را شروع کنی.","در یک گفت‌وگوی کم‌تنش، فقط روی یک مهارت تمرکز کن: گوش دادن کامل، سؤال روشن یا بیان یک خواسته مشخص."]
      ]},
      {key:"empathy",title:"همدلی و فهم متقابل",subtitle:"دیدن تجربه از زاویه دیگران",desc:"توانایی درک دیدگاه، احساس و شرایط دیگران را بدون کنار گذاشتن تجربه خودت می‌سنجی.",focus:"درک دیدگاه دیگران همراه با حفظ تفاوت‌ها و نیازهای شخصی",questions:[
        "چقدر درک اینکه یک موقعیت برای فردی دیگر چه معنایی دارد برایت دشوار است؟",
        "چقدر پیش می‌آید احساس طرف مقابل را کوچک بشماری چون خودت تجربه متفاوتی داشته‌ای؟",
        "چقدر پرسیدن نوع حمایت مورد نیاز طرف مقابل، پیش از نصیحت یا ارائه راه‌حل، برایت دشوار است؟",
        "چقدر تفاوت در سلیقه، باور یا سبک زندگی دیگران باعث قضاوت سریع تو می‌شود؟",
        "چقدر جدا نگه داشتن درک احساس دیگری از موافقت با نظر یا رفتار او برایت دشوار است؟",
        "چقدر تشخیص نشانه‌های نیاز طرف مقابل به زمان، فضا یا توضیح بیشتر برایت دشوار است؟",
        "چقدر برایت دشوار است درباره برداشت خودت از احساس دیگران سؤال کنی و احتمال اشتباه را بپذیری؟",
        "چقدر پیش می‌آید برای همدلی با دیگران، نیازها و احساس‌های خودت را نادیده بگیری؟"
      ],insights:[
        ["در فهم متقابل تعادل مناسبی داری","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی تجربه دیگران را در نظر بگیری و در عین حال تفاوت دیدگاه‌ها را بپذیری.","در گفت‌وگوی بعدی از طرف مقابل بپرس اکنون بیشتر به شنیده شدن نیاز دارد یا کمک برای پیدا کردن راه‌حل."],
        ["همدلی‌ات در برخی موقعیت‌ها به توجه بیشتری نیاز دارد","گاهی تفاوت تجربه‌ها یا عجله برای راه‌حل دادن، فهم متقابل را دشوار می‌کند. پرسیدن و کنجکاوی محترمانه می‌تواند کمک کند.","وقتی با تجربه متفاوتی روبه‌رو می‌شوی، پیش از نتیجه‌گیری یک سؤال باز و بدون قضاوت بپرس."],
        ["فهم دیدگاه‌های متفاوت می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد دیدن شرایط از زاویه دیگران یا حفظ تعادل میان همدلی و نیازهای خودت گاهی دشوار می‌شود.","در یک موقعیت ساده، سه احتمال متفاوت برای نگاه طرف مقابل در نظر بگیر؛ آن‌ها را فرضیه بدان، نه واقعیت قطعی."]
      ]},
      {key:"boundaries",title:"مرزها و احترام متقابل",subtitle:"نیازها، حریم و نه گفتن",desc:"چگونگی بیان حد و مرز، احترام به تفاوت‌ها و حفظ فضای امن و محترمانه در ارتباط را بررسی می‌کنی.",focus:"بیان حد و مرز روشن و احترام به استقلال دو طرف",questions:[
        "چقدر نه گفتن به درخواستی که با زمان یا توانت سازگار نیست برایت دشوار است؟",
        "چقدر بیان اینکه یک شوخی، سؤال یا رفتار برایت خوشایند نیست دشوار می‌شود؟",
        "چقدر پیش می‌آید برای جلوگیری از ناراحتی دیگران، از حد و مرز خودت صرف‌نظر کنی؟",
        "چقدر به حریم، زمان و انتخاب‌های دیگران حتی هنگام اختلاف احترام گذاشتن برایت دشوار است؟",
        "چقدر صحبت شفاف درباره انتظارات متقابل در یک رابطه یا همکاری برایت دشوار است؟",
        "چقدر تشخیص تفاوت میان کمک کردن و پذیرفتن مسئولیت همه چیز برایت دشوار است؟",
        "چقدر درخواست تغییر یک رفتار، بدون تهدید یا تحقیر، برایت دشوار است؟",
        "چقدر پیش می‌آید پس از بیان یک مرز منطقی، به دلیل احساس گناه از آن عقب‌نشینی کنی؟"
      ],insights:[
        ["مرزهای ارتباطی‌ات نسبتاً روشن‌اند","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی نیازها و حدود را در نظر بگیری و به استقلال دیگران احترام بگذاری.","یک مرز سالم را که به کیفیت رابطه کمک می‌کند شناسایی کن و با رفتاری ثابت از آن مراقبت کن."],
        ["شفافیت در مرزها می‌تواند بیشتر شود","در بعضی موقعیت‌ها نگرانی از ناراحت شدن دیگران یا روشن نبودن انتظارها، بیان مرز را دشوار می‌کند.","یک درخواست کوچک را با جمله‌ای روشن بیان کن: «من با … راحت نیستم؛ ترجیح می‌دهم …»."],
        ["شناخت و بیان مرزها می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد حفظ حد و مرز یا احترام متقابل در برخی موقعیت‌ها دشوار است. مرز سالم باید روشن، محترمانه و بدون اجبار باشد.","یک موقعیت کم‌تنش را انتخاب کن و مشخص کن چه چیزی برایت قابل قبول است، چه چیزی نیست و چگونه آن را محترمانه بیان می‌کنی."]
      ]},
      {key:"conflict",title:"اختلاف و ترمیم رابطه",subtitle:"حل مسئله و بازسازی اعتماد",desc:"نحوه مواجهه با اختلاف، پذیرش سهم خود و پیدا کردن راهی برای ادامه گفت‌وگو را می‌سنجی.",focus:"تمرکز بر مسئله، مسئولیت‌پذیری و ترمیم محترمانه ارتباط",questions:[
        "چقدر هنگام اختلاف، جدا کردن مسئله اصلی از دلخوری‌های قبلی برایت دشوار است؟",
        "چقدر پیش می‌آید به‌جای توضیح مسئله، سکوت طولانی یا قطع گفت‌وگو را انتخاب کنی؟",
        "چقدر پذیرفتن سهم خودت در یک سوءتفاهم یا اختلاف برایت دشوار است؟",
        "چقدر هنگام ناراحتی، از واژه‌های کلی مثل «همیشه» و «هیچ‌وقت» استفاده می‌کنی؟",
        "چقدر پیدا کردن راه‌حلی برای اختلاف که نیازهای هر دو طرف را در نظر بگیرد برایت دشوار است؟",
        "چقدر عذرخواهی روشن و بدون توجیه کردن رفتار برایت دشوار است؟",
        "چقدر پس از یک اختلاف، بازگشت به گفت‌وگوی محترمانه برایت سخت می‌شود؟",
        "چقدر تشخیص زمان مناسب برای ادامه گفت‌وگو یا مکث کردن برایت دشوار است؟"
      ],insights:[
        ["در مواجهه با اختلاف، ظرفیت گفت‌وگو داری","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی مسئله را بررسی کنی و برای ادامه ارتباط راهی پیدا کنی.","پس از اختلاف، یک نکته را که بهتر فهمیده‌ای و یک قدم سازنده برای ادامه رابطه مشخص کن."],
        ["مدیریت اختلاف گاهی به ابزارهای روشن‌تری نیاز دارد","گاهی هیجان، دلخوری‌های قبلی یا دشواری پذیرش سهم خود، گفت‌وگو را پیچیده می‌کند. تمرکز بر یک مسئله در هر گفت‌وگو کمک‌کننده است.","از قالب «وقتی … اتفاق می‌افتد، من … احساس می‌کنم و ترجیح می‌دهم …» برای بیان یک موضوع مشخص استفاده کن."],
        ["یادگیری روش‌های امن و محترمانه حل اختلاف می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد اختلاف‌ها گاهی به سکوت طولانی، واکنش تند یا دشواری ترمیم منجر می‌شوند. همه اختلاف‌ها با گفت‌وگوی دوطرفه حل نمی‌شوند؛ احترام و امنیت مقدم‌اند.","برای یک اختلاف کم‌تنش، مسئله را بدون سرزنش در یک جمله تعریف کن و یک درخواست مشخص مطرح کن. اگر رابطه‌ای ناامن یا همراه با تهدید است، اولویت با کمک گرفتن از فرد قابل اعتماد و حفظ امنیت است."]
      ]}
    ],
    work:[
      {key:"direction",title:"علاقه و جهت یادگیری",subtitle:"شناخت مسیرهای مورد علاقه",desc:"علاقه‌ها، موضوع‌های کنجکاوی‌برانگیز و مسیرهای یادگیری متناسب با شرایطت را مرور می‌کنی.",focus:"کشف جهت‌های معنادار برای یادگیری و تجربه",questions:[
        "چقدر انتخاب موضوعی که واقعاً دوست داری یاد بگیری، میان گزینه‌های مختلف برایت دشوار است؟",
        "چقدر پیش می‌آید مسیر یادگیری را فقط بر اساس انتظار دیگران یا محبوبیت آن انتخاب کنی؟",
        "چقدر نام بردن از موضوع‌هایی که حتی بدون اجبار هم دوست داری درباره‌شان بیشتر بدانی برایت دشوار است؟",
        "چقدر برای پیدا کردن ارتباط میان علاقه‌ها و فرصت‌های واقعی یادگیری سردرگم می‌شوی؟",
        "چقدر بررسی اینکه یک مسیر با زمان، امکانات و شرایط فعلی‌ات سازگار است برایت دشوار است؟",
        "چقدر پیش می‌آید پیش از تجربه کردن یک زمینه، درباره مناسب بودن یا نبودنش برای خودت قضاوت قطعی کنی؟",
        "چقدر امتحان کردن یک مسیر یادگیری برای مدتی کوتاه و تصمیم‌گیری درباره ادامه آن برایت دشوار است؟",
        "چقدر تشخیص تفاوت میان علاقه لحظه‌ای و علاقه‌ای که می‌خواهی پیگیری کنی دشوار است؟"
      ],insights:[
        ["جهت‌های یادگیری‌ات نشانه‌های روشنی دارند","پاسخ‌هایت نشان می‌دهد می‌توانی برخی علاقه‌ها و گزینه‌های یادگیری را تشخیص بدهی و آن‌ها را با شرایطت بسنجی.","یک موضوع مورد علاقه را انتخاب کن و یک منبع مقدماتی معتبر برای آشنایی بیشتر پیدا کن."],
        ["جهت یادگیری‌ات با کمی تجربه روشن‌تر می‌شود","ممکن است گزینه‌های متعدد یا انتظارهای بیرونی انتخاب را دشوار کنند. آزمایش کوتاه یک مسیر می‌تواند از فکر کردن بی‌پایان مفیدتر باشد.","دو موضوع مورد علاقه را انتخاب کن و برای هرکدام یک تجربه ۳۰ دقیقه‌ای طراحی کن؛ سپس آن‌ها را مقایسه کن."],
        ["پیدا کردن نقطه شروع یادگیری می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد انتخاب مسیر یا سنجیدن تناسب آن با شرایط فعلی دشوار است. لازم نیست از ابتدا مسیر نهایی را تعیین کنی.","یک موضوع کوچک و مشخص انتخاب کن، یک منبع مقدماتی پیدا کن و فقط اولین گام یادگیری را انجام بده."]
      ]},
      {key:"learning",title:"یادگیری و مهارت‌آموزی",subtitle:"تمرین، بازخورد و استمرار",desc:"روش یادگیری، تبدیل دانسته‌ها به مهارت و استفاده از بازخورد را بررسی می‌کنی.",focus:"ساختن روال یادگیری فعال و قابل ادامه",questions:[
        "چقدر تبدیل یک موضوع بزرگ به قدم‌های کوچک یادگیری برایت دشوار است؟",
        "چقدر پیش می‌آید فقط محتوا جمع‌آوری کنی اما فرصت تمرین عملی پیدا نکنی؟",
        "چقدر درخواست بازخورد درباره کاری که انجام داده‌ای برایت دشوار است؟",
        "چقدر پس از روبه‌رو شدن با اشتباه یا نتیجه ضعیف، ادامه تمرین برایت سخت می‌شود؟",
        "چقدر تعیین زمان و برنامه واقع‌بینانه برای یادگیری یک مهارت برایت دشوار است؟",
        "چقدر تشخیص اینکه کدام منبع آموزشی قابل اعتماد و مناسب سطح توست دشوار است؟",
        "چقدر پیش می‌آید چند مهارت را هم‌زمان شروع کنی و در هیچ‌کدام فرصت تمرین پیوسته نداشته باشی؟",
        "چقدر به کار بردن چیزی که یاد گرفته‌ای در یک پروژه یا موقعیت واقعی برایت دشوار است؟"
      ],insights:[
        ["روال یادگیری‌ات پایه‌های خوبی دارد","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی یادگیری را به تمرین پیوند بدهی و از تجربه‌هایت استفاده کنی.","یک نمونه از چیزی را که اخیراً یاد گرفته‌ای ثبت کن و مشخص کن چگونه می‌توانی آن را در عمل به کار ببری."],
        ["روش یادگیری‌ات به کمی نظم و بازبینی نیاز دارد","گاهی انتخاب منبع، تمرین یا استمرار دشوار می‌شود. محدود کردن موضوع و ساختن خروجی کوچک می‌تواند پیشرفت را ملموس‌تر کند.","برای یک مهارت، یک منبع اصلی و یک تمرین کوتاه هفتگی انتخاب کن و نتیجه را ثبت کن."],
        ["ساختن روال تمرین می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد پیوستگی، استفاده از بازخورد یا تبدیل آموخته‌ها به عمل در این مقطع دشوار است.","یک مهارت را برای یک هفته انتخاب کن و هر بار فقط یک تمرین کوتاه انجام بده؛ هدف، استمرار و مشاهده پیشرفت است."]
      ]},
      {key:"action",title:"هدف‌گذاری و اقدام",subtitle:"تبدیل خواسته به برنامه",desc:"توانایی روشن کردن هدف، اولویت‌بندی و برداشتن گام‌های قابل پیگیری را می‌سنجی.",focus:"تعریف هدف روشن، اقدام کوچک و مرور پیشرفت",questions:[
        "چقدر برایت دشوار است یک خواسته کلی را به هدفی مشخص و قابل انجام تبدیل کنی؟",
        "چقدر پیش می‌آید هدف‌های زیادی انتخاب کنی و در تعیین اولویت آن‌ها سردرگم شوی؟",
        "چقدر شروع کردن یک کار مهم را به دلیل نامشخص بودن قدم اول عقب می‌اندازی؟",
        "چقدر مشخص کردن زمان و معیار پیشرفت برای هدفی که انتخاب کرده‌ای برایت دشوار است؟",
        "چقدر تغییر برنامه یا مانع پیش‌بینی‌نشده باعث می‌شود هدف را کاملاً کنار بگذاری؟",
        "چقدر مرور منظم پیشرفت و اصلاح برنامه برایت دشوار است؟",
        "چقدر پیش می‌آید هدف را بر اساس امکانات و زمان واقعی خودت تنظیم نکنی؟",
        "چقدر تبدیل کردن یک کار بزرگ به قدمی که همین امروز قابل انجام باشد برایت دشوار است؟"
      ],insights:[
        ["در تبدیل هدف به اقدام توانمندی خوبی داری","پاسخ‌هایت نشان می‌دهد معمولاً می‌توانی هدف‌ها را روشن کنی و برای پیشرفت قدم برداری.","یک هدف جاری را مرور کن و معیار ساده‌ای برای تشخیص پیشرفت آن تعیین کن."],
        ["هدف‌هایت با کمی اولویت‌بندی عملی‌تر می‌شوند","گاهی تعداد هدف‌ها یا نامشخص بودن قدم اول، شروع را دشوار می‌کند. کوچک کردن دامنه هدف می‌تواند کمک کند.","فقط یک هدف را برای هفته آینده انتخاب کن و اولین اقدام ۱۵ دقیقه‌ای آن را مشخص کن."],
        ["تبدیل هدف به قدم‌های کوچک می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد شروع، استمرار یا بازبینی هدف‌ها در این مقطع دشوار است. هدف خوب باید با شرایط واقعی قابل تنظیم باشد.","یک خواسته را در یک جمله روشن بنویس، قدم اول را مشخص کن و زمان کوتاهی برای انجام آن در نظر بگیر."]
      ]},
      {key:"future",title:"آمادگی برای آینده",subtitle:"سواد دیجیتال، مالی و همکاری",desc:"آمادگی برای روبه‌رو شدن با تغییرها، استفاده سنجیده از ابزارهای دیجیتال و همکاری مسئولانه را مرور می‌کنی.",focus:"تقویت سوادهای کاربردی و سازگاری با تغییر",questions:[
        "چقدر تشخیص معتبر بودن اطلاعاتی که در فضای دیجیتال می‌بینی برایت دشوار است؟",
        "چقدر برای محافظت از اطلاعات شخصی و امنیت حساب‌هایت نیاز به آگاهی یا تمرین بیشتری داری؟",
        "چقدر برنامه‌ریزی ساده برای خرج‌ها و منابع مالی در دسترس برایت دشوار است؟",
        "چقدر سازگار شدن با ابزارها یا روش‌های تازه یادگیری و کار برایت زمان‌بر است؟",
        "چقدر همکاری با دیگران و تقسیم روشن مسئولیت‌ها در یک کار گروهی برایت دشوار است؟",
        "چقدر در نظر گرفتن پیامدهای یک انتخاب برای آینده نزدیک و دور برایت دشوار است؟",
        "چقدر پیدا کردن راه‌حل هنگام تغییر شرایط یا روبه‌رو شدن با مسئله‌ای پیش‌بینی‌نشده دشوار است؟",
        "چقدر تشخیص مهارت‌هایی که در سال‌های آینده به آن‌ها نیاز خواهی داشت برایت مبهم است؟"
      ],insights:[
        ["برای مواجهه با تغییرها پایه‌های مناسبی داری","پاسخ‌هایت نشان می‌دهد در برخی مهارت‌های کاربردی آینده‌محور آمادگی خوبی داری. مرور دوره‌ای این مهارت‌ها به حفظ آمادگی کمک می‌کند.","یک مهارت کاربردی را انتخاب کن و بررسی کن چگونه می‌توانی آن را در زندگی روزمره به کار ببری."],
        ["برخی مهارت‌های آینده‌محور به تمرین بیشتری نیاز دارند","ممکن است در سواد دیجیتال، برنامه‌ریزی منابع یا همکاری گروهی در بعضی موقعیت‌ها ابهام داشته باشی. انتخاب یک موضوع مشخص، مسیر یادگیری را ساده‌تر می‌کند.","یک موضوع را انتخاب کن؛ مثلاً بررسی اعتبار یک منبع یا ثبت ساده هزینه‌ها و برای یک هفته آن را تمرین کن."],
        ["آمادگی برای تغییر می‌تواند اولویت رشدت باشد","پاسخ‌هایت نشان می‌دهد برخی مهارت‌های کاربردی یا سازگاری با شرایط تازه هنوز به تمرین نیاز دارند. می‌توانی از یک مهارت پایه و متناسب با شرایطت شروع کنی.","یک مهارت کوچک و قابل استفاده را انتخاب کن، منبع معتبر پیدا کن و یک خروجی عملی ساده بساز."]
      ]}
    ]
  };
  const SCALE=[["تقریباً هرگز",0],["به‌ندرت",1],["گاهی",2],["بیشتر روزها",3]];
  const allSections={};
  Object.keys(DATA).forEach(pathKey=>{
    DATA[pathKey].forEach((section,index)=>{
      const id="hl_"+pathKey+"_"+section.key;
      const title=section.title;
      TESTS[id]={
        cat:pathKey==="self"?"self":pathKey==="rel"?"rel":"career",
        name:title,icon:"",engine:"score",betterHigh:false,price:0,duration:"۳ دقیقه",
        desc:section.desc,basis:"پرسش‌های تأملی هالورا؛ غیرتشخیصی",
        questions:section.questions.map(q=>({q,o:SCALE})),
        tiers:section.insights.map((insight,i)=>({max:[33,66,100][i],title:insight[0],text:insight[1],tips:[insight[2]]}))
      };
      allSections[pathKey+"_"+section.key]={pathKey,key:section.key,id,title,subtitle:section.subtitle,desc:section.desc,focus:section.focus,insights:section.insights,index};
    });
  });
  const STORAGE="halura_pathway_results_v1";
  let activePathKey="self",activeSectionKey=null;
  const fa=n=>Number(n||0).toLocaleString("fa-IR");
  const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function readAll(){try{return JSON.parse(localStorage.getItem(STORAGE)||"{}")||{};}catch(e){return {};}}
  function writeAll(v){try{localStorage.setItem(STORAGE,JSON.stringify(v));}catch(e){}}
  function sectionFor(pathKey,key){return allSections[pathKey+"_"+key]||null;}
  function getPathSections(pathKey){return DATA[pathKey]||[];}
  function pathSectionIcon(pathKey,index){
    const paths={
      self:[
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 3v6M24 39v6M3 24h6M39 24h6"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m24 5 5.2 11 12 1.7-8.7 8.4 2.1 12L24 32.5l-10.6 5.6 2-12L6.8 17.7l12-1.7L24 5Z"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 24s6-11 17-11 17 11 17 11-6 11-17 11S7 24 7 24Z"/><circle cx="24" cy="24" r="5"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5c-9 0-16 7-16 16 0 10 8 18 16 22 8-4 16-12 16-22C40 12 33 5 24 5Z"/><path d="M24 13c-5 0-9 4-9 9s4 9 9 13c5-4 9-8 9-13s-4-9-9-9Z"/></svg>'
      ],
      rel:[
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9h25a6 6 0 0 1 6 6v11a6 6 0 0 1-6 6H18l-9 7v-7a6 6 0 0 1-3-6V15a6 6 0 0 1 6-6Z"/><path d="M16 19h12M16 25h8"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 40 9 26C-1 16 12 5 22 15l2 2 2-2C36 5 49 16 39 26L24 40Z"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 24s6-10 17-10 17 10 17 10-6 10-17 10S7 24 7 24Z"/><circle cx="24" cy="24" r="4"/><path d="M12 9 8 5M36 9l4-4"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 36V12m34 24V12M7 17h34M7 31h34"/><path d="M15 17c0 8 18 6 18 14"/></svg>'
      ],
      work:[
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8h25a6 6 0 0 1 6 6v26H14a6 6 0 0 1-6-6V8Z"/><path d="M14 16h17M14 23h17M14 30h11"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 39h32M12 39V27h8v12M24 39V17h8v22M36 39V8h4v31"/></svg>',
        '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 41V7"/><path d="M10 9h27l-6 9 6 9H10"/></svg>'
      ]
    };
    return (paths[pathKey]||paths.self)[index]||paths.self[index];
  }
  function renderHub(){
    const meta=PATH_META[activePathKey];if(!meta)return;
    const all=readAll(),sections=getPathSections(activePathKey),done=sections.filter(s=>all[activePathKey+"_"+s.key]?.completed);
    const avg=done.length?Math.round(done.reduce((sum,s)=>sum+all[activePathKey+"_"+s.key].pct,0)/done.length):null;
    const score=document.getElementById("hl-overall-score"),caption=document.getElementById("hl-overall-caption"),fill=document.getElementById("hl-overall-fill"),note=document.getElementById("hl-overall-note");
    if(score)score.textContent=avg===null?"—":fa(avg)+" از ۱۰۰";
    if(caption)caption.textContent=done.length?fa(done.length)+" از ۴ بُعد ارزیابی شده":"هنوز ارزیابی‌ای تکمیل نکرده‌ای.";
    if(fill)fill.style.width=(avg===null?0:avg)+"%";
    if(note)note.textContent=avg===null?"با تکمیل هر بُعد، میانگین دشواری گزارش‌شده در ارزیابی‌های تکمیل‌شده نمایش داده می‌شود.":"میانگین دشواری گزارش‌شده در "+fa(done.length)+" بُعد تکمیل‌شده: "+fa(avg)+" از ۱۰۰؛ این عدد فقط یک نمای کلی توصیفی است.";
    const head=document.getElementById("hl-hub-head");
    if(head){
      const marks={
        self:'<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="40" r="34" stroke="currentColor" stroke-width="1.5" opacity=".28"/><path d="M12 40Q40 12 68 40Q40 68 12 40Z" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><circle cx="40" cy="40" r="10" stroke="currentColor" stroke-width="2.6"/><path d="M55 19l3-7 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="currentColor" opacity=".8"/></svg>',
        rel:'<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="40" r="34" stroke="currentColor" stroke-width="1.5" opacity=".28"/><path d="M40 57 20 39C9 28 24 15 36 27l4 4 4-4c12-12 27 1 16 12L40 57Z" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><path d="M23 45h11l5-8 7 15 5-7h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></svg>',
        work:'<svg viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="40" r="34" stroke="currentColor" stroke-width="1.5" opacity=".28"/><path d="M14 56 31 34l9 11 11-16 15 27H14Z" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round"/><path d="M52 16v13m-6-6h12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="31" cy="34" r="3" fill="currentColor"/></svg>'
      };
      head.dataset.path=activePathKey;
      head.innerHTML='<div class="rasta-brand-mark hl-brand-mark" role="img" aria-label="نشان مسیر '+meta.name+'">'+marks[activePathKey]+'</div><span class="rasta-hub-kicker">'+meta.kicker+'</span><h2>'+meta.subtitle+'</h2><p class="hl-path-tagline">'+meta.tagline+'</p><div class="rasta-hub-intro"><h3>'+meta.title+'</h3><p>'+meta.lead+'</p></div>';
    }
    const grid=document.getElementById("hl-section-grid");if(!grid)return;
    grid.innerHTML=sections.map((s,index)=>{
      const v=all[activePathKey+"_"+s.key],complete=!!(v&&v.completed);
      const level=complete?(v.pct<34?"دشواری کمتر":v.pct<67?"گاهی نیازمند توجه":"دشواری بیشتر"):"پس از ارزیابی نمایش داده می‌شود";
      const icon=pathSectionIcon(activePathKey,index);
      return '<article class="rasta-section-card hl-section-card" data-path="'+activePathKey+'"><div class="rasta-section-card-top"><span class="rasta-section-icon" aria-hidden="true">'+icon+'</span></div><h3>'+esc(s.title)+'</h3><span class="rasta-section-subtitle">'+esc(s.subtitle)+'</span><button type="button" class="rasta-section-enter" onclick="window.openHaluraPathSection(\''+activePathKey+'\',\''+s.key+'\')">'+(complete?"مشاهده نتیجه":"شروع ارزیابی این بخش")+' <span>←</span></button></article>';
    }).join("");
    const hub=document.getElementById("screen-pathway");
    if(hub){
      hub.querySelectorAll(".hl-hub-note,.rasta-hub-note,.hl-pathway-footer-wrap").forEach(el=>el.remove());
      const wrap=hub.querySelector(".hl-pathway-wrap");
      if(wrap){
        const footerWrap=document.createElement("div");
        footerWrap.className="hl-pathway-footer-wrap";
        const footerNote=document.createElement("p");
        footerNote.id="hl-pathway-footer-note";
        footerNote.textContent="این ارزیابی‌ها برای خودشناسی و یادگیری طراحی شده‌اند و ابزار تشخیص تخصصی یا پیش‌بینی قطعی آینده نیستند.";
        footerWrap.appendChild(footerNote);
        wrap.insertAdjacentElement("afterend",footerWrap);
      }
    }
  }
  function ensureScreens(){
    if(!document.getElementById("screen-pathway")){
      const hub=document.createElement("section");hub.id="screen-pathway";hub.className="screen";hub.innerHTML='<div class="wrap rasta-hub-wrap hl-pathway-wrap"><button class="back-link" type="button" onclick="go(\'home\')">→ بازگشت به مسیرهای هالورا</button><header class="rasta-hub-head" id="hl-hub-head"></header><section class="rasta-overall"><div class="rasta-overall-top"><div><b id="hl-overall-title">نقشه رشد من</b><small id="hl-overall-caption">هنوز ارزیابی‌ای تکمیل نکرده‌ای.</small></div><strong id="hl-overall-score">—</strong></div><div class="rasta-overall-track"><span id="hl-overall-fill"></span></div><p id="hl-overall-note">با تکمیل هر بُعد، برآیند ارزیابی‌ها نمایش داده می‌شود.</p></section><div class="rasta-section-grid" id="hl-section-grid"></div><p class="rasta-hub-note">این ارزیابی‌ها برای خودشناسی و یادگیری طراحی شده‌اند و ابزار تشخیص تخصصی یا پیش‌بینی قطعی آینده نیستند.</p></div>';
      document.body.appendChild(hub);
    }
    if(!document.getElementById("screen-pathway-detail")){
      const detail=document.createElement("section");detail.id="screen-pathway-detail";detail.className="screen";detail.innerHTML='<div class="wrap rasta-detail-wrap hl-pathway-detail-wrap"><button class="back-link" type="button" onclick="window.openHaluraPathHub(window.haluraPathwayActivePath)">→ بازگشت به چهار بُعد مسیر</button><div id="hl-detail-content"></div></div>';
      document.body.appendChild(detail);
    }
  }
  function openHub(pathKey){
    if(!PATH_META[pathKey])return;
    activePathKey=pathKey;activeSectionKey=null;window.haluraPathwayActivePath=pathKey;document.body.setAttribute("data-halura-path",pathKey);
    try{localStorage.setItem("halura_active_pathway",pathKey);}catch(e){}
    if(typeof window.selectPathTab==="function")window.selectPathTab(pathKey);
    ensureScreens();renderHub();window.go("pathway");
    syncFromAccount(pathKey).then(renderHub);
  }
  function openSection(pathKey,key){
    const s=sectionFor(pathKey,key);if(!s)return;
    activePathKey=pathKey;activeSectionKey=key;window.haluraPathwayActivePath=pathKey;document.body.setAttribute("data-halura-path",pathKey);
    try{localStorage.setItem("halura_active_pathway",pathKey);localStorage.setItem("halura_active_section",key);}catch(e){}
    continueSection(pathKey,key);
  }
  function startSection(pathKey,key){
    const s=sectionFor(pathKey,key);if(!s)return;
    activePathKey=pathKey;activeSectionKey=key;window.haluraPathwayActivePath=pathKey;document.body.setAttribute("data-halura-path",pathKey);
    try{localStorage.setItem("halura_active_pathway",pathKey);localStorage.setItem("halura_active_section",key);}catch(e){}
    window.startTest(s.id);
  }
  function continueSection(pathKey,key){
    const s=sectionFor(pathKey,key),v=readAll()[pathKey+"_"+key];
    if(!s)return;
    if(v&&v.completed&&Array.isArray(v.answers)&&v.answers.length===8){
      activePathKey=pathKey;activeSectionKey=key;document.body.setAttribute("data-halura-path",pathKey);cur=s.id;answers=v.answers.slice();
      window.showResult();window.go("result");
    }else startSection(pathKey,key);
  }
  function saveResult(pathKey,key,pct){
    const all=readAll(),now=new Date().toISOString(),s=sectionFor(pathKey,key);
    if(!s)return;
    all[pathKey+"_"+key]={pct:Math.max(0,Math.min(100,Number(pct)||0)),answers:Array.isArray(answers)?answers.slice():[],completed:true,updatedAt:now};
    writeAll(all);
    const db=window.haluraSupabase;
    if(db)db.auth.getSession().then(async({data})=>{
      const user=data?.session?.user;if(!user)return;
      const payload={user_id:user.id,path_key:pathKey,domain_key:key,activity_key:pathKey+":"+key,activity_type:"assessment",status:"completed",progress_data:{pct:all[pathKey+"_"+key].pct,answers:all[pathKey+"_"+key].answers},completed_at:now,updated_at:now};
      const {error}=await db.from("user_activity_progress").upsert(payload,{onConflict:"user_id,activity_key"});
      if(error)console.warn("Halura pathway save:",error.message);
      const completedCount=getPathSections(pathKey).filter(section=>all[pathKey+"_"+section.key]?.completed).length;
      await db.from("path_progress").upsert({user_id:user.id,path_key:pathKey,status:completedCount===4?"completed":"in_progress",progress_percent:completedCount*25,current_stage:pathKey+":"+key,last_activity_at:now,updated_at:now},{onConflict:"user_id,path_key"});
    }).catch(e=>console.warn("Halura pathway save:",e.message));
  }
  async function syncFromAccount(pathKey){
    const db=window.haluraSupabase;if(!db)return;
    try{
      const {data:{session}}=await db.auth.getSession();if(!session?.user)return;
      const {data,error}=await db.from("user_activity_progress").select("activity_key,progress_data,status,updated_at").eq("user_id",session.user.id).eq("path_key",pathKey).like("activity_key",pathKey+":%");
      if(error){console.warn("Halura pathway load:",error.message);return;}
      const all=readAll();
      (data||[]).forEach(row=>{
        const key=row.activity_key.slice(pathKey.length+1),p=row.progress_data||{};
        if(sectionFor(pathKey,key)&&row.status==="completed"&&(!all[pathKey+"_"+key]||!all[pathKey+"_"+key].completed||new Date(row.updated_at||0)>new Date(all[pathKey+"_"+key].updatedAt||0))){
          all[pathKey+"_"+key]={pct:Math.max(0,Math.min(100,Number(p.pct)||0)),answers:Array.isArray(p.answers)?p.answers:[],completed:true,updatedAt:row.updated_at||new Date().toISOString()};
        }
      });
      writeAll(all);
    }catch(e){console.warn("Halura pathway account sync:",e.message);}
  }
  function resultHtml(pathKey,key,pct){
    const s=sectionFor(pathKey,key),meta=PATH_META[pathKey],insight=s.insights[pct<=33?0:pct<=66?1:2];
    const status=pct<34?"این بُعد در پاسخ‌هایت همراه‌تر به نظر می‌رسد":pct<67?"این بُعد گاهی به توجه و بازبینی نیاز دارد":"این بُعد در پاسخ‌هایت دشوارتر بوده است";
    return window.haluraResultMarkup({pct,sectionTitle:meta.name+" · "+s.title,status,interpretation:insight[1],tips:[insight[2]],pathName:meta.name,pathKey:pathKey,packageName:"بسته رشد "+meta.name,packageSlug:"halura-growth-toolkit",backLabel:"بازگشت به نقشه "+meta.name,backAction:"window.openHaluraPathHub('"+pathKey+"')"});
  }
  function returnToDetail(){if(activePathKey&&activeSectionKey)openSection(activePathKey,activeSectionKey);else openHub(activePathKey);}
  const originalShow=window.showResult;
  window.showResult=function(){
    originalShow.apply(this,arguments);
    if(cur&&cur.indexOf("hl_")===0){
      const parts=cur.split("_"),pathKey=parts[1],key=parts.slice(2).join("_"),r=calc(),card=document.getElementById("r-card");
      activePathKey=pathKey;activeSectionKey=key;
      if(card){card.classList.add("rasta-result-card");card.innerHTML=resultHtml(pathKey,key,r.pct);}
    }
  };
  const originalFinish=window.finish;
  window.finish=function(){
    if(cur&&cur.indexOf("hl_")===0){
      const parts=cur.split("_"),pathKey=parts[1],key=parts.slice(2).join("_"),r=calc();
      saveResult(pathKey,key,r.pct);
    }
    originalFinish.apply(this,arguments);
  };
  const originalStartPath=window.startPathAssessment;
  window.startPathAssessment=function(pathKey){
    if(PATH_META[pathKey]){openHub(pathKey);return;}
    if(originalStartPath)originalStartPath(pathKey);
  };
  window.openPathTests=function(){if(activePath==="calm"){window.openRastaHub();return;}if(PATH_META[activePath])openHub(activePath);else window.startPathAssessment(activePath);};
  const previousOpenGrowthPath=window.openGrowthPath;
  window.openGrowthPath=function(pathKey){if(pathKey==="calm"&&typeof window.openRastaHub==="function"){window.openRastaHub();return;}if(PATH_META[pathKey]){openHub(pathKey);return;}if(previousOpenGrowthPath)previousOpenGrowthPath(pathKey);};
  window.openHaluraPathHub=openHub;
  window.openHaluraPathSection=openSection;
  window.continueHaluraPathSection=continueSection;
  window.retakeHaluraPathSection=startSection;
  window.returnToHaluraPathDetail=returnToDetail;
  window.haluraPathwayData=DATA;
  window.haluraPathwayMeta=PATH_META;
  ensureScreens();
  const oldUpdate=window.selectPathTab;
  if(oldUpdate)window.selectPathTab=function(key,fromRoute){oldUpdate(key,fromRoute);if(PATH_META[key]){const btn=document.getElementById("path-cta");if(btn)btn.innerHTML="ورود به مسیر "+PATH_META[key].name+" <span>←</span>";}};
  const requested=(location.hash.match(/^#view-pathway(?:-detail)?$/)||[])[0];
  let saved="self";try{saved=localStorage.getItem("halura_active_pathway")||"self";}catch(e){}
  if(requested&&PATH_META[saved]){activePathKey=saved;window.haluraPathwayActivePath=saved;document.body.setAttribute("data-halura-path",saved);if(location.hash==="#view-pathway-detail"){let section="";try{section=localStorage.getItem("halura_active_section")||"";}catch(e){}renderHub();if(sectionFor(saved,section))openSection(saved,section);else window.go("pathway",true);}else{renderHub();window.go("pathway",true);}}
})();