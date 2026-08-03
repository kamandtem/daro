// داده‌های تداخلات دارویی — بر اساس منابع علمی و بالینی شناخته‌شده (FDA، مقالات مروری
// فارماکولوژی و راهنماهای بالینی رایج). این لیست روی رایج‌ترین تداخلاتی تمرکز دارد که
// در بین عموم مردم و داروهای پرمصرف پیش می‌آید، نه موارد نادر و کاملاً تخصصی.
// هدف این بخش، افزایش آگاهی است و جایگزین نظر پزشک یا داروساز نیست.

export type InteractionSeverity = 'danger' | 'caution';

export interface DrugInfo {
  id: string;
  name: string;
  aliases: string[];
  category: string;
}

export interface DrugDrugInteraction {
  id: string;
  a: string; // drug id
  b: string; // drug id
  severity: InteractionSeverity;
  summary: string;
  description: string;
  advice: string;
}

export interface DrugFoodInteraction {
  id: string;
  drug: string; // drug id
  item: string; // نام غذا/نوشیدنی/مکمل
  severity: InteractionSeverity;
  summary: string;
  description: string;
  advice: string;
}

// -------------------------------------------------------------------------
// لیست داروهای رایج که در تداخلات زیر به کار رفته‌اند
// -------------------------------------------------------------------------
export const DRUGS: DrugInfo[] = [
  { id: 'warfarin', name: 'وارفارین', aliases: ['کومادین'], category: 'ضدانعقاد خون' },
  { id: 'aspirin', name: 'آسپرین', aliases: ['آسپیرین', 'ای‌اس‌ای'], category: 'ضددرد و ضدپلاکت' },
  { id: 'ibuprofen', name: 'ایبوپروفن', aliases: ['بروفن'], category: 'مسکن ضدالتهاب (NSAID)' },
  { id: 'naproxen', name: 'ناپروکسن', aliases: ['ناپروسین'], category: 'مسکن ضدالتهاب (NSAID)' },
  { id: 'diclofenac', name: 'دیکلوفناک', aliases: ['ولتارن'], category: 'مسکن ضدالتهاب (NSAID)' },
  { id: 'ciprofloxacin', name: 'سیپروفلوکساسین', aliases: ['سیپرو'], category: 'آنتی‌بیوتیک (کینولون)' },
  { id: 'metronidazole', name: 'مترونیدازول', aliases: ['فلاژیل'], category: 'آنتی‌بیوتیک / ضدانگل' },
  { id: 'tinidazole', name: 'تینیدازول', aliases: [], category: 'ضدانگل' },
  { id: 'rivaroxaban', name: 'ریواروکسابان', aliases: ['زارلتو'], category: 'ضدانعقاد خون خوراکی' },
  { id: 'apixaban', name: 'آپیکسابان', aliases: ['الیکوئیس'], category: 'ضدانعقاد خون خوراکی' },
  { id: 'nitroglycerin', name: 'نیتروگلیسیرین', aliases: ['قرص زیرزبانی قلب'], category: 'گشادکننده عروق قلب' },
  { id: 'sildenafil', name: 'سیلدنافیل', aliases: ['ویاگرا'], category: 'داروی نعوظ' },
  { id: 'tadalafil', name: 'تادالافیل', aliases: ['سیالیس'], category: 'داروی نعوظ' },
  { id: 'vardenafil', name: 'واردنافیل', aliases: ['لویترا'], category: 'داروی نعوظ' },
  { id: 'tramadol', name: 'ترامادول', aliases: [], category: 'مسکن اپیوئیدی' },
  { id: 'sertraline', name: 'سرترالین', aliases: ['زولوفت'], category: 'ضدافسردگی (SSRI)' },
  { id: 'fluoxetine', name: 'فلوکستین', aliases: ['پروزاک'], category: 'ضدافسردگی (SSRI)' },
  { id: 'paroxetine', name: 'پاروکستین', aliases: [], category: 'ضدافسردگی (SSRI)' },
  { id: 'phenelzine', name: 'فنلزین', aliases: ['مهارکننده مونوآمین‌اکسیداز', 'MAOI'], category: 'ضدافسردگی (MAOI)' },
  { id: 'alprazolam', name: 'آلپرازولام', aliases: ['زاناکس'], category: 'آرام‌بخش (بنزودیازپین)' },
  { id: 'diazepam', name: 'دیازپام', aliases: ['والیوم'], category: 'آرام‌بخش (بنزودیازپین)' },
  { id: 'morphine', name: 'مورفین', aliases: [], category: 'مسکن اپیوئیدی قوی' },
  { id: 'codeine', name: 'کدئین', aliases: [], category: 'مسکن اپیوئیدی / ضدسرفه' },
  { id: 'clarithromycin', name: 'کلاریترومایسین', aliases: [], category: 'آنتی‌بیوتیک (ماکرولید)' },
  { id: 'erythromycin', name: 'اریترومایسین', aliases: [], category: 'آنتی‌بیوتیک (ماکرولید)' },
  { id: 'simvastatin', name: 'سیمواستاتین', aliases: ['زوکور'], category: 'کاهنده کلسترول (استاتین)' },
  { id: 'atorvastatin', name: 'آتورواستاتین', aliases: ['لیپیتور'], category: 'کاهنده کلسترول (استاتین)' },
  { id: 'digoxin', name: 'دیگوکسین', aliases: ['لانوکسین'], category: 'داروی قلبی' },
  { id: 'amiodarone', name: 'آمیودارون', aliases: ['کوردارون'], category: 'ضدآریتمی قلب' },
  { id: 'spironolactone', name: 'اسپیرونولاکتون', aliases: ['آلداکتون'], category: 'دیورتیک نگه‌دارنده پتاسیم' },
  { id: 'captopril', name: 'کاپتوپریل', aliases: [], category: 'داروی فشار خون (ACE inhibitor)' },
  { id: 'enalapril', name: 'انالاپریل', aliases: [], category: 'داروی فشار خون (ACE inhibitor)' },
  { id: 'lithium', name: 'لیتیوم', aliases: [], category: 'تثبیت‌کننده خلق' },
  { id: 'hydrochlorothiazide', name: 'هیدروکلروتیازید', aliases: ['قرص ادرارآور'], category: 'دیورتیک' },
  { id: 'furosemide', name: 'فوروزماید', aliases: ['لازیکس'], category: 'دیورتیک قوی' },
  { id: 'methotrexate', name: 'متوترکسات', aliases: [], category: 'داروی روماتیسم / سرطان' },
  { id: 'tamsulosin', name: 'تامسولوسین', aliases: ['فلوماکس'], category: 'داروی بزرگی پروستات' },
  { id: 'amlodipine', name: 'آملودیپین', aliases: ['نورواسک'], category: 'داروی فشار خون (مسدودکننده کانال کلسیم)' },
  { id: 'doxycycline', name: 'داکسی‌سایکلین', aliases: [], category: 'آنتی‌بیوتیک (تتراسایکلین)' },
  { id: 'tetracycline', name: 'تتراسایکلین', aliases: [], category: 'آنتی‌بیوتیک' },
  { id: 'levothyroxine', name: 'لووتیروکسین', aliases: ['لتروکس', 'یوتیروکس'], category: 'داروی تیروئید' },
  { id: 'zolpidem', name: 'زولپیدم', aliases: ['استیلنوکس'], category: 'قرص خواب' },
  { id: 'diphenhydramine', name: 'دیفن‌هیدرامین', aliases: ['بنادریل'], category: 'آنتی‌هیستامین خواب‌آور' },
  { id: 'metformin', name: 'متفورمین', aliases: ['گلوکوفاژ'], category: 'داروی دیابت' },
  { id: 'isotretinoin', name: 'ایزوترتینوئین', aliases: ['آکوتان', 'راکوتان'], category: 'داروی آکنه' },
  { id: 'acetaminophen', name: 'استامینوفن', aliases: ['پاراستامول', 'تایلنول'], category: 'مسکن و تب‌بر' },
  { id: 'bupropion', name: 'بوپروپیون', aliases: ['ولبوترین'], category: 'ضدافسردگی / ترک سیگار' },
  { id: 'sumatriptan', name: 'سوماتریپتان', aliases: ['ایمیترکس'], category: 'داروی میگرن' },
  { id: 'rifampin', name: 'ریفامپین', aliases: [], category: 'آنتی‌بیوتیک ضدسل' },
  { id: 'birth_control', name: 'قرص ضدبارداری ترکیبی', aliases: ['ال‌دی', 'قرص ضدحاملگی'], category: 'پیشگیری از بارداری' },
  { id: 'theophylline', name: 'تئوفیلین', aliases: [], category: 'داروی تنفسی / آسم' },
  { id: 'iron_supplement', name: 'مکمل آهن', aliases: ['فروس سولفات', 'قرص آهن'], category: 'مکمل' },
];

