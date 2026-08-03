/**
 * دیتاست اسامی دارو (فارسی + انگلیسی/لاتین) برای پیشنهاد خودکار (autocomplete)
 * در فیلد «نام دارو» ویزارد افزودن دارو.
 *
 * ⚠️ منبع و محدودیت‌های این فایل:
 * این فهرست بر پایه‌ی جست‌وجوی وب در منابع عمومی (از جمله گزارش‌های خبری سازمان غذا و
 * دارو درباره‌ی پرمصرف‌ترین/پرفروش‌ترین داروهای کشور، فهرست‌های دارویی دانشگاه‌های علوم
 * پزشکی و مقالات دارویی معتبر فارسی) و دانش عمومی دارویی (عمدتاً برای تکمیل معادل
 * انگلیسی/لاتین نام‌های ژنریک شناخته‌شده‌ی جهانی) گردآوری شده است. پایگاه جست‌وجوی رسمی و
 * کامل سازمان غذا و دارو (IRC/irc.fda.gov.ir) به‌صورت خودکار در دسترس نبود (دسترسی
 * رباتیک به آن مسدود است)، بنابراین این فهرست یک زیرمجموعه‌ی گزیده و پرکاربرد از داروهای
 * رایج در ایران است، نه رونوشت مستقیم و کامل فهرست رسمی کشور.
 *
 * ‼️ پیش از استفاده در محصول تجاری، این فهرست باید توسط یک داروساز یا تکنسین داروخانه
 * بازبینی، اصلاح و در صورت نیاز تکمیل شود (نام‌های تجاری متعدد هر ژنریک، دوزها، و
 * به‌روزرسانی‌های فهرست رسمی کشور در نظر گرفته نشده‌اند). این فایل صرفاً برای کمک به
 * تایپ سریع‌تر و کاهش خطای تایپی است و نباید به‌عنوان مرجع دارویی یا پزشکی تلقی شود.
 *
 * فیلد `use` (کاربرد اصلی/دسته‌ی دارویی) برای هر رکورد — با همان الگوی فیلد category
 * در src/data/interactionsData.ts — بر اساس طبقه‌بندی دارویی عمومی و شناخته‌شده (نه
 * منبع اختصاصی) تکمیل شده و صرفاً یک برچسب خلاصه‌ی آموزشی است؛ این فیلد هم باید در
 * بازبینی داروساز/تکنسین داروخانه پیش از انتشار نهایی بررسی و در صورت نیاز اصلاح شود.
 *
 * این فایل کاملاً استاتیک است و هیچ فراخوانی شبکه‌ای در زمان اجرا ندارد؛ همراه با اپ
 * به‌صورت آفلاین حمل می‌شود.
 */

import { normalizePersianText } from '../utils/persian';

// نرمال‌سازی متن فارسی (normalizePersianText) اکنون در src/utils/persian.ts قرار دارد
// تا هم این فایل و هم src/data/interactionsData.ts از یک نسخه‌ی مشترک استفاده کنند.
// این export مجدد صرفاً برای سازگاری با کدهای قبلی است که مستقیماً از همین فایل
// import می‌کردند.
export { normalizePersianText };

export interface MedicationNameEntry {
  /** نام فارسی دارو (ژنریک یا نام تجاری رایج) */
  fa: string;
  /** معادل انگلیسی/لاتین (نام ژنریک بین‌المللی یا نام تجاری) */
  en: string;
  /**
   * کاربرد اصلی/دسته‌ی دارویی به‌صورت خلاصه (مثلاً «کاهنده کلسترول (استاتین)»)،
   * با همان الگوی فیلد category در src/data/interactionsData.ts، برای نمایش زیر
   * نام دارو در لیست پیشنهادها.
   */
  use: string;
}

const PERSIAN_CHAR_REGEX = /[\u0600-\u06FF]/;

// -----------------------------------------------------------------------------
// دیتاست اسامی دارو — دسته‌بندی شده صرفاً برای خوانایی و نگهداری کد
// -----------------------------------------------------------------------------