// -------------------------------------------------------------------------
// تداخلات دارو با دارو
// -------------------------------------------------------------------------
export const DRUG_DRUG_INTERACTIONS: DrugDrugInteraction[] = [
  { id: 'dd1', a: 'warfarin', b: 'aspirin', severity: 'danger',
    summary: 'افزایش شدید خطر خونریزی',
    description: 'هر دو دارو روند لخته‌شدن خون را کاهش می‌دهند؛ مصرف هم‌زمان احتمال خونریزی گوارشی یا داخلی خطرناک را چند برابر می‌کند.',
    advice: 'مصرف هم‌زمان فقط با نظر مستقیم پزشک و پایش منظم INR انجام شود.' },
  { id: 'dd2', a: 'warfarin', b: 'ibuprofen', severity: 'danger',
    summary: 'افزایش خطر خونریزی و زخم گوارشی',
    description: 'ایبوپروفن اثر ضدانعقادی وارفارین را تشدید و همزمان دیواره معده را تحریک می‌کند که ریسک خونریزی گوارشی را بالا می‌برد.',
    advice: 'برای تسکین درد به‌جای NSAID از استامینوفن استفاده و حتماً با پزشک مشورت شود.' },
  { id: 'dd3', a: 'warfarin', b: 'naproxen', severity: 'danger',
    summary: 'افزایش خطر خونریزی و زخم گوارشی',
    description: 'مشابه سایر NSAIDها، ناپروکسن اثر ضدانعقادی وارفارین را تقویت کرده و خطر خونریزی گوارشی را زیاد می‌کند.',
    advice: 'از مصرف خودسرانه ناپروکسن در کنار وارفارین خودداری شود.' },
  { id: 'dd4', a: 'warfarin', b: 'diclofenac', severity: 'danger',
    summary: 'افزایش خطر خونریزی و زخم گوارشی',
    description: 'دیکلوفناک نیز مانند سایر ضدالتهاب‌های غیراستروئیدی خطر خونریزی را در بیماران تحت درمان با وارفارین افزایش می‌دهد.',
    advice: 'جایگزین کردن مسکن با نظر پزشک و کنترل دقیق‌تر INR توصیه می‌شود.' },
  { id: 'dd5', a: 'warfarin', b: 'ciprofloxacin', severity: 'danger',
    summary: 'افزایش غیرقابل‌پیش‌بینی اثر وارفارین',
    description: 'سیپروفلوکساسین متابولیسم وارفارین را کند کرده و می‌تواند INR را به‌شدت بالا ببرد و خطر خونریزی را زیاد کند.',
    advice: 'در صورت نیاز به این آنتی‌بیوتیک، پزشک باید دوز وارفارین و INR را دقیق‌تر پایش کند.' },
  { id: 'dd6', a: 'warfarin', b: 'metronidazole', severity: 'danger',
    summary: 'افزایش شدید اثر وارفارین',
    description: 'مترونیدازول یکی از شناخته‌شده‌ترین داروهایی است که اثر وارفارین را به‌طور محسوس افزایش می‌دهد و ریسک خونریزی را بالا می‌برد.',
    advice: 'این ترکیب باید فقط تحت نظر پزشک و با کنترل مکرر INR مصرف شود.' },
  { id: 'dd7', a: 'rivaroxaban', b: 'ibuprofen', severity: 'danger',
    summary: 'افزایش خطر خونریزی',
    description: 'ترکیب ضدانعقادهای خوراکی جدید مانند ریواروکسابان با مسکن‌های ضدالتهابی خطر خونریزی گوارشی و داخلی را افزایش می‌دهد.',
    advice: 'برای کنترل درد از استامینوفن استفاده و پیش از هر مسکن جدید با پزشک مشورت شود.' },
  { id: 'dd8', a: 'apixaban', b: 'ibuprofen', severity: 'danger',
    summary: 'افزایش خطر خونریزی',
    description: 'مشابه سایر ضدانعقادهای خوراکی، ترکیب آپیکسابان با NSAIDها احتمال خونریزی را افزایش می‌دهد.',
    advice: 'مصرف مسکن‌های ضدالتهاب بدون تجویز پزشک در کنار آپیکسابان توصیه نمی‌شود.' },
  { id: 'dd9', a: 'nitroglycerin', b: 'sildenafil', severity: 'danger',
    summary: 'افت شدید و خطرناک فشار خون — ممنوع',
    description: 'ترکیب نیترات‌ها با داروهای نعوظ می‌تواند فشار خون را به‌طور ناگهانی و خطرناکی پایین بیاورد و باعث سرگیجه شدید، سکته یا حتی مرگ شود.',
    advice: 'این ترکیب کاملاً ممنوع است؛ هرگز بدون اطلاع پزشک هم‌زمان مصرف نشود.' },
  { id: 'dd10', a: 'nitroglycerin', b: 'tadalafil', severity: 'danger',
    summary: 'افت شدید و خطرناک فشار خون — ممنوع',
    description: 'تادالافیل نیز مانند سایر داروهای این گروه، در کنار نیترات‌های قلبی می‌تواند افت فشار خون تهدیدکننده حیات ایجاد کند.',
    advice: 'قبل از مصرف هرگونه داروی نعوظ، پزشک را از مصرف نیتروگلیسیرین یا سایر نیترات‌ها مطلع کنید.' },
  { id: 'dd11', a: 'nitroglycerin', b: 'vardenafil', severity: 'danger',
    summary: 'افت شدید و خطرناک فشار خون — ممنوع',
    description: 'واردنافیل هم در این گروه دارویی قرار دارد و ترکیب آن با نیترات‌ها می‌تواند فشار خون را به سطح خطرناکی برساند.',
    advice: 'این ترکیب کاملاً ممنوع است و نیاز به اطلاع فوری پزشک دارد.' },
  { id: 'dd12', a: 'tramadol', b: 'sertraline', severity: 'danger',
    summary: 'خطر سندرم سروتونین',
    description: 'ترامادول و داروهای ضدافسردگی SSRI هر دو سطح سروتونین را بالا می‌برند؛ ترکیب آن‌ها می‌تواند سندرم سروتونین (تب، لرزش، تشنج) ایجاد کند.',
    advice: 'در صورت نیاز به مسکن، پزشک باید از مصرف هم‌زمان این دو دارو مطلع باشد.' },
  { id: 'dd13', a: 'tramadol', b: 'fluoxetine', severity: 'danger',
    summary: 'خطر سندرم سروتونین',
    description: 'ترکیب ترامادول با فلوکستین احتمال بروز سندرم سروتونین را افزایش می‌دهد که می‌تواند شدید و خطرناک باشد.',
    advice: 'در صورت بروز علائمی مانند تعریق، بی‌قراری یا لرزش شدید، سریعاً به پزشک مراجعه شود.' },
  { id: 'dd14', a: 'tramadol', b: 'paroxetine', severity: 'danger',
    summary: 'خطر سندرم سروتونین',
    description: 'پاروکستین نیز مانند سایر SSRIها در ترکیب با ترامادول خطر سندرم سروتونین را بالا می‌برد.',
    advice: 'مصرف هم‌زمان فقط با تجویز و پایش پزشک انجام شود.' },
  { id: 'dd15', a: 'tramadol', b: 'phenelzine', severity: 'danger',
    summary: 'تداخل خطرناک و ممنوع',
    description: 'ترکیب ترامادول با مهارکننده‌های مونوآمین‌اکسیداز (MAOI) می‌تواند سندرم سروتونین شدید و تشنج ایجاد کند و کاملاً منع مصرف دارد.',
    advice: 'هرگز این دو دارو را هم‌زمان یا بدون فاصله زمانی کافی مصرف نکنید.' },
  { id: 'dd16', a: 'alprazolam', b: 'tramadol', severity: 'danger',
    summary: 'سرکوب شدید تنفس',
    description: 'ترکیب بنزودیازپین‌ها با داروهای اپیوئیدی مانند ترامادول می‌تواند تنفس را به‌شدت کند کرده و خطر مرگ ناشی از توقف تنفسی دارد.',
    advice: 'سازمان غذا و داروی آمریکا (FDA) درباره این ترکیب هشدار جدی داده است؛ فقط با نظر پزشک و در صورت ضرورت مصرف شود.' },
  { id: 'dd17', a: 'diazepam', b: 'tramadol', severity: 'danger',
    summary: 'سرکوب شدید تنفس',
    description: 'دیازپام نیز مانند سایر بنزودیازپین‌ها در کنار ترامادول خطر کاهش خطرناک تنفس و خواب‌آلودگی شدید را افزایش می‌دهد.',
    advice: 'از مصرف هم‌زمان بدون تجویز و پایش پزشک خودداری کنید.' },
  { id: 'dd18', a: 'alprazolam', b: 'morphine', severity: 'danger',
    summary: 'سرکوب شدید تنفس',
    description: 'ترکیب بنزودیازپین با اپیوئید قوی مانند مورفین یکی از خطرناک‌ترین تداخلات رایج است و می‌تواند به توقف تنفس منجر شود.',
    advice: 'این ترکیب باید فقط در محیط تحت نظارت پزشکی و با دوز بسیار کنترل‌شده انجام شود.' },
  { id: 'dd19', a: 'diazepam', b: 'morphine', severity: 'danger',
    summary: 'سرکوب شدید تنفس',
    description: 'مصرف هم‌زمان دیازپام و مورفین خطر خواب‌آلودگی عمیق، کاهش تنفس و مرگ را به‌طور محسوسی بالا می‌برد.',
    advice: 'اجتناب از مصرف هم‌زمان مگر با تجویز و پایش دقیق پزشک.' },
  { id: 'dd20', a: 'alprazolam', b: 'codeine', severity: 'caution',
    summary: 'افزایش خواب‌آلودگی و کاهش هوشیاری',
    description: 'کدئین اپیوئیدی خفیف‌تر است اما در کنار آلپرازولام هم می‌تواند خواب‌آلودگی، منگی و کاهش سرعت واکنش شدیدی ایجاد کند.',
    advice: 'از رانندگی یا کار با ماشین‌آلات پس از مصرف هم‌زمان خودداری و در صورت خواب‌آلودگی شدید با پزشک تماس بگیرید.' },
  { id: 'dd21', a: 'clarithromycin', b: 'simvastatin', severity: 'danger',
    summary: 'خطر آسیب شدید عضلانی (رابدومیولیز)',
    description: 'کلاریترومایسین متابولیسم سیمواستاتین را مسدود کرده و سطح خونی آن را به‌شدت بالا می‌برد؛ این ترکیب می‌تواند باعث تخریب عضلات و آسیب کلیوی شود.',
    advice: 'این ترکیب معمولاً منع مصرف دارد؛ در صورت نیاز به آنتی‌بیوتیک، پزشک باید استاتین را موقتاً قطع یا تعویض کند.' },
  { id: 'dd22', a: 'erythromycin', b: 'simvastatin', severity: 'danger',
    summary: 'خطر آسیب شدید عضلانی (رابدومیولیز)',
    description: 'اریترومایسین نیز مانند کلاریترومایسین سطح سیمواستاتین را بالا می‌برد و خطر آسیب عضلانی جدی ایجاد می‌کند.',
    advice: 'در دوره مصرف این آنتی‌بیوتیک، با پزشک درباره قطع موقت استاتین مشورت شود.' },
  { id: 'dd23', a: 'clarithromycin', b: 'atorvastatin', severity: 'caution',
    summary: 'افزایش سطح استاتین و احتمال درد عضلانی',
    description: 'کلاریترومایسین سطح آتورواستاتین را نیز بالا می‌برد؛ خطر آن نسبت به سیمواستاتین کمتر اما همچنان قابل‌توجه است.',
    advice: 'در صورت بروز درد یا ضعف عضلانی غیرمعمول در طول درمان، سریعاً به پزشک اطلاع دهید.' },
  { id: 'dd24', a: 'digoxin', b: 'amiodarone', severity: 'danger',
    summary: 'افزایش خطرناک سطح دیگوکسین',
    description: 'آمیودارون دفع دیگوکسین را کاهش داده و می‌تواند سطح آن را تا حد مسمومیت بالا ببرد (تهوع، اختلال ریتم قلب).',
    advice: 'در صورت تجویز هم‌زمان، پزشک معمولاً دوز دیگوکسین را کاهش و سطح خونی آن را پایش می‌کند.' },
  { id: 'dd25', a: 'spironolactone', b: 'captopril', severity: 'danger',
    summary: 'افزایش خطرناک پتاسیم خون',
    description: 'هر دو دارو پتاسیم بدن را بالا می‌برند؛ ترکیب آن‌ها می‌تواند منجر به هایپرکالمی خطرناک و اختلال ریتم قلب شود.',
    advice: 'پایش دوره‌ای پتاسیم خون هنگام مصرف هم‌زمان ضروری است.' },
  { id: 'dd26', a: 'spironolactone', b: 'enalapril', severity: 'danger',
    summary: 'افزایش خطرناک پتاسیم خون',
    description: 'ترکیب اسپیرونولاکتون با مهارکننده‌های ACE مانند انالاپریل خطر هایپرکالمی و مشکلات قلبی جدی را افزایش می‌دهد.',
    advice: 'آزمایش پتاسیم خون به‌طور منظم و طبق دستور پزشک انجام شود.' },
  { id: 'dd27', a: 'lithium', b: 'hydrochlorothiazide', severity: 'danger',
    summary: 'افزایش خطرناک سطح لیتیوم',
    description: 'دیورتیک‌های تیازیدی دفع لیتیوم از کلیه را کاهش می‌دهند و می‌توانند سطح آن را به حد سمی برسانند.',
    advice: 'این ترکیب نیازمند پایش دقیق سطح خونی لیتیوم توسط پزشک است.' },
  { id: 'dd28', a: 'lithium', b: 'ibuprofen', severity: 'caution',
    summary: 'افزایش احتمالی سطح لیتیوم',
    description: 'مسکن‌های ضدالتهابی مانند ایبوپروفن دفع لیتیوم را کاهش داده و می‌توانند خطر مسمومیت با لیتیوم را بالا ببرند.',
    advice: 'برای تسکین درد کوتاه‌مدت، ابتدا با پزشک یا داروساز درباره جایگزین مناسب مشورت کنید.' },
  { id: 'dd29', a: 'methotrexate', b: 'ibuprofen', severity: 'danger',
    summary: 'افزایش خطرناک سمیت متوترکسات',
    description: 'NSAIDها دفع کلیوی متوترکسات را کاهش می‌دهند و می‌توانند سطح آن را تا حد سمی (آسیب کبدی، کلیوی و مغز استخوان) بالا ببرند.',
    advice: 'بدون هماهنگی با پزشک، مسکن‌های ضدالتهابی در کنار متوترکسات مصرف نشود.' },
  { id: 'dd30', a: 'sildenafil', b: 'tamsulosin', severity: 'caution',
    summary: 'افزایش خطر افت فشار خون و سرگیجه',
    description: 'ترکیب داروهای نعوظ با داروهای پروستات از گروه آلفابلاکر می‌تواند افت فشار خون و سرگیجه به‌ویژه هنگام بلند شدن ناگهانی ایجاد کند.',
    advice: 'هنگام تغییر وضعیت بدن آهسته حرکت کنید و در صورت سرگیجه شدید به پزشک اطلاع دهید.' },
  { id: 'dd31', a: 'tadalafil', b: 'amlodipine', severity: 'caution',
    summary: 'افزایش اثر افت‌فشاردهنده',
    description: 'ترکیب داروهای نعوظ با داروهای فشار خون مانند آملودیپین می‌تواند افت فشار خون و سرگیجه را تشدید کند.',
    advice: 'در صورت سرگیجه یا احساس ضعف پس از مصرف هم‌زمان، با پزشک مشورت شود.' },
  { id: 'dd32', a: 'ciprofloxacin', b: 'theophylline', severity: 'danger',
    summary: 'افزایش خطرناک سطح تئوفیلین',
    description: 'سیپروفلوکساسین متابولیسم تئوفیلین را کاهش می‌دهد و می‌تواند باعث تهوع، تپش قلب و حتی تشنج ناشی از مسمومیت با تئوفیلین شود.',
    advice: 'در صورت نیاز به این آنتی‌بیوتیک، پزشک باید دوز تئوفیلین را تنظیم و بیمار را پایش کند.' },
  { id: 'dd33', a: 'digoxin', b: 'furosemide', severity: 'caution',
    summary: 'افزایش احتمال مسمومیت با دیگوکسین',
    description: 'فوروزماید می‌تواند پتاسیم خون را کاهش دهد و کاهش پتاسیم خطر مسمومیت با دیگوکسین را افزایش می‌دهد.',
    advice: 'پایش دوره‌ای پتاسیم خون و علائم مسمومیت (تهوع، تاری دید، بی‌نظمی ضربان) توصیه می‌شود.' },
  { id: 'dd34', a: 'warfarin', b: 'acetaminophen', severity: 'caution',
    summary: 'افزایش احتمالی اثر وارفارین',
    description: 'مصرف منظم و با دوز بالای استامینوفن (نه مصرف گاه‌به‌گاه) می‌تواند اثر وارفارین را افزایش داده و INR را بالا ببرد.',
    advice: 'در صورت نیاز به مصرف روزانه و طولانی‌مدت استامینوفن، پزشک را مطلع کنید تا INR پایش شود.' },
  { id: 'dd35', a: 'sertraline', b: 'sumatriptan', severity: 'caution',
    summary: 'خطر سندرم سروتونین',
    description: 'ترکیب ضدافسردگی‌های SSRI با داروهای میگرن از گروه تریپتان‌ها می‌تواند خطر سندرم سروتونین را افزایش دهد.',
    advice: 'در صورت بروز بی‌قراری، تعریق شدید یا لرزش پس از مصرف هم‌زمان، به پزشک مراجعه کنید.' },
  { id: 'dd36', a: 'rifampin', b: 'birth_control', severity: 'caution',
    summary: 'کاهش اثر پیشگیری از بارداری',
    description: 'ریفامپین آنزیم‌های کبدی را فعال کرده و می‌تواند اثر قرص‌های ضدبارداری هورمونی را کاهش داده و خطر بارداری ناخواسته ایجاد کند.',
    advice: 'در دوره مصرف ریفامپین از یک روش پیشگیری مکمل (مانند کاندوم) استفاده شود.' },
  { id: 'dd37', a: 'zolpidem', b: 'diazepam', severity: 'danger',
    summary: 'خواب‌آلودگی و سرکوب تنفسی شدید',
    description: 'ترکیب دو داروی خواب‌آور/آرام‌بخش، اثر سرکوب سیستم عصبی مرکزی و تنفس را چند برابر می‌کند.',
    advice: 'هرگز دو داروی خواب‌آور را بدون تجویز صریح پزشک هم‌زمان مصرف نکنید.' },
  { id: 'dd38', a: 'diphenhydramine', b: 'alprazolam', severity: 'caution',
    summary: 'افزایش خواب‌آلودگی و کاهش هوشیاری',
    description: 'آنتی‌هیستامین خواب‌آور در کنار بنزودیازپین، خواب‌آلودگی و کاهش تمرکز را تشدید کرده و خطر افتادن یا حوادث را بالا می‌برد.',
    advice: 'از رانندگی یا انجام کارهای نیازمند هوشیاری پس از مصرف هم‌زمان خودداری کنید.' },
];