export const MEDICATION_NAMES: MedicationNameEntry[] = [
  // ===== مسکن‌ها، تب‌برها و ضدالتهاب‌ها =====
  { fa: 'استامینوفن', en: 'Acetaminophen', use: 'مسکن و تب‌بر' },
  { fa: 'استامینوفن کدئین', en: 'Acetaminophen + Codeine', use: 'مسکن قوی (استامینوفن + کدئین)' },
  { fa: 'استامینوفن کافئین ایبوپروفن', en: 'Acetaminophen + Caffeine + Ibuprofen', use: 'مسکن ترکیبی (سردرد و دردهای خفیف)' },
  { fa: 'نووافن', en: 'Novafen', use: 'مسکن ترکیبی (سردرد و دردهای خفیف)' },
  { fa: 'ژلوفن', en: 'Jelfen', use: 'مسکن و ضدالتهاب (ایبوپروفن)' },
  { fa: 'بروفن', en: 'Brufen', use: 'مسکن و ضدالتهاب (ایبوپروفن)' },
  { fa: 'تایلنول', en: 'Tylenol', use: 'مسکن و تب‌بر (استامینوفن)' },
  { fa: 'تایلوفن', en: 'Tylophen', use: 'تب‌بر کودکان (استامینوفن)' },
  { fa: 'ولوتیل', en: 'Velotyl', use: 'تب‌بر کودکان (استامینوفن)' },
  { fa: 'پاراکید', en: 'Parakid', use: 'تب‌بر کودکان (استامینوفن)' },
  { fa: 'پاراتل', en: 'Paratel', use: 'تب‌بر و مسکن کودکان (استامینوفن)' },
  { fa: 'ایبوپروفن', en: 'Ibuprofen', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'دیکلوفناک', en: 'Diclofenac', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'ناپروکسن', en: 'Naproxen', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'ملوکسیکام', en: 'Meloxicam', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'پیروکسیکام', en: 'Piroxicam', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'آسپرین', en: 'Aspirin', use: 'مسکن و ضدپلاکت (پیشگیری از لخته)' },
  { fa: 'ایندومتاسین', en: 'Indomethacin', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'سلکوکسیب', en: 'Celecoxib', use: 'مسکن ضدالتهاب (کم‌عارضه گوارشی)' },
  { fa: 'ترامادول', en: 'Tramadol', use: 'مسکن اپیوئیدی' },
  { fa: 'مورفین', en: 'Morphine', use: 'مسکن اپیوئیدی قوی' },
  { fa: 'کدئین', en: 'Codeine', use: 'مسکن اپیوئیدی / ضدسرفه' },
  { fa: 'گاباپنتین', en: 'Gabapentin', use: 'ضددرد عصبی' },
  { fa: 'پره‌گابالین', en: 'Pregabalin', use: 'ضددرد عصبی' },
  { fa: 'کتوپروفن', en: 'Ketoprofen', use: 'مسکن ضدالتهاب (NSAID)' },
  { fa: 'مفنامیک اسید', en: 'Mefenamic Acid', use: 'مسکن (دردهای قاعدگی و التهاب خفیف)' },
  { fa: 'متادون', en: 'Methadone', use: 'جایگزین اعتیاد / مسکن اپیوئیدی' },
  { fa: 'فنتانیل', en: 'Fentanyl', use: 'مسکن اپیوئیدی قوی (چسب/تزریق)' },
  { fa: 'اکسی‌کدون', en: 'Oxycodone', use: 'مسکن اپیوئیدی قوی' },
  { fa: 'سوماتریپتان', en: 'Sumatriptan', use: 'داروی حمله میگرن' },

  // ===== آنتی‌بیوتیک‌ها =====
  { fa: 'آموکسی‌سیلین', en: 'Amoxicillin', use: 'آنتی‌بیوتیک (پنی‌سیلین)' },
  { fa: 'فاراموکس', en: 'Faramox', use: 'آنتی‌بیوتیک کودکان (آموکسی‌سیلین)' },
  { fa: 'آموکسی‌سیلین کلاوولانیک اسید', en: 'Amoxicillin/Clavulanic Acid (Co-amoxiclav)', use: 'آنتی‌بیوتیک وسیع‌الطیف' },
  { fa: 'آگمنتین', en: 'Augmentin', use: 'آنتی‌بیوتیک وسیع‌الطیف' },
  { fa: 'سفالکسین', en: 'Cephalexin', use: 'آنتی‌بیوتیک (سفالوسپورین)' },
  { fa: 'سفیکسیم', en: 'Cefixime', use: 'آنتی‌بیوتیک (سفالوسپورین)' },
  { fa: 'سفتریاکسون', en: 'Ceftriaxone', use: 'آنتی‌بیوتیک تزریقی (سفالوسپورین)' },
  { fa: 'سفازولین', en: 'Cefazolin', use: 'آنتی‌بیوتیک تزریقی (سفالوسپورین)' },
  { fa: 'سفوروکسیم', en: 'Cefuroxime', use: 'آنتی‌بیوتیک (سفالوسپورین)' },
  { fa: 'سفدینیر', en: 'Cefdinir', use: 'آنتی‌بیوتیک (سفالوسپورین)' },
  { fa: 'سفپودوکسیم', en: 'Cefpodoxime', use: 'آنتی‌بیوتیک (سفالوسپورین)' },
  { fa: 'آزیترومایسین', en: 'Azithromycin', use: 'آنتی‌بیوتیک (ماکرولید)' },
  { fa: 'زیترومکس', en: 'Zithromax', use: 'آنتی‌بیوتیک (ماکرولید)' },
  { fa: 'اریترومایسین', en: 'Erythromycin', use: 'آنتی‌بیوتیک (ماکرولید)' },
  { fa: 'کلاریترومایسین', en: 'Clarithromycin', use: 'آنتی‌بیوتیک (ماکرولید)' },
  { fa: 'سیپروفلوکساسین', en: 'Ciprofloxacin', use: 'آنتی‌بیوتیک (کینولون)' },
  { fa: 'لووفلوکساسین', en: 'Levofloxacin', use: 'آنتی‌بیوتیک (کینولون)' },
  { fa: 'داکسی‌سایکلین', en: 'Doxycycline', use: 'آنتی‌بیوتیک (تتراسایکلین)' },
  { fa: 'تتراسایکلین', en: 'Tetracycline', use: 'آنتی‌بیوتیک' },
  { fa: 'مترونیدازول', en: 'Metronidazole', use: 'آنتی‌بیوتیک / ضدانگل' },
  { fa: 'کلیندامایسین', en: 'Clindamycin', use: 'آنتی‌بیوتیک' },
  { fa: 'جنتامایسین', en: 'Gentamicin', use: 'آنتی‌بیوتیک تزریقی (آمینوگلیکوزید)' },
  { fa: 'ونکومایسین', en: 'Vancomycin', use: 'آنتی‌بیوتیک تزریقی قوی' },
  { fa: 'پنی‌سیلین', en: 'Penicillin', use: 'آنتی‌بیوتیک' },
  { fa: 'آمپی‌سیلین', en: 'Ampicillin', use: 'آنتی‌بیوتیک' },
  { fa: 'اگزاسیلین', en: 'Oxacillin', use: 'آنتی‌بیوتیک' },
  { fa: 'کلوگزاسیلین', en: 'Cloxacillin', use: 'آنتی‌بیوتیک' },
  { fa: 'تری‌متوپریم سولفامتوکسازول', en: 'Trimethoprim/Sulfamethoxazole (Co-trimoxazole)', use: 'آنتی‌بیوتیک عفونت ادراری' },
  { fa: 'نیتروفورانتوئین', en: 'Nitrofurantoin', use: 'آنتی‌بیوتیک عفونت ادراری' },
  { fa: 'ریفامپین', en: 'Rifampin', use: 'آنتی‌بیوتیک ضدسل' },
  { fa: 'ایزونیازید', en: 'Isoniazid', use: 'آنتی‌بیوتیک ضدسل' },
  { fa: 'کلرامفنیکل', en: 'Chloramphenicol', use: 'آنتی‌بیوتیک' },
  { fa: 'لینزولید', en: 'Linezolid', use: 'آنتی‌بیوتیک قوی' },
  { fa: 'مروپنم', en: 'Meropenem', use: 'آنتی‌بیوتیک تزریقی قوی' },
  { fa: 'ایمی‌پنم', en: 'Imipenem', use: 'آنتی‌بیوتیک تزریقی قوی' },

  // ===== ضدقارچ و ضدویروس =====
  { fa: 'فلوکونازول', en: 'Fluconazole', use: 'ضدقارچ' },
  { fa: 'کتوکونازول', en: 'Ketoconazole', use: 'ضدقارچ' },
  { fa: 'ایتراکونازول', en: 'Itraconazole', use: 'ضدقارچ' },
  { fa: 'نیستاتین', en: 'Nystatin', use: 'ضدقارچ موضعی/دهانی' },
  { fa: 'آسیکلوویر', en: 'Acyclovir', use: 'ضدویروس (تبخال)' },
  { fa: 'والاسیکلوویر', en: 'Valacyclovir', use: 'ضدویروس (تبخال/زونا)' },
  { fa: 'اوسلتامیویر', en: 'Oseltamivir', use: 'ضدویروس آنفلوانزا' },

  // ===== ضدانگل =====
  { fa: 'آلبندازول', en: 'Albendazole', use: 'ضدانگل روده' },
  { fa: 'مبندازول', en: 'Mebendazole', use: 'ضدانگل روده (کرم)' },
  { fa: 'پیرانتل', en: 'Pyrantel', use: 'ضدانگل روده (کرم)' },
  { fa: 'کلروکین', en: 'Chloroquine', use: 'ضدمالاریا' },
  { fa: 'هیدروکسی‌کلروکین', en: 'Hydroxychloroquine', use: 'ضدمالاریا/روماتیسم' },

  // ===== قلب و عروق و فشار خون =====
  { fa: 'آتورواستاتین', en: 'Atorvastatin', use: 'کاهنده کلسترول (استاتین)' },
  { fa: 'روزوواستاتین', en: 'Rosuvastatin', use: 'کاهنده کلسترول (استاتین)' },
  { fa: 'سیمواستاتین', en: 'Simvastatin', use: 'کاهنده کلسترول (استاتین)' },
  { fa: 'لوزارتان', en: 'Losartan', use: 'داروی فشار خون (ARB)' },
  { fa: 'والزارتان', en: 'Valsartan', use: 'داروی فشار خون (ARB)' },
  { fa: 'تلمیسارتان', en: 'Telmisartan', use: 'داروی فشار خون (ARB)' },
  { fa: 'ایربسارتان', en: 'Irbesartan', use: 'داروی فشار خون (ARB)' },
  { fa: 'آملودیپین', en: 'Amlodipine', use: 'داروی فشار خون (مسدودکننده کانال کلسیم)' },
  { fa: 'متوپرولول', en: 'Metoprolol', use: 'داروی فشار خون و قلب (بتابلاکر)' },
  { fa: 'پروپرانولول', en: 'Propranolol', use: 'بتابلاکر (فشار خون/اضطراب/میگرن)' },
  { fa: 'آتنولول', en: 'Atenolol', use: 'داروی فشار خون و قلب (بتابلاکر)' },
  { fa: 'کارودیلول', en: 'Carvedilol', use: 'داروی فشار خون و نارسایی قلب (بتابلاکر)' },
  { fa: 'بیزوپرولول', en: 'Bisoprolol', use: 'داروی فشار خون و قلب (بتابلاکر)' },
  { fa: 'کاپتوپریل', en: 'Captopril', use: 'داروی فشار خون (ACE inhibitor)' },
  { fa: 'انالاپریل', en: 'Enalapril', use: 'داروی فشار خون (ACE inhibitor)' },
  { fa: 'لیزینوپریل', en: 'Lisinopril', use: 'داروی فشار خون (ACE inhibitor)' },
  { fa: 'هیدروکلروتیازید', en: 'Hydrochlorothiazide', use: 'دیورتیک (فشار خون)' },
  { fa: 'فوروزماید', en: 'Furosemide', use: 'دیورتیک قوی' },
  { fa: 'اسپیرونولاکتون', en: 'Spironolactone', use: 'دیورتیک نگه‌دارنده پتاسیم' },
  { fa: 'دیگوکسین', en: 'Digoxin', use: 'داروی قلبی (نارسایی قلب/آریتمی)' },
  { fa: 'وارفارین', en: 'Warfarin', use: 'ضدانعقاد خون' },
  { fa: 'ادالت', en: 'Adalat (Nifedipine)', use: 'داروی فشار خون (نیفدیپین)' },
  { fa: 'ادالت کلد', en: 'Adalat Cold', use: 'داروی فشار خون (نیفدیپین، آهسته‌رهش)' },
  { fa: 'نیفدیپین', en: 'Nifedipine', use: 'داروی فشار خون (مسدودکننده کانال کلسیم)' },
  { fa: 'دیلتیازم', en: 'Diltiazem', use: 'داروی فشار خون و قلب (مسدودکننده کانال کلسیم)' },
  { fa: 'وراپامیل', en: 'Verapamil', use: 'داروی فشار خون و قلب (مسدودکننده کانال کلسیم)' },
  { fa: 'ایزوسورباید دی نیترات', en: 'Isosorbide Dinitrate', use: 'گشادکننده عروق قلب (آنژین صدری)' },
  { fa: 'ایزوسورباید مونونیترات', en: 'Isosorbide Mononitrate', use: 'گشادکننده عروق قلب (آنژین صدری)' },
  { fa: 'کلوپیدوگرل', en: 'Clopidogrel', use: 'ضدپلاکت (پیشگیری از لخته)' },
  { fa: 'پلاویکس', en: 'Plavix', use: 'ضدپلاکت (کلوپیدوگرل)' },
  { fa: 'تری‌متازیدین', en: 'Trimetazidine', use: 'داروی آنژین قلبی' },
  { fa: 'کلونیدین', en: 'Clonidine', use: 'داروی فشار خون' },
  { fa: 'متیل‌دوپا', en: 'Methyldopa', use: 'داروی فشار خون (مناسب بارداری)' },
  { fa: 'پروپافنون', en: 'Propafenone', use: 'ضدآریتمی قلب' },
  { fa: 'آمیودارون', en: 'Amiodarone', use: 'ضدآریتمی قلب' },
  { fa: 'هیدرالازین', en: 'Hydralazine', use: 'داروی فشار خون' },
  { fa: 'اینداپامید', en: 'Indapamide', use: 'دیورتیک (فشار خون)' },
  { fa: 'انوکساپارین', en: 'Enoxaparin', use: 'ضدانعقاد خون تزریقی' },
  { fa: 'کلگزان', en: 'Clexane', use: 'ضدانعقاد خون تزریقی (انوکساپارین)' },
  { fa: 'هپارین', en: 'Heparin', use: 'ضدانعقاد خون تزریقی' },

  // ===== دیابت =====
  { fa: 'متفورمین', en: 'Metformin', use: 'داروی دیابت (کاهنده قند خون)' },
  { fa: 'گلی‌بن‌کلامید', en: 'Glibenclamide (Glyburide)', use: 'داروی دیابت (سولفونیل‌اوره)' },
  { fa: 'گلی‌کلازید', en: 'Gliclazide', use: 'داروی دیابت (سولفونیل‌اوره)' },
  { fa: 'گلی‌پیزید', en: 'Glipizide', use: 'داروی دیابت (سولفونیل‌اوره)' },
  { fa: 'پیوگلیتازون', en: 'Pioglitazone', use: 'داروی دیابت' },
  { fa: 'سیتاگلیپتین', en: 'Sitagliptin', use: 'داروی دیابت' },
  { fa: 'ویلداگلیپتین', en: 'Vildagliptin', use: 'داروی دیابت' },
  { fa: 'اکاربوز', en: 'Acarbose', use: 'داروی دیابت' },
  { fa: 'رپاگلینید', en: 'Repaglinide', use: 'داروی دیابت' },
  { fa: 'امپاگلیفلوزین', en: 'Empagliflozin', use: 'داروی دیابت (SGLT2 inhibitor)' },
  { fa: 'داپاگلیفلوزین', en: 'Dapagliflozin', use: 'داروی دیابت (SGLT2 inhibitor)' },
  { fa: 'انسولین رگولار', en: 'Regular Insulin', use: 'انسولین کوتاه‌اثر (دیابت)' },
  { fa: 'انسولین ان‌پی‌اچ', en: 'NPH Insulin', use: 'انسولین میان‌اثر (دیابت)' },
  { fa: 'انسولین گلارژین', en: 'Insulin Glargine', use: 'انسولین طولانی‌اثر (دیابت)' },
  { fa: 'لانتوس', en: 'Lantus', use: 'انسولین طولانی‌اثر (دیابت)' },

  // ===== گوارش =====
  { fa: 'امپرازول', en: 'Omeprazole', use: 'کاهنده اسید معده (PPI)' },
  { fa: 'پنتوپرازول', en: 'Pantoprazole', use: 'کاهنده اسید معده (PPI)' },
  { fa: 'رابپرازول', en: 'Rabeprazole', use: 'کاهنده اسید معده (PPI)' },
  { fa: 'لانزوپرازول', en: 'Lansoprazole', use: 'کاهنده اسید معده (PPI)' },
  { fa: 'رانیتیدین', en: 'Ranitidine', use: 'کاهنده اسید معده' },
  { fa: 'فاموتیدین', en: 'Famotidine', use: 'کاهنده اسید معده' },
  { fa: 'سایمتیدین', en: 'Cimetidine', use: 'کاهنده اسید معده' },
  { fa: 'گاویسکون', en: 'Gaviscon', use: 'ضد رفلاکس و سوزش سردل' },
  { fa: 'دومپریدون', en: 'Domperidone', use: 'ضدتهوع و تسریع تخلیه معده' },
  { fa: 'متوکلوپرامید', en: 'Metoclopramide', use: 'ضدتهوع و تسریع تخلیه معده' },
  { fa: 'اندانسترون', en: 'Ondansetron', use: 'ضدتهوع قوی' },
  { fa: 'لوپرامید', en: 'Loperamide', use: 'ضداسهال' },
  { fa: 'بیسموت ساب سالیسیلات', en: 'Bismuth Subsalicylate', use: 'ضداسهال و ناراحتی معده' },
  { fa: 'لاکتولوز', en: 'Lactulose', use: 'ملین (یبوست)' },
  { fa: 'بیزاکودیل', en: 'Bisacodyl', use: 'ملین (یبوست)' },
  { fa: 'سنا', en: 'Senna', use: 'ملین گیاهی (یبوست)' },
  { fa: 'مزالازین', en: 'Mesalamine', use: 'داروی کولیت/بیماری التهابی روده' },
  { fa: 'هیوسین', en: 'Hyoscine (Buscopan)', use: 'ضداسپاسم روده (دل‌درد)' },
  { fa: 'بوسکوپان', en: 'Buscopan', use: 'ضداسپاسم روده (هیوسین)' },
  { fa: 'سایمتیکون', en: 'Simethicone', use: 'ضدنفخ' },
  { fa: 'سولفات منیزیم', en: 'Magnesium Sulfate', use: 'ملین/مکمل منیزیم' },
  { fa: 'اوآرسی', en: 'ORS (Oral Rehydration Salts)', use: 'جبران آب و املاح (اسهال)' },
  { fa: 'مبورین', en: 'Mebeverine', use: 'ضداسپاسم روده (سندرم روده تحریک‌پذیر)' },
  { fa: 'دیفنوکسیلات آتروپین', en: 'Diphenoxylate/Atropine (Lomotil)', use: 'ضداسهال' },
  { fa: 'لاموتیل', en: 'Lomotil', use: 'ضداسهال (دیفنوکسیلات)' },

  // ===== سرماخوردگی، آلرژی و دستگاه تنفسی =====
  { fa: 'کلرفنیرامین', en: 'Chlorpheniramine', use: 'آنتی‌هیستامین (آلرژی)' },
  { fa: 'ستیریزین', en: 'Cetirizine', use: 'آنتی‌هیستامین (آلرژی)' },
  { fa: 'لوراتادین', en: 'Loratadine', use: 'آنتی‌هیستامین (آلرژی، بدون خواب‌آلودگی)' },
  { fa: 'فکسوفنادین', en: 'Fexofenadine', use: 'آنتی‌هیستامین (آلرژی، بدون خواب‌آلودگی)' },
  { fa: 'دسلوراتادین', en: 'Desloratadine', use: 'آنتی‌هیستامین (آلرژی)' },
  { fa: 'دیفن‌هیدرامین', en: 'Diphenhydramine', use: 'آنتی‌هیستامین / خواب‌آور خفیف' },
  { fa: 'هیدروکسی‌زین', en: 'Hydroxyzine', use: 'آنتی‌هیستامین و ضداضطراب خفیف' },
  { fa: 'دیمتیندن', en: 'Dimetindene (Fenistil)', use: 'آنتی‌هیستامین کودکان' },
  { fa: 'فنیستیل', en: 'Fenistil', use: 'آنتی‌هیستامین کودکان (دیمتیندن)' },
  { fa: 'پسودوافدرین', en: 'Pseudoephedrine', use: 'ضداحتقان بینی' },
  { fa: 'دکسترومتورفان', en: 'Dextromethorphan', use: 'ضدسرفه خشک' },
  { fa: 'گایافنزین', en: 'Guaifenesin', use: 'خلط‌آور (سرفه)' },
  { fa: 'استیل‌سیستئین', en: 'Acetylcysteine', use: 'رقیق‌کننده خلط' },
  { fa: 'برم‌هگزین', en: 'Bromhexine', use: 'خلط‌آور (سرفه)' },
  { fa: 'آمبروکسول', en: 'Ambroxol', use: 'خلط‌آور (سرفه)' },
  { fa: 'سالبوتامول', en: 'Salbutamol', use: 'گشادکننده برونش (آسم)' },
  { fa: 'ونتولین', en: 'Ventolin', use: 'گشادکننده برونش (آسم/سالبوتامول)' },
  { fa: 'سالمترول', en: 'Salmeterol', use: 'گشادکننده برونش طولانی‌اثر (آسم)' },
  { fa: 'بودزوناید', en: 'Budesonide', use: 'کورتیکواستروئید استنشاقی (آسم)' },
  { fa: 'فلوتیکازون', en: 'Fluticasone', use: 'کورتیکواستروئید استنشاقی (آسم)' },
  { fa: 'ایپراتروپیوم', en: 'Ipratropium', use: 'گشادکننده برونش (COPD)' },
  { fa: 'تئوفیلین', en: 'Theophylline', use: 'گشادکننده برونش (آسم/COPD)' },
  { fa: 'مونته‌لوکاست', en: 'Montelukast', use: 'پیشگیری از آسم و آلرژی فصلی' },
  { fa: 'اکسی‌متازولین', en: 'Oxymetazoline', use: 'قطره/اسپری ضداحتقان بینی' },
  { fa: 'افرین', en: 'Afrin', use: 'اسپری ضداحتقان بینی' },
  { fa: 'تری‌پرولیدین', en: 'Triprolidine', use: 'آنتی‌هیستامین سرماخوردگی' },
  { fa: 'اسپری آب دریا', en: 'Saline Nasal Spray', use: 'شست‌وشوی بینی (احتقان)' },
  { fa: 'سرم نمکی', en: 'Normal Saline', use: 'شست‌وشو و رقیق‌سازی (بینی/تنفسی)' },
  { fa: 'کرومولین سدیم', en: 'Cromolyn Sodium', use: 'پیشگیری از آلرژی (چشم/بینی)' },

  // ===== پوست (موضعی) =====
  { fa: 'هیدروکورتیزون', en: 'Hydrocortisone', use: 'کورتیکواستروئید موضعی (خارش/التهاب پوست)' },
  { fa: 'بتامتازون', en: 'Betamethasone', use: 'کورتیکواستروئید موضعی قوی' },
  { fa: 'کلوبتازول', en: 'Clobetasol', use: 'کورتیکواستروئید موضعی بسیار قوی' },
  { fa: 'موپیروسین', en: 'Mupirocin', use: 'آنتی‌بیوتیک موضعی پوست' },
  { fa: 'فوسیدیک اسید', en: 'Fusidic Acid', use: 'آنتی‌بیوتیک موضعی پوست' },
  { fa: 'کلوتریمازول', en: 'Clotrimazole', use: 'ضدقارچ موضعی' },
  { fa: 'میکونازول', en: 'Miconazole', use: 'ضدقارچ موضعی' },
  { fa: 'ترکونازول', en: 'Terconazole', use: 'ضدقارچ موضعی (زنان)' },
  { fa: 'پرمترین', en: 'Permethrin', use: 'ضدشپش و گال' },
  { fa: 'کالامین', en: 'Calamine', use: 'آرام‌بخش پوست (خارش/آفتاب‌سوختگی)' },
  { fa: 'زینک اکساید', en: 'Zinc Oxide', use: 'محافظ پوست (سوختگی/کهنه‌گی)' },
  { fa: 'وازلین', en: 'Petroleum Jelly', use: 'نرم‌کننده و محافظ پوست' },
  { fa: 'بنزوئیل پروکسید', en: 'Benzoyl Peroxide', use: 'داروی آکنه' },
  { fa: 'ترتینوئین', en: 'Tretinoin', use: 'داروی آکنه/ضدچروک' },
  { fa: 'آداپالن', en: 'Adapalene', use: 'داروی آکنه' },
  { fa: 'سالیسیلیک اسید', en: 'Salicylic Acid', use: 'لایه‌بردار پوست (آکنه/میخچه)' },
  { fa: 'شامپو کتوکونازول', en: 'Ketoconazole Shampoo', use: 'ضدشوره (ضدقارچ)' },
  { fa: 'سیلور سولفادیازین', en: 'Silver Sulfadiazine', use: 'پماد سوختگی (ضدعفونی)' },
  { fa: 'لیدوکائین', en: 'Lidocaine', use: 'بی‌حس‌کننده موضعی' },
  { fa: 'بنزوکائین', en: 'Benzocaine', use: 'بی‌حس‌کننده موضعی (دهان/گلو)' },

  // ===== چشم و گوش =====
  { fa: 'قطره چشمی کلرامفنیکل', en: 'Chloramphenicol Eye Drop', use: 'آنتی‌بیوتیک چشمی' },
  { fa: 'پماد چشمی تتراسایکلین', en: 'Tetracycline Eye Ointment', use: 'آنتی‌بیوتیک چشمی' },
  { fa: 'قطره چشمی تیمولول', en: 'Timolol Eye Drop', use: 'داروی گلوکوم (فشار چشم)' },
  { fa: 'قطره چشمی پیلوکارپین', en: 'Pilocarpine Eye Drop', use: 'داروی گلوکوم (فشار چشم)' },
  { fa: 'قطره اشک مصنوعی', en: 'Artificial Tears', use: 'رطوبت‌رسان چشم خشک' },
  { fa: 'قطره چشمی سیپروفلوکساسین', en: 'Ciprofloxacin Eye Drop', use: 'آنتی‌بیوتیک چشمی' },
  { fa: 'قطره چشمی دگزامتازون', en: 'Dexamethasone Eye Drop', use: 'ضدالتهاب چشمی' },
  { fa: 'قطره چشمی اولوپاتادین', en: 'Olopatadine Eye Drop', use: 'ضدآلرژی چشمی' },
  { fa: 'قطره چشمی لاتانوپروست', en: 'Latanoprost Eye Drop', use: 'داروی گلوکوم (فشار چشم)' },
  { fa: 'قطره گوش سیپروفلوکساسین', en: 'Ciprofloxacin Ear Drop', use: 'آنتی‌بیوتیک گوش' },
  { fa: 'قطره باز کننده جرم گوش', en: 'Ceruminolytic Ear Drop', use: 'نرم‌کننده جرم گوش' },

  // ===== اعصاب و روان =====
  { fa: 'سرترالین', en: 'Sertraline', use: 'ضدافسردگی (SSRI)' },
  { fa: 'فلوکستین', en: 'Fluoxetine', use: 'ضدافسردگی (SSRI)' },
  { fa: 'سیتالوپرام', en: 'Citalopram', use: 'ضدافسردگی (SSRI)' },
  { fa: 'اس‌سیتالوپرام', en: 'Escitalopram', use: 'ضدافسردگی (SSRI)' },
  { fa: 'ونلافاکسین', en: 'Venlafaxine', use: 'ضدافسردگی (SNRI)' },
  { fa: 'بوپروپیون', en: 'Bupropion', use: 'ضدافسردگی / ترک سیگار' },
  { fa: 'میرتازاپین', en: 'Mirtazapine', use: 'ضدافسردگی (کمک به خواب/اشتها)' },
  { fa: 'آمی‌تریپتیلین', en: 'Amitriptyline', use: 'ضدافسردگی سه‌حلقه‌ای / ضددرد عصبی' },
  { fa: 'کلومیپرامین', en: 'Clomipramine', use: 'ضدافسردگی سه‌حلقه‌ای (وسواس)' },
  { fa: 'دیازپام', en: 'Diazepam', use: 'آرام‌بخش (بنزودیازپین)' },
  { fa: 'لورازپام', en: 'Lorazepam', use: 'آرام‌بخش (بنزودیازپین)' },
  { fa: 'آلپرازولام', en: 'Alprazolam', use: 'آرام‌بخش (بنزودیازپین)' },
  { fa: 'کلونازپام', en: 'Clonazepam', use: 'آرام‌بخش / ضدتشنج (بنزودیازپین)' },
  { fa: 'کلردیازپوکساید', en: 'Chlordiazepoxide', use: 'آرام‌بخش (بنزودیازپین)' },
  { fa: 'زولپیدم', en: 'Zolpidem', use: 'قرص خواب' },
  { fa: 'ریسپریدون', en: 'Risperidone', use: 'ضدروان‌پریشی' },
  { fa: 'الانزاپین', en: 'Olanzapine', use: 'ضدروان‌پریشی' },
  { fa: 'کوئتیاپین', en: 'Quetiapine', use: 'ضدروان‌پریشی / تثبیت خلق' },
  { fa: 'هالوپریدول', en: 'Haloperidol', use: 'ضدروان‌پریشی' },
  { fa: 'لیتیوم کربنات', en: 'Lithium Carbonate', use: 'تثبیت‌کننده خلق (اختلال دوقطبی)' },
  { fa: 'والپروات سدیم', en: 'Sodium Valproate', use: 'ضدتشنج / تثبیت‌کننده خلق' },
  { fa: 'کاربامازپین', en: 'Carbamazepine', use: 'ضدتشنج / تثبیت‌کننده خلق' },
  { fa: 'لاموتریژین', en: 'Lamotrigine', use: 'ضدتشنج / تثبیت‌کننده خلق' },
  { fa: 'لوتیراستام', en: 'Levetiracetam', use: 'ضدتشنج (صرع)' },
  { fa: 'فنی‌توئین', en: 'Phenytoin', use: 'ضدتشنج (صرع)' },
  { fa: 'بیپریدن', en: 'Biperiden', use: 'کنترل عوارض حرکتی داروهای روان‌پزشکی' },
  { fa: 'بوسپیرون', en: 'Buspirone', use: 'ضداضطراب (غیر بنزودیازپین)' },
  { fa: 'متیل‌فنیدات', en: 'Methylphenidate', use: 'داروی بیش‌فعالی (ADHD)' },
  { fa: 'ریتالین', en: 'Ritalin', use: 'داروی بیش‌فعالی (متیل‌فنیدات)' },
  { fa: 'بتاهیستین', en: 'Betahistine', use: 'داروی سرگیجه (ورتیگو)' },
  { fa: 'سیناریزین', en: 'Cinnarizine', use: 'داروی سرگیجه و تهوع حرکتی' },
  { fa: 'دیمن‌هیدرینات', en: 'Dimenhydrinate', use: 'ضدتهوع سفر (تهوع حرکتی)' },
  { fa: 'دراماین', en: 'Dramamine', use: 'ضدتهوع سفر (دیمن‌هیدرینات)' },
  { fa: 'ملاتونین', en: 'Melatonin', use: 'کمک به خواب (مکمل)' },
  { fa: 'تیزانیدین', en: 'Tizanidine', use: 'شل‌کننده عضله' },
  { fa: 'باکلوفن', en: 'Baclofen', use: 'شل‌کننده عضله' },
  { fa: 'سیکلوبنزاپرین', en: 'Cyclobenzaprine', use: 'شل‌کننده عضله' },

  // ===== ویتامین‌ها و مکمل‌ها =====
  { fa: 'ویتامین د۳', en: 'Vitamin D3 (Cholecalciferol)', use: 'مکمل ویتامین D' },
  { fa: 'ویتامین ث', en: 'Vitamin C', use: 'مکمل ویتامین C' },
  { fa: 'ویتامین ب کمپلکس', en: 'Vitamin B Complex', use: 'مکمل ویتامین‌های گروه B' },
  { fa: 'ویتامین ب۱۲', en: 'Vitamin B12 (Cyanocobalamin)', use: 'مکمل ویتامین B12 (کم‌خونی/اعصاب)' },
  { fa: 'اسید فولیک', en: 'Folic Acid', use: 'مکمل بارداری / کم‌خونی' },
  { fa: 'کلسیم دی', en: 'Calcium D', use: 'مکمل کلسیم و ویتامین D (استخوان)' },
  { fa: 'آهن (فروس سولفات)', en: 'Ferrous Sulfate', use: 'مکمل آهن (کم‌خونی)' },
  { fa: 'زینک سولفات', en: 'Zinc Sulfate', use: 'مکمل روی' },
  { fa: 'امگا ۳', en: 'Omega-3', use: 'مکمل چربی مفید (قلب/مغز)' },
  { fa: 'مولتی ویتامین', en: 'Multivitamin', use: 'مکمل چندویتامینه' },
  { fa: 'ویتامین آ', en: 'Vitamin A', use: 'مکمل ویتامین A' },
  { fa: 'ویتامین ای', en: 'Vitamin E', use: 'مکمل ویتامین E (آنتی‌اکسیدان)' },
  { fa: 'ویتامین کا', en: 'Vitamin K', use: 'مکمل ویتامین K (انعقاد خون)' },
  { fa: 'منیزیم', en: 'Magnesium', use: 'مکمل منیزیم' },
  { fa: 'کوآنزیم کیو۱۰', en: 'Coenzyme Q10', use: 'مکمل آنتی‌اکسیدان (قلب)' },
  { fa: 'بیوتین', en: 'Biotin', use: 'مکمل تقویت مو و ناخن' },
  { fa: 'گلوکزامین', en: 'Glucosamine', use: 'مکمل مفصل (آرتروز)' },
  { fa: 'پیریدوکسین', en: 'Pyridoxine (Vitamin B6)', use: 'مکمل ویتامین B6' },
  { fa: 'کوله‌کلسیفرول', en: 'Cholecalciferol (Vitamin D3)', use: 'مکمل ویتامین D3' },

  // ===== زنان، بارداری و هورمون‌ها =====
  { fa: 'قرص ال‌دی', en: 'LD Contraceptive Pill', use: 'قرص ضدبارداری' },
  { fa: 'قرص اچ‌دی', en: 'HD Contraceptive Pill', use: 'قرص ضدبارداری' },
  { fa: 'کلومیفن', en: 'Clomiphene', use: 'داروی تحریک تخمک‌گذاری (ناباروری)' },
  { fa: 'پروژسترون', en: 'Progesterone', use: 'هورمون زنانه (نظم قاعدگی/بارداری)' },
  { fa: 'استرادیول', en: 'Estradiol', use: 'هورمون زنانه (یائسگی)' },
  { fa: 'لوونورژسترل', en: 'Levonorgestrel', use: 'قرص اورژانسی ضدبارداری' },
  { fa: 'دیدروژسترون', en: 'Dydrogesterone', use: 'هورمون زنانه (حفظ بارداری)' },

  // ===== تیروئید =====
  { fa: 'لووتیروکسین', en: 'Levothyroxine', use: 'داروی کم‌کاری تیروئید' },
  { fa: 'پروپیل‌تیواوراسیل', en: 'Propylthiouracil', use: 'داروی پرکاری تیروئید' },
  { fa: 'متیمازول', en: 'Methimazole', use: 'داروی پرکاری تیروئید' },

  // ===== نقرس، پوکی استخوان و روماتولوژی =====
  { fa: 'آلوپورینول', en: 'Allopurinol', use: 'داروی نقرس (کاهنده اسید اوریک)' },
  { fa: 'کلشی‌سین', en: 'Colchicine', use: 'داروی حمله نقرس' },
  { fa: 'آلندرونات', en: 'Alendronate', use: 'داروی پوکی استخوان' },
  { fa: 'متوترکسات', en: 'Methotrexate', use: 'داروی روماتیسم / سرطان' },
  { fa: 'آزاتیوپرین', en: 'Azathioprine', use: 'سرکوب‌کننده ایمنی (روماتیسم/پیوند)' },
  { fa: 'سیکلوسپورین', en: 'Cyclosporine', use: 'سرکوب‌کننده ایمنی (پیوند/پوست)' },

  // ===== کورتیکواستروئیدهای سیستمیک =====
  { fa: 'پردنیزولون', en: 'Prednisolone', use: 'کورتیکواستروئید خوراکی (ضدالتهاب)' },
  { fa: 'دگزامتازون', en: 'Dexamethasone', use: 'کورتیکواستروئید (ضدالتهاب قوی)' },
  { fa: 'متیل‌پردنیزولون', en: 'Methylprednisolone', use: 'کورتیکواستروئید (ضدالتهاب)' },
  { fa: 'هیدروکورتیزون تزریقی', en: 'Hydrocortisone Injection', use: 'کورتیکواستروئید تزریقی (اورژانس)' },

  // ===== پروستات و اختلال نعوظ =====
  { fa: 'تامسولوسین', en: 'Tamsulosin', use: 'داروی بزرگی پروستات' },
  { fa: 'فیناستراید', en: 'Finasteride', use: 'داروی بزرگی پروستات / ریزش مو' },
  { fa: 'سیلدنافیل', en: 'Sildenafil', use: 'داروی اختلال نعوظ' },

  // ===== سرطان (داروهای خوراکی مزمن رایج) =====
  { fa: 'تاموکسیفن', en: 'Tamoxifen', use: 'داروی هورمونی سرطان پستان' }
];