// -------------------------------------------------------------------------
// تداخلات دارو با غذا / نوشیدنی / مکمل
// -------------------------------------------------------------------------
export const DRUG_FOOD_INTERACTIONS: DrugFoodInteraction[] = [
  { id: 'df1', drug: 'metronidazole', item: 'الکل', severity: 'danger',
    summary: 'واکنش شدید شبه دی‌سولفیرام',
    description: 'مصرف الکل هم‌زمان با مترونیدازول می‌تواند تهوع شدید، استفراغ، سردرد و تپش قلب ایجاد کند.',
    advice: 'در طول درمان و حداقل تا ۴۸ ساعت پس از پایان آن، از مصرف هرگونه الکل خودداری کنید.' },
  { id: 'df2', drug: 'tinidazole', item: 'الکل', severity: 'danger',
    summary: 'واکنش شدید شبه دی‌سولفیرام',
    description: 'تینیدازول نیز مانند مترونیدازول در ترکیب با الکل واکنش شدید و ناخوشایندی ایجاد می‌کند.',
    advice: 'در طول درمان و تا چند روز پس از قطع دارو الکل مصرف نکنید.' },
  { id: 'df3', drug: 'warfarin', item: 'الکل', severity: 'caution',
    summary: 'خطر خونریزی و نوسان غیرقابل‌پیش‌بینی اثر دارو',
    description: 'مصرف منظم یا زیاد الکل می‌تواند اثر وارفارین را دچار نوسان کرده و خطر خونریزی را افزایش دهد.',
    advice: 'مصرف الکل را محدود و در صورت هرگونه تغییر، با پزشک درباره کنترل مکرر INR مشورت کنید.' },
  { id: 'df4', drug: 'tramadol', item: 'الکل', severity: 'danger',
    summary: 'سرکوب خطرناک تنفس',
    description: 'ترکیب اپیوئیدها با الکل، اثر خواب‌آور و سرکوب‌کننده تنفس را به‌شدت تشدید می‌کند.',
    advice: 'از مصرف هرگونه نوشیدنی الکلی در دوران مصرف ترامادول خودداری کنید.' },
  { id: 'df5', drug: 'morphine', item: 'الکل', severity: 'danger',
    summary: 'سرکوب خطرناک تنفس',
    description: 'الکل در کنار مورفین می‌تواند باعث خواب‌آلودگی عمیق و کاهش خطرناک تنفس شود.',
    advice: 'هرگز الکل را همراه با اپیوئیدهای قوی مانند مورفین مصرف نکنید.' },
  { id: 'df6', drug: 'codeine', item: 'الکل', severity: 'danger',
    summary: 'سرکوب خطرناک تنفس',
    description: 'کدئین نیز اپیوئیدی است و مصرف الکل همراه آن خطر خواب‌آلودگی شدید و کاهش تنفس را افزایش می‌دهد.',
    advice: 'در طول مصرف شربت یا قرص‌های حاوی کدئین از الکل پرهیز کنید.' },
  { id: 'df7', drug: 'alprazolam', item: 'الکل', severity: 'danger',
    summary: 'سرکوب شدید سیستم عصبی مرکزی',
    description: 'ترکیب بنزودیازپین‌ها با الکل می‌تواند باعث خواب‌آلودگی عمیق، از دست‌دادن هوشیاری و حتی توقف تنفس شود.',
    advice: 'در دوران مصرف آلپرازولام، الکل کاملاً ممنوع است.' },
  { id: 'df8', drug: 'diazepam', item: 'الکل', severity: 'danger',
    summary: 'سرکوب شدید سیستم عصبی مرکزی',
    description: 'دیازپام و الکل هر دو سیستم عصبی را سرکوب می‌کنند؛ ترکیب آن‌ها خطر جدی برای تنفس و هوشیاری دارد.',
    advice: 'در طول درمان با دیازپام از مصرف الکل خودداری کنید.' },
  { id: 'df9', drug: 'zolpidem', item: 'الکل', severity: 'danger',
    summary: 'خواب‌آلودگی شدید و رفتارهای ناخودآگاه خطرناک',
    description: 'ترکیب قرص خواب با الکل می‌تواند خواب‌آلودگی شدید، سرگیجه و در موارد نادر رفتارهای ناخودآگاه هنگام خواب ایجاد کند.',
    advice: 'زولپیدم را هرگز همراه یا نزدیک به زمان مصرف الکل استفاده نکنید.' },
  { id: 'df10', drug: 'diphenhydramine', item: 'الکل', severity: 'caution',
    summary: 'افزایش خواب‌آلودگی و کاهش هوشیاری',
    description: 'الکل اثر خواب‌آور آنتی‌هیستامین‌ها را تشدید کرده و می‌تواند تمرکز و زمان واکنش را به‌شدت کاهش دهد.',
    advice: 'از رانندگی پس از مصرف هم‌زمان خودداری کنید.' },
  { id: 'df11', drug: 'metformin', item: 'الکل (مصرف زیاد)', severity: 'caution',
    summary: 'خطر اسیدوز لاکتیک',
    description: 'مصرف زیاد و مکرر الکل در کنار متفورمین، به‌ویژه با معده خالی، می‌تواند خطر نادر ولی جدی اسیدوز لاکتیک را افزایش دهد.',
    advice: 'مصرف الکل را محدود کنید و هرگز آن را با معده خالی همراه با متفورمین مصرف نکنید.' },
  { id: 'df12', drug: 'simvastatin', item: 'آب گریپ‌فروت', severity: 'danger',
    summary: 'افزایش شدید سطح دارو و خطر آسیب عضلانی',
    description: 'آب گریپ‌فروت آنزیم متابولیسم‌کننده سیمواستاتین را مهار کرده و می‌تواند سطح خونی آن را چند برابر و خطر رابدومیولیز را بالا ببرد.',
    advice: 'در دوران مصرف سیمواستاتین از آب گریپ‌فروت و مرکبات مشابه خودداری کنید.' },
  { id: 'df13', drug: 'atorvastatin', item: 'آب گریپ‌فروت', severity: 'caution',
    summary: 'افزایش سطح دارو در خون',
    description: 'آب گریپ‌فروت می‌تواند سطح آتورواستاتین را بالا ببرد؛ این اثر کمتر از سیمواستاتین اما همچنان قابل‌توجه است.',
    advice: 'مصرف مقدار زیاد آب گریپ‌فروت را در طول درمان محدود کنید.' },
  { id: 'df14', drug: 'amlodipine', item: 'آب گریپ‌فروت', severity: 'caution',
    summary: 'افزایش اثر افت‌فشاردهنده',
    description: 'آب گریپ‌فروت جذب و سطح خونی آملودیپین را افزایش داده و می‌تواند سردرد، گرگرفتگی و افت فشار را تشدید کند.',
    advice: 'در صورت مصرف منظم آب گریپ‌فروت، با پزشک درباره تأثیر آن مشورت کنید.' },
  { id: 'df15', drug: 'warfarin', item: 'سبزیجات پر ویتامین K (اسفناج، کلم، جعفری)', severity: 'caution',
    summary: 'کاهش اثر وارفارین در صورت تغییر ناگهانی مصرف',
    description: 'ویتامین K اثر ضدانعقادی وارفارین را خنثی می‌کند؛ مشکل اصلی، تغییر ناگهانی در میزان مصرف این سبزیجات است، نه خود مصرف آن‌ها.',
    advice: 'مصرف این سبزیجات را در حد ثابت و منظم نگه دارید و از تغییرات شدید و ناگهانی رژیم غذایی خودداری کنید.' },
  { id: 'df16', drug: 'phenelzine', item: 'غذاهای پر تیرامین (پنیر کهنه، سالامی، شراب قرمز، سس سویا)', severity: 'danger',
    summary: 'بحران خطرناک فشار خون',
    description: 'مهارکننده‌های MAO مانع تجزیه تیرامین می‌شوند؛ تجمع تیرامین می‌تواند فشار خون را به‌طور ناگهانی و خطرناکی بالا ببرد.',
    advice: 'در دوران مصرف این داروها، از غذاهای کهنه، تخمیرشده و فرآوری‌شده پرهیز و لیست غذایی را از پزشک یا داروساز بگیرید.' },
  { id: 'df17', drug: 'doxycycline', item: 'لبنیات (شیر، ماست، پنیر)', severity: 'caution',
    summary: 'کاهش جذب دارو',
    description: 'کلسیم موجود در لبنیات به داکسی‌سایکلین متصل شده و جذب آن از روده را به‌طور محسوسی کاهش می‌دهد.',
    advice: 'دارو را حدود ۲ ساعت قبل یا بعد از مصرف لبنیات میل کنید.' },
  { id: 'df18', drug: 'tetracycline', item: 'لبنیات (شیر، ماست، پنیر)', severity: 'caution',
    summary: 'کاهش جذب دارو',
    description: 'مانند سایر تتراسایکلین‌ها، کلسیم لبنیات جذب این آنتی‌بیوتیک را کاهش داده و اثر درمانی آن را کم می‌کند.',
    advice: 'حداقل دو ساعت فاصله بین مصرف دارو و لبنیات یا مکمل کلسیم رعایت شود.' },
  { id: 'df19', drug: 'ciprofloxacin', item: 'لبنیات و محصولات کلسیم‌دار', severity: 'caution',
    summary: 'کاهش جذب آنتی‌بیوتیک',
    description: 'کلسیم موجود در لبنیات با سیپروفلوکساسین ترکیب شده و جذب آن را به‌طور قابل‌توجهی کم می‌کند.',
    advice: 'دارو را با معده خالی و با فاصله از لبنیات یا مکمل‌های کلسیم مصرف کنید.' },
  { id: 'df20', drug: 'levothyroxine', item: 'لبنیات و مکمل کلسیم', severity: 'caution',
    summary: 'کاهش جذب داروی تیروئید',
    description: 'کلسیم می‌تواند جذب لووتیروکسین را کاهش داده و کنترل تیروئید را مختل کند.',
    advice: 'دارو را صبح ناشتا و حداقل نیم تا یک ساعت قبل از غذا یا لبنیات مصرف کنید.' },
  { id: 'df21', drug: 'levothyroxine', item: 'قهوه', severity: 'caution',
    summary: 'کاهش جذب داروی تیروئید',
    description: 'نوشیدن قهوه هم‌زمان یا خیلی نزدیک به زمان مصرف لووتیروکسین می‌تواند جذب آن را کاهش دهد.',
    advice: 'حداقل ۳۰ تا ۶۰ دقیقه بین مصرف دارو و نوشیدن قهوه فاصله بگذارید.' },
  { id: 'df22', drug: 'iron_supplement', item: 'چای و قهوه', severity: 'caution',
    summary: 'کاهش قابل‌توجه جذب آهن',
    description: 'ترکیبات موجود در چای و قهوه (تانن‌ها) به آهن متصل شده و جذب آن از روده را به‌شدت کاهش می‌دهند.',
    advice: 'مکمل آهن را با آب ساده مصرف کنید و حدود یک ساعت با چای یا قهوه فاصله بگذارید.' },
  { id: 'df23', drug: 'isotretinoin', item: 'مکمل ویتامین A', severity: 'danger',
    summary: 'خطر مسمومیت با ویتامین A',
    description: 'ایزوترتینوئین خود مشتق ویتامین A است؛ مصرف هم‌زمان مکمل ویتامین A می‌تواند علائم مسمومیت مانند سردرد شدید و آسیب کبدی ایجاد کند.',
    advice: 'در طول درمان با ایزوترتینوئین از مصرف مکمل‌های حاوی ویتامین A خودداری کنید.' },
  { id: 'df24', drug: 'aspirin', item: 'الکل', severity: 'caution',
    summary: 'افزایش خطر خونریزی و زخم معده',
    description: 'الکل و آسپرین هر دو دیواره معده را تحریک می‌کنند و ترکیب آن‌ها خطر خونریزی گوارشی را افزایش می‌دهد.',
    advice: 'مصرف الکل را در دوران استفاده منظم از آسپرین محدود کنید.' },
  { id: 'df25', drug: 'ibuprofen', item: 'الکل', severity: 'caution',
    summary: 'افزایش خطر تحریک و خونریزی معده',
    description: 'مصرف هم‌زمان NSAID و الکل احتمال زخم و خونریزی گوارشی را بالا می‌برد.',
    advice: 'در صورت مصرف مکرر ایبوپروفن، مصرف الکل را محدود کنید.' },
];