// -----------------------------------------------------------------------------
// منطق جست‌وجو: تطابق پیشوندی (prefix match) روی نام فارسی و انگلیسی
// -----------------------------------------------------------------------------

const sortByField = (
  entries: MedicationNameEntry[],
  field: 'fa' | 'en'
): MedicationNameEntry[] =>
  [...entries].sort((a, b) => a[field].localeCompare(b[field], field === 'fa' ? 'fa' : 'en'));

/**
 * پیشنهادهای اتوکامپلیت را برای عبارت وارد شده برمی‌گرداند.
 *
 * - تطابق فقط بر اساس «پیشوند» است (نه شامل‌بودن در وسط کلمه)، هم روی کل نام و هم
 *   روی هر یک از کلمات تشکیل‌دهنده‌ی نام (برای نام‌های چندکلمه‌ای مثل
 *   «استامینوفن کدئین»).
 * - اگر ورودی فارسی باشد، نتایج فارسی اول نمایش داده می‌شوند؛ اگر لاتین باشد،
 *   نتایج انگلیسی اول می‌آیند.
 * - قبل از مقایسه، متن فارسی نرمال‌سازی می‌شود (ی/ي، ک/ك، نیم‌فاصله، فاصله‌های اضافه).
 * - نتیجه حداکثر `limit` مورد است (پیش‌فرض ۷، در بازه‌ی ۶ تا ۸ توصیه‌شده).
 */
export function searchMedicationNames(query: string, limit = 7): MedicationNameEntry[] {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return [];

  const isPersianQuery = PERSIAN_CHAR_REGEX.test(trimmedQuery);
  const normalizedFaQuery = normalizePersianText(trimmedQuery);
  const normalizedEnQuery = trimmedQuery.toLowerCase();

  const faStart: MedicationNameEntry[] = [];
  const faWord: MedicationNameEntry[] = [];
  const enStart: MedicationNameEntry[] = [];
  const enWord: MedicationNameEntry[] = [];

  for (const entry of MEDICATION_NAMES) {
    const normFa = normalizePersianText(entry.fa);
    const normEn = entry.en.toLowerCase();

    if (normalizedFaQuery && normFa.startsWith(normalizedFaQuery)) {
      faStart.push(entry);
    } else if (normalizedFaQuery && normFa.split(' ').some(word => word.startsWith(normalizedFaQuery))) {
      faWord.push(entry);
    } else if (normalizedEnQuery && normEn.startsWith(normalizedEnQuery)) {
      enStart.push(entry);
    } else if (normalizedEnQuery && normEn.split(' ').some(word => word.startsWith(normalizedEnQuery))) {
      enWord.push(entry);
    }
  }

  const orderedGroups = isPersianQuery
    ? [sortByField(faStart, 'fa'), sortByField(faWord, 'fa'), sortByField(enStart, 'en'), sortByField(enWord, 'en')]
    : [sortByField(enStart, 'en'), sortByField(enWord, 'en'), sortByField(faStart, 'fa'), sortByField(faWord, 'fa')];

  const merged: MedicationNameEntry[] = [];
  for (const group of orderedGroups) {
    for (const entry of group) {
      if (merged.length >= limit) break;
      // جلوگیری از رکورد تکراری در نتیجه (در صورت وجود ورودی مشابه در چند گروه)
      if (!merged.some(m => m.fa === entry.fa && m.en === entry.en)) {
        merged.push(entry);
      }
    }
    if (merged.length >= limit) break;
  }

  return merged.slice(0, limit);
}