// -------------------------------------------------------------------------
// توابع کمکی
// -------------------------------------------------------------------------
export function getDrugById(id: string): DrugInfo | undefined {
  return DRUGS.find(d => d.id === id);
}

export function searchDrugs(query: string): DrugInfo[] {
  const q = query.trim();
  if (!q) return DRUGS;
  return DRUGS.filter(d =>
    d.name.includes(q) || d.aliases.some(a => a.includes(q))
  );
}

export interface DrugInteractionResult {
  id: string;
  kind: 'drug' | 'food';
  label: string; // نام داروی مقابل یا غذا/نوشیدنی
  category?: string; // دسته دارویی طرف مقابل (فقط برای kind === 'drug')
  severity: InteractionSeverity;
  summary: string;
  description: string;
  advice: string;
}

/** همه تداخلات شناخته‌شده (دارو و غذا) برای یک داروی مشخص را برمی‌گرداند. */
export function getInteractionsForDrug(drugId: string): DrugInteractionResult[] {
  const results: DrugInteractionResult[] = [];

  DRUG_DRUG_INTERACTIONS.forEach(item => {
    if (item.a === drugId || item.b === drugId) {
      const otherId = item.a === drugId ? item.b : item.a;
      const other = getDrugById(otherId);
      results.push({
        id: item.id,
        kind: 'drug',
        label: other?.name ?? otherId,
        category: other?.category,
        severity: item.severity,
        summary: item.summary,
        description: item.description,
        advice: item.advice
      });
    }
  });

  DRUG_FOOD_INTERACTIONS.forEach(item => {
    if (item.drug === drugId) {
      results.push({
        id: item.id,
        kind: 'food',
        label: item.item,
        severity: item.severity,
        summary: item.summary,
        description: item.description,
        advice: item.advice
      });
    }
  });

  // خطرناک‌ها همیشه اول نمایش داده شوند
  return results.sort((x, y) => (x.severity === y.severity ? 0 : x.severity === 'danger' ? -1 : 1));
}

/** فقط شناسه داروهایی که حداقل یک تداخل ثبت‌شده دارند (برای فیلتر لیست انتخاب دارو). */
export const DRUG_IDS_WITH_INTERACTIONS = new Set<string>([
  ...DRUG_DRUG_INTERACTIONS.flatMap(i => [i.a, i.b]),
  ...DRUG_FOOD_INTERACTIONS.map(i => i.drug)
]);

export const TOTAL_INTERACTIONS_COUNT = DRUG_DRUG_INTERACTIONS.length + DRUG_FOOD_INTERACTIONS.length;
export const DANGER_INTERACTIONS_COUNT =
  DRUG_DRUG_INTERACTIONS.filter(i => i.severity === 'danger').length +
  DRUG_FOOD_INTERACTIONS.filter(i => i.severity === 'danger').length;
