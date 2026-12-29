const API = 'https://api.alquran.cloud/v1';
const $ = (s) => document.querySelector(s);
let nf = new Intl.NumberFormat('ar-EG');

const store = {
  get(k, d) { try { const v = localStorage.getItem('quran.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('quran.' + k, JSON.stringify(v)); } catch {} }
};

let surahs = [];
let settings = Object.assign({ theme: 'auto', size: 34, voice: 'mq:nufais', tafsir: 'ar.muyassar', lang: 'auto', adhan: { on: false, p: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true } } }, store.get('settings', {}));
let pos = store.get('pos', null); // { surah, ayah }
let current = 0;                  // surah open in the reader
let curView = 'home';

/* ---------- language (Arabic / English) ---------- */
const EN = {"الاستماع اختياري: اضغط على أي آية ثم \"استماع\". القرّاء في مجموعة «تلاوة متصلة» يتلون السورة كاملة بدون انقطاع ودون تظليل الآيات، والباقون آية بآية مع التظليل. يحتاج اتصالاً بالإنترنت.": "Listening is optional: tap any verse, then \"Listen\". Reciters in the \"Continuous recitation\" group play the whole surah without breaks (no verse highlighting); the others play verse by verse with highlighting. Needs an internet connection.", "تلاوة متصلة (السورة كاملة)": "Continuous recitation (whole surah)","تنبيهات الأذان": "Adhan notifications", "تنبيه عند دخول وقت الصلاة": "Notify me when prayer time starts", "حان الآن وقت صلاة {p}": "It's time for {p} prayer", "{l} · {t}": "{l} · {t}", "التنبيهات غير مدعومة في هذا المتصفح.": "Notifications are not supported in this browser.", "اختر موقعك من تبويب الصلاة أولاً.": "Choose your location in the Prayer tab first.", "لم يُسمح بالتنبيهات. فعّلها من إعدادات المتصفح.": "Notifications were not allowed. Enable them in your browser settings.", "قد لا يصل التنبيه إذا أُغلق المتصفح أو التطبيق، أو إذا كان الجهاز بوضع توفير الطاقة.": "The alert may not arrive if the browser or app is closed, or if the device is in battery saver mode.", "تنبيه الأذان: مفعّل": "Adhan alert: on", "تفعيل تنبيه الأذان": "Turn on adhan alert","تسميع بالصوت": "Recite by voice", "تسميع": "Recite", "ابدأ التسميع": "Start reciting", "إيقاف التسميع": "Stop", "إظهار الآيات": "Show verses", "إخفاء الآيات": "Hide verses", "إعادة": "Retry", "جارٍ الاستماع…": "Listening…", "المتصفح لا يدعم التعرّف على الصوت. جرّب Chrome أو Edge.": "This browser doesn't support speech recognition. Try Chrome or Edge.", "لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفح (ويعمل التسميع عبر رابط https).": "Microphone access was not allowed. Allow it in your browser settings (reciting works over an https link).", "لا يوجد ميكروفون متاح.": "No microphone available.", "يحتاج التسميع اتصالاً بالإنترنت.": "Reciting needs an internet connection.", "تعذّر التسميع. حاول مرة أخرى.": "Recitation check failed. Please try again.", "تعذّر تشغيل الميكروفون.": "Couldn't start the microphone.", "كلمات صحيحة: {ok} من {t}": "Correct words: {ok} of {t}", "ما شاء الله! بدون أخطاء": "Masha Allah! No mistakes", "قلتَ «{h}» والصواب «{c}»": "You said \"{h}\", the correct word is \"{c}\"", "كلمة متخطاة: «{c}»": "Skipped word: \"{c}\"", "التسميع تقريبي: لا يكشف أخطاء التشكيل والتجويد ولا يغني عن معلّم. يُعالَج الصوت عبر خدمة التعرّف على الكلام في متصفحك (قد يُرسل إلى جوجل).": "Recitation checking is approximate: it does not detect vowel or tajweed mistakes and is no substitute for a teacher. The audio is processed by your browser's speech recognition service (it may be sent to Google).", "آخر تسميع: {p}٪": "Last recitation: {p}%",
"القرآن الكريم": "The Holy Quran",
"المصحف": "Mushaf",
"السور": "Surahs",
"الآيات": "Verses",
"الصلاة": "Prayer",
"الأذكار": "Adhkar",
"الحفظ": "Memorize",
"الإعدادات": "Settings",
"المظهر": "Appearance",
"تلقائي": "Auto",
"فاتح": "Light",
"ليلي": "Dark",
"حجم الخط": "Font size",
"القارئ": "Reciter",
"الاستماع اختياري: اضغط على أي آية ثم \"استماع\". أحمد النفيس وأحمد كاسب يتلون السورة كاملة (بدون تظليل الآيات)، وباقي القرّاء آية بآية مع التظليل. يحتاج اتصالاً بالإنترنت.": "Listening is optional: tap any verse, then \"Listen\". Ahmad Alnufais and Ahmed Kasib recite the whole surah (no verse highlighting); the other reciters play verse by verse with highlighting. Needs an internet connection.",
"العمل بدون إنترنت": "Offline use",
"حمّل المصحف والتفسير والصفحات مرة واحدة، وبعدها يعمل التطبيق بدون إنترنت.": "Download the Quran text, tafsir and pages once, and the app will work without internet.",
"تحميل للعمل بدون إنترنت": "Download for offline use",
"المصدر": "Source",
"نص المصحف بالرسم العثماني من واجهة alquran.cloud (برواية حفص عن عاصم). لا يُعدَّل على النص.": "Quran text in Uthmani script from the alquran.cloud service (Hafs from Asim). The text is not modified.",
"الرئيسية": "Home",
"خطة الختمة": "Khatma plan",
"في كم يوم تريد أن تختم؟": "In how many days do you want to finish?",
"١٥ يوماً": "15 days",
"٣٠ يوماً": "30 days",
"٦٠ يوماً": "60 days",
"٩٠ يوماً": "90 days",
"أو اكتب عدد الأيام": "Or type the number of days",
"وصلت إلى صفحة (اختياري)": "I have reached page (optional)",
"ابدأ": "Start",
"إلغاء": "Cancel",
"إضافة آيات للحفظ": "Add verses to memorize",
"السورة": "Surah",
"من آية": "From verse",
"إلى آية": "To verse",
"إضافة": "Add",
"استماع": "Listen",
"التفسير": "Tafsir",
"حفظ المكان": "Save place",
"السابقة": "Previous",
"التالية": "Next",
"إغلاق": "Close",
"ابحث باسم السورة أو رقمها": "Search by surah name or number",
"بحث": "Search",
"ابحث في الأذكار": "Search adhkar",
"بحث في الأذكار": "Search adhkar",
"حجم خط القرآن": "Quran font size",
"رجوع": "Back",
"اللغة": "Language",
"حول التطبيق": "About",
"المصمم: أحمد النقروز": "Designer: Ahmad Alnqroz",
"المصمم والمطوّر": "Designer and developer",
"أحمد النقروز": "Ahmad Alnqroz",
"تواصل معنا": "Contact",
"الإصدار": "Version",
"شروط الاستخدام": "Terms of use",
"سياسة الخصوصية": "Privacy policy",
"مكية": "Meccan",
"مدنية": "Medinan",
"{n} آية": "{n} verses",
"تعذّر تحميل قائمة السور. تأكد من الاتصال بالإنترنت.": "Couldn't load the surah list. Check your internet connection.",
"إعادة المحاولة": "Try again",
"لا توجد سورة بهذا الاسم": "No surah with this name",
"اكتب آية أو جزءاً منها": "Type a verse or part of it",
"اكتب كلمة أو جزءاً من الآية للبحث": "Type a word or part of a verse to search",
"جارٍ البحث…": "Searching…",
"لا توجد آيات تحتوي على هذا النص": "No verses contain this text",
"سورة {s} · الآية {n}": "Surah {s} · Verse {n}",
"سورة {s} · الآيات {a}–{b}": "Surah {s} · Verses {a}–{b}",
"عدد النتائج {c}، المعروض أول {l}. أضف كلمات أكثر لتضييق البحث.": "{c} results, showing the first {l}. Add more words to narrow the search.",
"عدد النتائج: {c}": "Results: {c}",
"تعذّر البحث. تأكد من الاتصال بالإنترنت.": "Search failed. Check your internet connection.",
"تابع من حيث توقفت": "Continue where you stopped",
"ابدأ القراءة": "Start reading",
"الآية {n}": "Verse {n}",
"تابع القراءة": "Continue reading",
"افتح سورة الفاتحة": "Open Al-Fatiha",
"سورة {s}": "Surah {s}",
"جارٍ التحميل…": "Loading…",
"تعذّر تحميل السورة. تأكد من الاتصال بالإنترنت.": "Couldn't load the surah. Check your internet connection.",
"تم ✓": "Done ✓",
"بارك الله فيك": "May Allah bless you",
"الختمة": "Khatma",
"ابدأ ختمة جديدة": "Start a new khatma",
"اختر عدد الأيام ونقسم لك الورد اليومي تلقائياً.": "Choose the number of days and we'll split the daily portion for you.",
"ابدأ الختمة": "Start khatma",
"ما شاء الله، أتممت الختمة": "Masha Allah, you completed the khatma",
"ختمة جديدة": "New khatma",
"أنجزت ورد اليوم": "You finished today's portion",
"اقرأ المزيد": "Read more",
"صفحة {n}": "Page {n}",
"الصفحات {a} – {b}": "Pages {a} – {b}",
"ابدأ الورد": "Start today's portion",
"ورد اليوم · اليوم {d} من {t}": "Today's portion · day {d} of {t}",
"{p} من {t} صفحة · الأيام المتتالية: {s}": "{p} of {t} pages · Streak: {s} days",
"تغيير الخطة": "Change plan",
"حوالي {n} صفحة يومياً": "About {n} pages per day",
"اكتب عدد أيام بين ١ و ٣٦٥": "Enter a number of days between 1 and 365",
"رقم الصفحة بين ٠ و ٦٠٣": "Page number must be between 0 and 603",
"الختمة الحالية": "Current khatma",
"{p} من {t} صفحة · {c}٪": "{p} of {t} pages · {c}%",
"إحصائياتك": "Your statistics",
"أيام متتالية": "Day streak",
"صفحات اليوم": "Pages today",
"إجمالي الصفحات": "Total pages",
"ختمات مكتملة": "Khatmas completed",
"آخر ٧ أيام": "Last 7 days",
"أنهيت حتى هنا": "I finished up to here",
"الورد · صفحات {a} – {b}": "Portion · pages {a} – {b}",
"تعذّر تحميل الصفحة. تأكد من الاتصال بالإنترنت.": "Couldn't load the page. Check your internet connection.",
"مراجعة اليوم": "Today's review",
"{n} للمراجعة": "{n} to review",
"لا توجد مراجعات اليوم": "No reviews today",
"ابدأ المراجعة": "Start review",
"إضافة آيات": "Add verses",
"أضف الآيات التي تحفظها، ونذكّرك بمراجعتها في الوقت المناسب.": "Add the verses you memorize and we'll remind you to review them at the right time.",
"حذف": "Delete",
"للمراجعة اليوم": "Due today",
"المراجعة بعد {n} يوم": "Review in {n} days",
"حذف هذه الآيات من قائمة الحفظ؟": "Remove these verses from your memorization list?",
"انتظر تحميل قائمة السور": "Wait for the surah list to load",
"تأكد من أرقام الآيات، السورة فيها {n} آية": "Check the verse numbers: this surah has {n} verses",
"الحد الأقصى ٢٠ آية في المرة الواحدة": "Maximum 20 verses at a time",
"انتهت المراجعة": "Review finished",
"حفظتها: {g} من {t}": "Remembered: {g} of {t}",
"تم": "Done",
"{i} من {t}": "{i} of {t}",
"تعذّر تحميل الآيات. تأكد من الاتصال بالإنترنت.": "Couldn't load the verses. Check your internet connection.",
"أظهر الآية": "Show verse",
"استمع": "Listen",
"إيقاف": "Stop",
"للمراجعة يُشغَّل صوت العفاسي آية بآية": "For review, Alafasy is played verse by verse",
"نسيتها": "Forgot",
"حفظتها": "Remembered",
"تم حفظ المكان": "Place saved",
"تفسير أول سورة {s}": "Tafsir of the beginning of Surah {s}",
"تفسير الآية {n}": "Tafsir of verse {n}",
"المصدر: {name} · alquran.cloud": "Source: {name} · alquran.cloud",
"لا يوجد تفسير لهذه الآية": "No tafsir available for this verse",
"وفي ذلك: {l}": "See also: {l}",
"تعذّر تحميل التفسير. تأكد من الاتصال بالإنترنت.": "Couldn't load the tafsir. Check your internet connection.",
"عمّان": "Amman",
"موقعك الحالي": "Your current location",
"الفجر": "Fajr",
"الشروق": "Sunrise",
"الظهر": "Dhuhr",
"العصر": "Asr",
"المغرب": "Maghrib",
"العشاء": "Isha",
"م": "PM",
"ص": "AM",
"المتصفح لا يدعم تحديد الموقع": "Your browser doesn't support location",
"جارٍ تحديد الموقع…": "Getting your location…",
"تعذّر تحديد الموقع. اسمح بالوصول للموقع أو اختر عمّان": "Couldn't get your location. Allow location access or choose Amman",
"المواقيت والقبلة": "Prayer times and qibla",
"حدّد موقعك": "Set your location",
"نحتاجه لحساب مواقيت الصلاة واتجاه القبلة. تُرسل الإحداثيات لخدمة المواقيت (aladhan.com) فقط.": "We need it to calculate prayer times and the qibla direction. The coordinates are sent only to the prayer times service (aladhan.com).",
"استخدم موقعي": "Use my location",
"تعذّر تحميل المواقيت. تأكد من الاتصال بالإنترنت.": "Couldn't load prayer times. Check your internet connection.",
"الصلاة القادمة": "Next prayer",
"اتجاه القبلة": "Qibla direction",
"تشغيل البوصلة": "Start compass",
"{l} · تغيير الموقع": "{l} · Change location",
"القبلة {d}° من جهة الشمال (باتجاه عقارب الساعة)": "Qibla {d}° from north (clockwise)",
"لم يُسمح بالوصول إلى حساس الاتجاه.": "Access to the orientation sensor was not allowed.",
"تعذّر تشغيل البوصلة.": "Couldn't start the compass.",
"ضع الهاتف أفقياً. عندما يصير الرمز للأعلى فأنت باتجاه القبلة.": "Hold the phone flat. When the symbol points up, you are facing the qibla.",
"جارٍ قراءة الحساس…": "Reading the sensor…",
"لا توجد قراءة من الحساس. جرّب على الهاتف، أو استخدم الزاوية المكتوبة أعلاه مع بوصلة.": "No sensor reading. Try on a phone, or use the angle above with a compass.",
"ملف adhkar.js غير موجود. ضعه بجانب index.html.": "adhkar.js is missing. Put it next to index.html.",
"لا توجد نتائج": "No results",
"تقبّل الله منك": "May Allah accept from you",
"أتممت: {t}": "Completed: {t}",
"السابق": "Previous",
"تخطي": "Skip",
"اضغط الدائرة عند كل مرة": "Tap the circle each time",
"اضغط الدائرة عند الانتهاء": "Tap the circle when done",
"متابعة": "Resume",
"إيقاف مؤقت": "Pause",
"استماع للسورة": "Listen to the surah",
"تعذّر تشغيل الصوت. تأكد من الاتصال بالإنترنت.": "Couldn't play the audio. Check your internet connection.",
"تعذّر تشغيل هذه التلاوة. قد لا تتوفر هذه السورة بصوت هذا القارئ، أو لا يوجد اتصال.": "Couldn't play this recitation. This surah may not be available in this reciter's voice, or there's no connection.",
"تلاوة السورة كاملة": "Whole surah recording",
"آية بآية (مع تظليل الآية)": "Verse by verse (with highlighting)",
"مشاري راشد العفاسي": "Mishary Alafasy",
"عبد الرحمن السديس": "Abdurrahman As-Sudais",
"عبد الباسط عبد الصمد (مرتل)": "Abdul Basit Abdus-Samad (Murattal)",
"محمود خليل الحصري": "Mahmoud Khalil Al-Husary",
"محمد صديق المنشاوي": "Mohamed Siddiq Al-Minshawi",
"ماهر المعيقلي": "Maher Al-Muaiqly",
"علي بن عبد الرحمن الحذيفي": "Ali Al-Hudhaify",
"أبو بكر الشاطري": "Abu Bakr Ash-Shatri",
"محمد جبريل": "Muhammad Jibreel",
"عبد الله بصفر": "Abdullah Basfar",
"تعمل هذه الميزة بعد فتح التطبيق عبر رابط https (أو localhost) وإعادة تحميل الصفحة مرة واحدة.": "This works after opening the app from an https link (or localhost) and reloading the page once.",
"اكتمل التحميل مع {n} أخطاء. اضغط الزر لإعادة المحاولة.": "Finished with {n} errors. Tap the button to retry.",
"تم التحميل. التطبيق يعمل الآن بدون إنترنت.": "Download complete. The app now works offline."
};
let lang = 'ar';
const tr = (s, p) => {            // the Arabic text is the key; English comes from EN, {x} placeholders are filled from p
  let o = lang === 'en' && EN[s] !== undefined ? EN[s] : s;
  if (p) for (const k in p) o = o.split('{' + k + '}').join(p[k]);
  return o;
};
const resolveLang = () => (settings.lang === 'ar' || settings.lang === 'en' ? settings.lang : (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'));
function applyLang() {
  lang = resolveLang();
  nf = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en');
  nf2 = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en', { minimumIntegerDigits: 2 });
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = tr(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', tr(el.dataset.i18nAria)));
}
function refreshLang() {            // after the user changes the language: redraw whatever is on screen
  $('#q').placeholder = tr(mode === 'surah' ? 'ابحث باسم السورة أو رقمها' : 'اكتب آية أو جزءاً منها');
  if (surahs.length) renderList($('#q').value);
  fillReciters(store.get('reciters', null) || RECITERS); fillTafsirs(); setPlayLabel(); renderAdhanSettings();
  showView(curView);
}

/* ---------- helpers ---------- */
const plain = (s) => s
  .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const shortName = (n) => n.split(' ').slice(1).join(' ') || n;
const place = (s) => tr(s.revelationType === 'Meccan' ? 'مكية' : 'مدنية');
const meta = (s) => place(s) + ' · ' + tr('{n} آية', { n: nf.format(s.numberOfAyahs) });
const sn = (x) => (lang === 'en' && x.englishName ? x.englishName : shortName(x.name));   // surah name for labels

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 1600);
}

/* ---------- settings ---------- */
function applySettings() {
  document.documentElement.dataset.theme = settings.theme;
  document.documentElement.style.setProperty('--qsize', settings.size + 'px');
  document.querySelectorAll('#theme-seg button').forEach((b) => b.classList.toggle('on', b.dataset.theme === settings.theme));
  document.querySelectorAll('#lang-seg button').forEach((b) => b.classList.toggle('on', b.dataset.lang === settings.lang));
  $('#size').value = settings.size;
}
$('#theme-seg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  settings.theme = b.dataset.theme; store.set('settings', settings); applySettings();
});
$('#lang-seg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  settings.lang = b.dataset.lang; store.set('settings', settings); applySettings(); applyLang(); refreshLang();
});
$('#about-btn').onclick = () => { $('#asheet').hidden = false; };
$('#as-close').onclick = () => { $('#asheet').hidden = true; };
$('#size').addEventListener('input', (e) => {
  settings.size = +e.target.value; store.set('settings', settings); applySettings();
});

/* ---------- views / tabs ---------- */
function showView(name) {
  curView = name;
  if (name !== 'prayer') { clearInterval(ptTimer); stopCompass(); }
  document.querySelectorAll('.view').forEach((v) => (v.hidden = v.id !== 'view-' + name));
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.view === name));
  if (name === 'home') renderHome();
  if (name === 'adhkar') renderAdhkarList();
  if (name === 'memo') renderMemo();
  if (name === 'prayer') renderPrayer();
}
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (b) showView(b.dataset.view);
});

/* ---------- surah list ---------- */
async function loadSurahs() {
  surahs = store.get('surahs', []);
  if (!surahs.length) {
    try {
      const r = await getJSON(API + '/surah');
      surahs = r.data.map(({ number, name, englishName, numberOfAyahs, revelationType }) =>
        ({ number, name, englishName, numberOfAyahs, revelationType }));
      store.set('surahs', surahs);
    } catch {
      const m = $('#list-msg');
      m.hidden = false;
      m.innerHTML = tr('تعذّر تحميل قائمة السور. تأكد من الاتصال بالإنترنت.') + '<br><button class="btn" id="retry">' + tr('إعادة المحاولة') + '</button>';
      $('#retry').onclick = () => { m.hidden = true; loadSurahs(); };
      return;
    }
  }
  renderList(''); renderHome();
}
function renderList(q) {
  const key = plain(q.trim().toLowerCase());
  const ul = $('#surahs'); ul.textContent = '';
  surahs.filter((s) => !key || String(s.number) === key ||
      plain(shortName(s.name)).includes(key) || s.englishName.toLowerCase().includes(key))
    .forEach((s) => {
      const li = document.createElement('li');
      li.innerHTML = '<button><span class="sn"><span></span></span><span class="si"><span class="ar qfont"></span><span class="en"></span></span><span class="sc"></span></button>';
      li.querySelector('.sn span').textContent = nf.format(s.number);
      li.querySelector('.ar').textContent = shortName(s.name);
      li.querySelector('.en').textContent = s.englishName;
      li.querySelector('.sc').textContent = meta(s);
      li.firstChild.onclick = () => openSurah(s.number, 1);
      ul.appendChild(li);
    });
  if (!ul.children.length) ul.innerHTML = '<li class="msg">' + tr('لا توجد سورة بهذا الاسم') + '</li>';
}

/* ---------- search: surahs or ayahs ---------- */
let mode = 'surah', stimer, sreq = 0;
function setMode(m) {
  mode = m;
  document.querySelectorAll('#mode-seg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
  $('#q').placeholder = tr(m === 'surah' ? 'ابحث باسم السورة أو رقمها' : 'اكتب آية أو جزءاً منها');
  $('#surahs').hidden = m !== 'surah';
  $('#results').hidden = m !== 'ayah';
  $('#res-msg').hidden = true;
  if (m === 'surah') renderList($('#q').value); else searchAyat($('#q').value);
}
$('#mode-seg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (b) setMode(b.dataset.mode);
});
$('#q').addEventListener('input', (e) => {
  if (mode === 'surah') return renderList(e.target.value);
  clearTimeout(stimer);
  stimer = setTimeout(() => searchAyat(e.target.value), 500);
});

function highlight(el, text, q) {
  const i = text.indexOf(q);
  if (i < 0) { el.textContent = text; return; }
  const m = document.createElement('mark'); m.textContent = text.slice(i, i + q.length);
  el.append(text.slice(0, i), m, text.slice(i + q.length));
}
async function searchAyat(raw) {
  // the search edition has no tashkeel, so remove it from what the user typed
  const q = raw.replace(/[\u064B-\u065F\u0670\u0640]/g, '').trim();
  const ul = $('#results'), note = $('#res-msg');
  ul.textContent = '';
  if (q.length < 2) { note.hidden = false; note.textContent = tr('اكتب كلمة أو جزءاً من الآية للبحث'); return; }
  const id = ++sreq;
  note.hidden = false; note.textContent = tr('جارٍ البحث…');
  try {
    const r = await fetch(`${API}/search/${encodeURIComponent(q)}/all/quran-simple`);
    if (id !== sreq) return;
    if (r.status === 404) { note.textContent = tr('لا توجد آيات تحتوي على هذا النص'); return; }
    if (!r.ok) throw new Error(r.status);
    const { data } = await r.json();
    if (id !== sreq) return;
    const LIMIT = 50;
    data.matches.slice(0, LIMIT).forEach((m) => {
      const li = document.createElement('li');
      li.innerHTML = '<button><span class="rhead"></span><span class="rtext qfont"></span></button>';
      li.querySelector('.rhead').textContent = tr('سورة {s} · الآية {n}', { s: sn(m.surah), n: nf.format(m.numberInSurah) });
      highlight(li.querySelector('.rtext'), m.text, q);
      li.firstChild.onclick = () => openSurah(m.surah.number, m.numberInSurah, true);
      ul.appendChild(li);
    });
    note.textContent = data.count > LIMIT
      ? tr('عدد النتائج {c}، المعروض أول {l}. أضف كلمات أكثر لتضييق البحث.', { c: nf.format(data.count), l: nf.format(LIMIT) })
      : tr('عدد النتائج: {c}', { c: nf.format(data.count) });
  } catch {
    if (id === sreq) note.textContent = tr('تعذّر البحث. تأكد من الاتصال بالإنترنت.');
  }
}

/* ---------- home ---------- */
function renderHome() {
  renderWird(); renderStats();
  const box = $('#continue');
  const n = pos ? pos.surah : 1, s = surahs[n - 1];
  if (!s) { box.innerHTML = ''; return; }
  box.innerHTML = '<div class="card"><p class="label"></p><p class="name qfont"></p><p class="meta"></p><button class="btn"></button></div>';
  box.querySelector('.label').textContent = tr(pos ? 'تابع من حيث توقفت' : 'ابدأ القراءة');
  box.querySelector('.name').textContent = shortName(s.name);
  box.querySelector('.meta').textContent = pos ? tr('الآية {n}', { n: nf.format(pos.ayah) }) : meta(s);
  const b = box.querySelector('.btn');
  b.textContent = tr(pos ? 'تابع القراءة' : 'افتح سورة الفاتحة');
  b.onclick = () => openSurah(n, pos ? pos.ayah : 1);
}

/* ---------- reader ---------- */
function cleanAyahs(n, ayahs) {
  // The API puts the basmala inside verse 1 of every surah except Al-Fatiha and At-Tawbah.
  // We show it separately in the header, so we drop it from verse 1 here.
  return ayahs.map((a, i) => {
    let t = a.text;
    if (i === 0 && n !== 1 && n !== 9) {
      const w = t.split(' ');
      if (plain(w[0]) === 'بسم') t = w.slice(4).join(' ');
    }
    return { n: a.numberInSurah, t };
  });
}
async function openSurah(n, ayah, flash = false) {
  const s = surahs[n - 1]; if (!s) return;
  current = n; pageMode = false; wr = null; io?.disconnect();
  const rd = $('#reader'), txt = $('#text');
  rd.hidden = false; $('#tabs').hidden = true; rd.scrollTop = 0;
  if (history.state?.r !== 1) history.pushState({ r: 1 }, '');
  $('#rtitle').textContent = tr('سورة {s}', { s: sn(s) });
  txt.innerHTML = '<p class="msg">' + tr('جارٍ التحميل…') + '</p>';

  let ayahs = store.get('s' + n, null);
  if (!ayahs) {
    try {
      const r = await getJSON(`${API}/surah/${n}/quran-uthmani`);
      ayahs = cleanAyahs(n, r.data.ayahs);
      store.set('s' + n, ayahs);
    } catch {
      txt.innerHTML = '<p class="msg">' + tr('تعذّر تحميل السورة. تأكد من الاتصال بالإنترنت.') + '<br><button class="btn" id="retry2">' + tr('إعادة المحاولة') + '</button></p>';
      $('#retry2').onclick = () => openSurah(n, ayah, flash);
      return;
    }
  }
  if (current !== n) return;
  txt.textContent = '';
  const banner = document.createElement('div'); banner.className = 'banner';
  banner.innerHTML = '<div class="qfont"></div><small></small>';
  banner.firstChild.textContent = s.name;
  banner.lastChild.textContent = meta(s);
  txt.appendChild(banner);
  if (n !== 1 && n !== 9) {
    const b = document.createElement('p'); b.className = 'bism qfont';
    b.textContent = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'; txt.appendChild(b);
  }
  const p = document.createElement('p'); p.className = 'ayat qfont';
  ayahs.forEach((a) => {
    const sp = document.createElement('span'); sp.className = 'ayah'; sp.dataset.n = a.n;
    sp.append(a.t + ' ');
    const e = document.createElement('span'); e.className = 'end'; e.textContent = '﴿' + nf.format(a.n) + '﴾';
    sp.append(e, ' '); p.appendChild(sp);
  });
  txt.appendChild(p);
  markCurrent(ayah);
  if (flash) p.querySelector(`[data-n="${ayah}"]`)?.classList.add('cur');
  if (ayah > 1) p.querySelector(`[data-n="${ayah}"]`)?.scrollIntoView({ block: 'center' });
}
function markCurrent(ayah) {
  document.querySelectorAll('.ayah.cur').forEach((x) => x.classList.remove('cur'));
  if (pos && pos.surah === current && ayah > 1) document.querySelector(`.ayah[data-n="${ayah}"]`)?.classList.add('cur');
}
function save(ayah, s) { pos = { surah: s || current, ayah }; store.set('pos', pos); }

$('#text').addEventListener('click', (e) => {
  const d = e.target.closest('.pgdone');
  if (d) {
    addPages(+d.dataset.p);
    document.querySelectorAll('.pgdone').forEach((b) => { if (+b.dataset.p <= plan.pointer) { b.textContent = tr('تم ✓'); b.disabled = true; } });
    toast(tr('بارك الله فيك')); return;
  }
  const a = e.target.closest('.ayah');
  if (!a) { if (!aq) $('#abar').hidden = true; return; }
  document.querySelectorAll('.ayah.cur').forEach((x) => x.classList.remove('cur'));
  a.classList.add('cur'); showBar(a);
});
let st;
$('#reader').addEventListener('scroll', () => {
  clearTimeout(st);
  st = setTimeout(() => {
    if (pageMode) return;
    const top = $('.rtop').getBoundingClientRect().bottom;
    const first = [...document.querySelectorAll('.ayah')].find((x) => x.getBoundingClientRect().bottom > top + 8);
    if (first) save(+first.dataset.n);
  }, 400);
});
function closeReader() { stopAudio(); pageMode = false; wr = null; io?.disconnect(); $('#abar').hidden = true; $('#reader').hidden = true; $('#tabs').hidden = false; renderHome(); }
$('#back').onclick = () => (history.state?.r === 1 ? history.back() : closeReader());
window.addEventListener('popstate', () => { if (!$('#reader').hidden) closeReader(); });

/* ---------- wird & khatma (by pages) ---------- */
const TOTAL = 604;
const todayStr = () => new Date().toLocaleDateString('en-CA');
const dnum = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const dkey = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
let plan = store.get('plan', null);  // { start, days, from, pointer, done }
let log = store.get('log', {});      // { 'YYYY-MM-DD': pages read that day }
let pageMode = false, wr = null, io = null;

const dayIdx = () => Math.max(1, dnum(todayStr()) - dnum(plan.start) + 1);
const target = () => Math.min(TOTAL, plan.from + Math.ceil((TOTAL - plan.from) * dayIdx() / plan.days));
const perDay = () => Math.max(1, Math.ceil((TOTAL - plan.from) / plan.days));
const totalRead = () => Object.values(log).reduce((a, b) => a + b, 0);
function streak() {
  let d = dnum(todayStr()), n = 0;
  if (!log[dkey(d)]) d--;
  while (log[dkey(d)]) { n++; d--; }
  return n;
}
function addPages(upTo) {           // the user finished reading up to page `upTo`
  if (!plan || upTo <= plan.pointer) return;
  const t = todayStr();
  log[t] = (log[t] || 0) + (upTo - plan.pointer); store.set('log', log);
  plan.pointer = upTo;
  if (upTo >= TOTAL) plan.done = (plan.done || 0) + 1;
  store.set('plan', plan);
}

function renderWird() {
  const box = $('#wird'); box.textContent = '';
  const c = document.createElement('div'); c.className = 'card'; box.append(c);
  if (!plan) {
    c.innerHTML = '<p class="label">' + tr('الختمة') + '</p><p class="wt">' + tr('ابدأ ختمة جديدة') + '</p><p class="meta">' + tr('اختر عدد الأيام ونقسم لك الورد اليومي تلقائياً.') + '</p><button class="btn" id="w-main">' + tr('ابدأ الختمة') + '</button>';
    $('#w-main').onclick = () => openSheet(true); return;
  }
  const pct = Math.round(plan.pointer / TOTAL * 100);
  let head, btn, act;
  if (plan.pointer >= TOTAL) { head = tr('ما شاء الله، أتممت الختمة'); btn = tr('ختمة جديدة'); act = () => openSheet(true); }
  else if (plan.pointer >= target()) { head = tr('أنجزت ورد اليوم'); btn = tr('اقرأ المزيد'); act = () => openWird(plan.pointer + 1, Math.min(TOTAL, plan.pointer + perDay())); }
  else {
    const a = plan.pointer + 1, b = target();
    head = a === b ? tr('صفحة {n}', { n: nf.format(a) }) : tr('الصفحات {a} – {b}', { a: nf.format(a), b: nf.format(b) });
    btn = tr('ابدأ الورد'); act = () => openWird(a, b);
  }
  c.innerHTML = `<p class="label">${tr('ورد اليوم · اليوم {d} من {t}', { d: nf.format(Math.min(dayIdx(), plan.days)), t: nf.format(plan.days) })}</p>
    <p class="wt">${head}</p><div class="bar"><i style="width:${pct}%"></i></div>
    <p class="meta">${tr('{p} من {t} صفحة · الأيام المتتالية: {s}', { p: nf.format(plan.pointer), t: nf.format(TOTAL), s: nf.format(streak()) })}</p>
    <div class="row"><button class="btn" id="w-main">${btn}</button><button class="btn ghost" id="w-plan">${tr('تغيير الخطة')}</button></div>`;
  $('#w-main').onclick = act; $('#w-plan').onclick = () => openSheet(false);
}

/* plan sheet */
function sheetPreview() {
  const d = +$('#days').value, f = +$('#from').value;
  $('#plan-preview').textContent = d >= 1 && f >= 0 && f < TOTAL ? tr('حوالي {n} صفحة يومياً', { n: nf.format(Math.ceil((TOTAL - f) / d)) }) : '';
  document.querySelectorAll('#chips button').forEach((b) => b.classList.toggle('on', +b.dataset.d === d));
}
function openSheet(fresh) {
  $('#days').value = plan && !fresh ? plan.days : 30;
  $('#from').value = plan && !fresh ? plan.pointer : 0;
  $('#sheet').hidden = false; sheetPreview();
}
$('#chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { $('#days').value = b.dataset.d; sheetPreview(); } });
$('#days').addEventListener('input', sheetPreview);
$('#from').addEventListener('input', sheetPreview);
$('#plan-cancel').onclick = () => ($('#sheet').hidden = true);
$('#plan-ok').onclick = () => {
  const d = Math.round(+$('#days').value), f = Math.round(+$('#from').value);
  if (!(d >= 1 && d <= 365)) return toast(tr('اكتب عدد أيام بين ١ و ٣٦٥'));
  if (!(f >= 0 && f < TOTAL)) return toast(tr('رقم الصفحة بين ٠ و ٦٠٣'));
  plan = { start: todayStr(), days: d, from: f, pointer: f, done: plan ? plan.done || 0 : 0 };
  store.set('plan', plan); $('#sheet').hidden = true; renderHome();
};

/* stats */
function renderStats() {
  const t = todayStr();
  const week = [...Array(7)].map((_, i) => { const k = dkey(dnum(t) - 6 + i); return { k, v: log[k] || 0 }; });
  const max = Math.max(1, ...week.map((w) => w.v));
  const pct = plan ? Math.round(plan.pointer / TOTAL * 100) : 0;
  const prog = plan ? `<div class="group"><h2>${tr('الختمة الحالية')}</h2><div class="bar"><i style="width:${pct}%"></i></div><p class="note">${tr('{p} من {t} صفحة · {c}٪', { p: nf.format(plan.pointer), t: nf.format(TOTAL), c: nf.format(pct) })}</p></div>` : '';
  const cols = week.map((w) => `<div class="col"><div class="bw"><i style="height:${Math.round(w.v / max * 100)}%"></i></div><span>${nf.format(w.v)}</span><small>${new Date(w.k).toLocaleDateString(lang, { weekday: 'short', timeZone: 'UTC' })}</small></div>`).join('');
  $('#stats').innerHTML = `<h2 class="sh">${tr('إحصائياتك')}</h2><div class="tiles">
    <div class="tile"><b>${nf.format(streak())}</b><span>${tr('أيام متتالية')}</span></div>
    <div class="tile"><b>${nf.format(log[t] || 0)}</b><span>${tr('صفحات اليوم')}</span></div>
    <div class="tile"><b>${nf.format(totalRead())}</b><span>${tr('إجمالي الصفحات')}</span></div>
    <div class="tile"><b>${nf.format(plan?.done || 0)}</b><span>${tr('ختمات مكتملة')}</span></div></div>
    ${prog}<div class="group"><h2>${tr('آخر ٧ أيام')}</h2><div class="week">${cols}</div></div>`;
}

/* page reader */
const stripB = (t, s, n) => (n === 1 && s !== 1 && s !== 9 && plain(t.split(' ')[0]) === 'بسم') ? t.split(' ').slice(4).join(' ') : t;
async function getPage(n) {
  let d = store.get('p' + n, null);
  if (d) return d;
  const r = await getJSON(`${API}/page/${n}/quran-uthmani`);
  d = r.data.ayahs.map((a) => ({ n: a.numberInSurah, s: a.surah.number, name: a.surah.name, t: stripB(a.text, a.surah.number, a.numberInSurah) }));
  store.set('p' + n, d); return d;
}
function renderPage(n, ayahs) {
  const sec = document.createElement('section'); sec.className = 'pg';
  let p = null, last = 0;
  ayahs.forEach((a) => {
    if (a.s !== last) {
      last = a.s; p = null;
      if (a.n === 1) {
        const m = surahs[a.s - 1];
        const b = document.createElement('div'); b.className = 'banner';
        b.innerHTML = '<div class="qfont"></div><small></small>';
        b.firstChild.textContent = a.name;
        b.lastChild.textContent = m ? meta(m) : '';
        sec.append(b);
        if (a.s !== 1 && a.s !== 9) {
          const q = document.createElement('p'); q.className = 'bism qfont';
          q.textContent = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'; sec.append(q);
        }
      }
    }
    if (!p) { p = document.createElement('p'); p.className = 'ayat qfont'; sec.append(p); }
    const sp = document.createElement('span'); sp.className = 'ayah'; sp.dataset.n = a.n; sp.dataset.s = a.s;
    sp.append(a.t + ' ');
    const e = document.createElement('span'); e.className = 'end'; e.textContent = '﴿' + nf.format(a.n) + '﴾';
    sp.append(e, ' '); p.append(sp);
  });
  const done = plan && n <= plan.pointer;
  const f = document.createElement('div'); f.className = 'pgend';
  f.innerHTML = '<span></span><button class="btn pgdone"></button>';
  f.firstChild.textContent = tr('صفحة {n}', { n: nf.format(n) });
  const bt = f.lastChild; bt.dataset.p = n; bt.textContent = tr(done ? 'تم ✓' : 'أنهيت حتى هنا'); bt.disabled = !!done;
  sec.append(f); return sec;
}
function openWird(a, b) {
  pageMode = true; current = 0; wr = { next: a, to: b, busy: false };
  const rd = $('#reader');
  rd.hidden = false; $('#tabs').hidden = true; rd.scrollTop = 0;
  if (history.state?.r !== 1) history.pushState({ r: 1 }, '');
  $('#rtitle').textContent = a === b ? tr('صفحة {n}', { n: nf.format(a) }) : tr('الورد · صفحات {a} – {b}', { a: nf.format(a), b: nf.format(b) });
  $('#text').innerHTML = '<div id="sentinel" class="msg">' + tr('جارٍ التحميل…') + '</div>';
  io?.disconnect();
  io = new IntersectionObserver((es) => { if (es[0].isIntersecting) loadMore(); }, { root: rd, rootMargin: '400px' });
  io.observe($('#sentinel'));
}
async function loadMore() {
  const me = wr;
  if (!me || me.busy || me.next > me.to) return;
  me.busy = true;
  const n = me.next, sen = $('#sentinel');
  try {
    const d = await getPage(n);
    if (wr !== me) return;
    $('#text').insertBefore(renderPage(n, d), sen);
    me.next++;
    sen.textContent = me.next > me.to ? '' : tr('جارٍ التحميل…');
  } catch {
    if (wr !== me) return;
    sen.innerHTML = tr('تعذّر تحميل الصفحة. تأكد من الاتصال بالإنترنت.') + '<br><button class="btn">' + tr('إعادة المحاولة') + '</button>';
    sen.querySelector('button').onclick = () => { sen.textContent = tr('جارٍ التحميل…'); loadMore(); };
    me.busy = false; return;
  }
  me.busy = false;
  if (me.next <= me.to && sen.getBoundingClientRect().top < innerHeight + 400) loadMore();
}

/* ---------- memorization (spaced repetition) ---------- */
const STEPS = [1, 2, 4, 8, 16, 32];   // days until the next review, by level
let memo = store.get('memo', []);     // [{ id, s, a, b, lvl, due }]
let rv = null;                        // current review session
const saveMemo = () => store.set('memo', memo);
const dueList = () => memo.filter((m) => m.due <= todayStr());
const addDays = (n) => dkey(dnum(todayStr()) + n);
const refOf = (m) => {
  const s = surahs[m.s - 1];
  const nm = s ? sn(s) : m.s;
  return m.a === m.b ? tr('سورة {s} · الآية {n}', { s: nm, n: nf.format(m.a) }) : tr('سورة {s} · الآيات {a}–{b}', { s: nm, a: nf.format(m.a), b: nf.format(m.b) });
};
async function getSurah(n) {
  let a = store.get('s' + n, null);
  if (a) return a;
  const r = await getJSON(`${API}/surah/${n}/quran-uthmani`);
  a = cleanAyahs(n, r.data.ayahs); store.set('s' + n, a); return a;
}

function renderMemo() {
  const due = dueList().length;
  $('#memo').innerHTML = `<div class="card"><p class="label">${tr('مراجعة اليوم')}</p>
    <p class="wt">${due ? tr('{n} للمراجعة', { n: nf.format(due) }) : tr('لا توجد مراجعات اليوم')}</p>
    <div class="row"><button class="btn" id="m-start" ${due ? '' : 'disabled'}>${tr('ابدأ المراجعة')}</button>
    <button class="btn ghost" id="m-add">${tr('إضافة آيات')}</button></div></div><div id="m-list"></div>`;
  $('#m-start').onclick = startReview; $('#m-add').onclick = openMemoSheet;
  const list = $('#m-list');
  if (!memo.length) { list.innerHTML = '<p class="msg">' + tr('أضف الآيات التي تحفظها، ونذكّرك بمراجعتها في الوقت المناسب.') + '</p>'; return; }
  memo.forEach((m) => {
    const it = document.createElement('div'); it.className = 'item';
    it.innerHTML = '<div class="t"><b></b><span></span></div><span class="dots"></span><button class="btn ghost small rec"></button><button class="del" aria-label="' + tr('حذف') + '">×</button>';
    it.querySelector('.rec').textContent = tr('تسميع'); it.querySelector('.rec').onclick = () => startPractice(m.id);
    it.querySelector('b').textContent = refOf(m);
    it.querySelector('.t span').textContent = (m.due <= todayStr()
      ? tr('للمراجعة اليوم') : tr('المراجعة بعد {n} يوم', { n: nf.format(dnum(m.due) - dnum(todayStr())) }))
      + (m.last ? ' · ' + tr('آخر تسميع: {p}٪', { p: nf.format(Math.round(m.last.ok / m.last.total * 100)) }) : '');
    it.querySelector('.dots').textContent = '●'.repeat(m.lvl) + '○'.repeat(STEPS.length - m.lvl);
    it.querySelector('.del').onclick = () => {
      if (confirm(tr('حذف هذه الآيات من قائمة الحفظ؟'))) { memo = memo.filter((x) => x.id !== m.id); saveMemo(); renderMemo(); }
    };
    list.appendChild(it);
  });
}

/* add ayahs */
function openMemoSheet() {
  const sel = $('#m-surah');
  if (!sel.options.length) surahs.forEach((s) => sel.add(new Option(nf.format(s.number) + '. ' + shortName(s.name), s.number)));
  if (!sel.options.length) return toast(tr('انتظر تحميل قائمة السور'));
  $('#m-from').value = 1; $('#m-to').value = 1; $('#msheet').hidden = false;
}
$('#m-cancel').onclick = () => ($('#msheet').hidden = true);
$('#m-ok').onclick = () => {
  const s = +$('#m-surah').value, a = Math.round(+$('#m-from').value), b = Math.round(+$('#m-to').value);
  const max = surahs[s - 1].numberOfAyahs;
  if (!(a >= 1 && b >= a && b <= max)) return toast(tr('تأكد من أرقام الآيات، السورة فيها {n} آية', { n: nf.format(max) }));
  if (b - a + 1 > 20) return toast(tr('الحد الأقصى ٢٠ آية في المرة الواحدة'));
  memo.push({ id: Date.now(), s, a, b, lvl: 0, due: todayStr() }); saveMemo();
  $('#msheet').hidden = true; renderMemo();
};

/* review session */
function startReview() {
  rv = { queue: dueList().map((m) => m.id), i: 0, good: 0 };
  $('#review').hidden = false; $('#tabs').hidden = true; showCard();
}
function startPractice(id) {        // recite one memorized item any time, without changing its review schedule
  rv = { queue: [id], i: 0, good: 0, practice: true };
  $('#review').hidden = false; $('#tabs').hidden = true; showCard();
}
function closeReview() { stopRecite(); stopAudio(); rv = null; $('#review').hidden = true; $('#tabs').hidden = false; renderMemo(); }
$('#r-close').onclick = closeReview;

async function showCard() {
  const body = $('#r-body');
  if (rv.i >= rv.queue.length) {
    if (rv.practice) return closeReview();
    $('#r-count').textContent = '';
    body.innerHTML = `<p class="wt" style="text-align:center">${tr('انتهت المراجعة')}</p>
      <p class="msg">${tr('حفظتها: {g} من {t}', { g: nf.format(rv.good), t: nf.format(rv.queue.length) })}</p>
      <button class="btn" id="r-end" style="width:100%">${tr('تم')}</button>`;
    $('#r-end').onclick = closeReview; return;
  }
  const cur = rv, m = memo.find((x) => x.id === cur.queue[cur.i]);
  $('#r-count').textContent = tr('{i} من {t}', { i: nf.format(cur.i + 1), t: nf.format(cur.queue.length) });
  body.innerHTML = '<p class="r-ref"></p><p class="r-ayat qfont r-hint">' + tr('جارٍ التحميل…') + '</p><div class="r-actions"></div>';
  body.querySelector('.r-ref').textContent = refOf(m);
  const p = body.querySelector('.r-ayat'), acts = body.querySelector('.r-actions');
  let ay;
  try { ay = (await getSurah(m.s)).filter((x) => x.n >= m.a && x.n <= m.b); }
  catch { p.textContent = tr('تعذّر تحميل الآيات. تأكد من الاتصال بالإنترنت.'); return; }
  if (rv !== cur) return;
  const text = ay.map((x) => x.t + ' ﴿' + nf.format(x.n) + '﴾').join(' ');
  p.textContent = ay[0].t.split(' ')[0] + ' …';
  acts.innerHTML = '<button class="btn" id="r-recite">' + tr('تسميع بالصوت') + '</button><button class="btn warn" id="r-show">' + tr('أظهر الآية') + '</button><button class="btn warn" id="r-listen">' + tr('استمع') + '</button>';
  $('#r-recite').onclick = () => openRecite(m, ay, !!cur.practice);
  $('#r-listen').onclick = () => {
    if (aq) return stopAudio();
    const whole = !!surahVoice(settings.voice);   // full-surah reciters have no verse files: use a verse-by-verse voice here
    if (whole) toast(tr('للمراجعة يُشغَّل صوت العفاسي آية بآية'));
    $('#r-listen').textContent = tr('إيقاف'); playFrom(ay.map((x) => ({ s: m.s, n: x.n })), whole ? 'ar.alafasy' : settings.voice);
  };
  $('#r-show').onclick = () => {
    stopAudio();
    p.textContent = text; p.classList.remove('r-hint');
    acts.innerHTML = '<button class="btn warn" id="r-no">' + tr('نسيتها') + '</button><button class="btn" id="r-yes">' + tr('حفظتها') + '</button>';
    $('#r-no').onclick = () => grade(m, false);
    $('#r-yes').onclick = () => grade(m, true);
  };
}
function grade(m, ok) {
  stopRecite(); stopAudio();
  if (!rv.practice) {
    m.lvl = ok ? Math.min(STEPS.length, m.lvl + 1) : 0;
    m.due = addDays(ok ? STEPS[m.lvl - 1] : 1);
    saveMemo(); if (ok) rv.good++;
  }
  rv.i++; showCard();
}

/* ---------- recite by voice (Tarteel-style check, approximate) ---------- */
const SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
// compare words by their letters only: no vowels, no alef/hamza (the Uthmani script drops some alefs that speech recognition writes)
const nrm = (s) => plain(s).replace(/[ءئؤا]/g, '').replace(/[^\u0621-\u064A]/g, '');
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let k = 1; k <= b.length; k++) d[0][k] = k;
  for (let i = 1; i <= a.length; i++) for (let k = 1; k <= b.length; k++)
    d[i][k] = Math.min(d[i - 1][k] + 1, d[i][k - 1] + 1, d[i - 1][k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const sameWord = (a, b) => !!a && !!b && (a === b || lev(a, b) <= Math.floor(Math.max(a.length, b.length) / 4));
/* E: expected words, R: heard words (R.k normalized, R.raw as heard). Returns a status per expected word:
   ok / bad (said another word) / skip (not said) / pend (not reached yet, only while still listening) */
function alignWords(E, R, finish) {
  const n = E.length, m = R.length, D = [], B = [];
  for (let i = 0; i <= m; i++) { D.push(new Array(n + 1).fill(0)); B.push(new Array(n + 1).fill(0)); }
  for (let i = 1; i <= m; i++) { D[i][0] = i; B[i][0] = 1; }
  for (let k = 1; k <= n; k++) { D[0][k] = k; B[0][k] = 2; }
  for (let i = 1; i <= m; i++) for (let k = 1; k <= n; k++) {
    let best = D[i - 1][k - 1] + (sameWord(R[i - 1].k, E[k - 1]) ? 0 : 1), op = 0;
    if (D[i - 1][k] + 1 < best) { best = D[i - 1][k] + 1; op = 1; }
    if (D[i][k - 1] + 1 < best) { best = D[i][k - 1] + 1; op = 2; }
    D[i][k] = best; B[i][k] = op;
  }
  let k = n;
  if (!finish) { let bs = Infinity; for (let x = 0; x <= n; x++) if (D[m][x] <= bs) { bs = D[m][x]; k = x; } }
  const st = new Array(n).fill(finish ? 'skip' : 'pend'), heard = new Array(n).fill('');
  for (let x = 0; x < k; x++) st[x] = 'skip';
  let i = m;
  while (i > 0 || k > 0) {
    const op = B[i][k];
    if (i > 0 && k > 0 && op === 0) { const same = sameWord(R[i - 1].k, E[k - 1]); st[k - 1] = same ? 'ok' : 'bad'; if (!same) heard[k - 1] = R[i - 1].raw; i--; k--; }
    else if (i > 0 && (k === 0 || op === 1)) i--;
    else { st[k - 1] = 'skip'; k--; }
  }
  return { st, heard };
}
let rc = null;      // the recitation check that is open
function stopRecite() {
  if (!rc) return;
  rc.listening = false; rc.done = true; clearTimeout(rc.timer);
  try { rc.rec && rc.rec.abort(); } catch {}
  rc = null;
}
const recErr = (e) => (e === 'not-allowed' || e === 'service-not-allowed' ? 'لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفح (ويعمل التسميع عبر رابط https).'
  : e === 'audio-capture' ? 'لا يوجد ميكروفون متاح.' : e === 'network' ? 'يحتاج التسميع اتصالاً بالإنترنت.' : 'تعذّر التسميع. حاول مرة أخرى.');
function openRecite(m, ay, practice) {
  stopAudio(); stopRecite();
  const body = $('#r-body');
  const words = []; let idx = 0;
  ay.forEach((a) => {
    a.t.split(/\s+/).filter(Boolean).forEach((t) => { const k = nrm(t); words.push({ t, k, idx: k ? idx++ : -1 }); });
    words.push({ t: '﴿' + nf.format(a.n) + '﴾', k: '', idx: -1 });
  });
  const E = words.filter((w) => w.k).map((w) => w.k);
  body.innerHTML = '<p class="r-ref"></p><div class="rc qfont"></div><p class="rc-state"></p><div class="rc-sum"></div><div class="r-actions"></div><p class="note rc-note"></p>';
  body.querySelector('.r-ref').textContent = refOf(m);
  body.querySelector('.rc-note').textContent = tr('التسميع تقريبي: لا يكشف أخطاء التشكيل والتجويد ولا يغني عن معلّم. يُعالَج الصوت عبر خدمة التعرّف على الكلام في متصفحك (قد يُرسل إلى جوجل).');
  const box = body.querySelector('.rc'), state = body.querySelector('.rc-state'), sum = body.querySelector('.rc-sum'), acts = body.querySelector('.r-actions');
  const me = (rc = { listening: false, acc: '', fin: '', int: '', peek: false, done: false, phase: 'ready', rec: null, timer: null, mistakes: 0 });

  function draw(finish) {
    const R = (me.acc + ' ' + me.fin + ' ' + me.int).split(/\s+/).filter(Boolean).map((raw) => ({ raw, k: nrm(raw) })).filter((x) => x.k);
    const res = alignWords(E, R, finish);
    box.textContent = '';
    words.forEach((w) => {
      const s = document.createElement('span');
      if (w.idx < 0) { s.className = 'wm'; s.textContent = w.t; box.append(s, ' '); return; }
      const st = res.st[w.idx];
      s.className = 'w ' + st + (st === 'pend' && me.peek ? ' peek' : '');
      s.textContent = w.t;
      if (st === 'bad') s.title = res.heard[w.idx];
      box.append(s, ' ');
    });
    return res;
  }
  function render() {
    acts.textContent = '';
    const add = (cls, txt, fn) => { const b = document.createElement('button'); b.className = ('btn ' + cls).trim(); b.textContent = txt; b.onclick = fn; acts.append(b); };
    if (me.phase === 'done') {
      add('warn', tr('إعادة'), () => { me.phase = 'ready'; me.acc = me.fin = me.int = ''; me.done = false; sum.textContent = ''; draw(false); render(); });
      if (practice) add('', tr('تم'), closeReview);
      else { add('warn', tr('نسيتها'), () => grade(m, false)); add(me.mistakes ? 'warn' : '', tr('حفظتها'), () => grade(m, true)); }
    } else {
      add(me.phase === 'listening' ? 'danger' : '', tr(me.phase === 'listening' ? 'إيقاف التسميع' : 'ابدأ التسميع'), me.phase === 'listening' ? end : begin);
      add('warn', tr(me.peek ? 'إخفاء الآيات' : 'إظهار الآيات'), () => { me.peek = !me.peek; draw(false); render(); });
    }
  }
  function summary() {
    const res = draw(true), total = E.length, okN = res.st.filter((x) => x === 'ok').length, mist = [];
    words.forEach((w) => {
      if (w.idx < 0) return;
      if (res.st[w.idx] === 'bad') mist.push(tr('قلتَ «{h}» والصواب «{c}»', { h: res.heard[w.idx], c: w.t }));
      else if (res.st[w.idx] === 'skip') mist.push(tr('كلمة متخطاة: «{c}»', { c: w.t }));
    });
    m.last = { ok: okN, total, d: todayStr() }; saveMemo();
    me.mistakes = mist.length; sum.textContent = '';
    const h = document.createElement('p'); h.className = 'wt';
    h.textContent = mist.length ? tr('كلمات صحيحة: {ok} من {t}', { ok: nf.format(okN), t: nf.format(total) }) : tr('ما شاء الله! بدون أخطاء');
    sum.append(h);
    if (mist.length) { const ul = document.createElement('ul'); mist.slice(0, 40).forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); }); sum.append(ul); }
    state.textContent = '';
  }
  function finalize() {
    if (me.done) return;
    me.done = true; me.listening = false; clearTimeout(me.timer);
    me.acc += ' ' + me.fin + ' ' + me.int; me.fin = me.int = '';
    me.phase = 'done'; summary(); render();
  }
  function end() {
    if (!me.listening) return;
    me.listening = false; clearTimeout(me.timer);
    try { me.rec.stop(); } catch {}
    setTimeout(finalize, 900);       // in case the browser never reports that recognition ended
  }
  function begin() {
    if (!SRec) { state.textContent = tr('المتصفح لا يدعم التعرّف على الصوت. جرّب Chrome أو Edge.'); return; }
    me.acc = me.fin = me.int = ''; me.done = false; sum.textContent = '';
    const rec = (me.rec = new SRec());
    rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = (e) => {
      let f = '', t = '';
      for (let x = 0; x < e.results.length; x++) (e.results[x].isFinal ? (f += ' ' + e.results[x][0].transcript) : (t += ' ' + e.results[x][0].transcript));
      me.fin = f; me.int = t;
      const res = draw(false);
      clearTimeout(me.timer);        // the last word was reached: finish after a moment of silence
      if (res.st[E.length - 1] === 'ok' || res.st[E.length - 1] === 'bad') me.timer = setTimeout(end, 1500);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      me.listening = false; me.phase = 'ready'; state.textContent = tr(recErr(e.error)); render();
    };
    rec.onend = () => {
      if (me.listening) { me.acc += ' ' + me.fin + ' ' + me.int; me.fin = me.int = ''; try { rec.start(); } catch {} }   // browsers stop after a pause: keep going
      else if (!me.done && me.phase === 'listening') finalize();
    };
    try { rec.start(); } catch { state.textContent = tr('تعذّر تشغيل الميكروفون.'); return; }
    me.listening = true; me.phase = 'listening'; state.textContent = tr('جارٍ الاستماع…');
    draw(false); render();
  }
  draw(false); render();
}

/* ---------- tafsir (Al-Muyassar) ---------- */
let sel = null; // { s: surah number, n: ayah number, el: the ayah element }
async function getTafsir(s) {
  let t = store.get('t' + s, null);
  if (t) return t;
  const r = await getJSON(`${API}/surah/${s}/ar.muyassar`);
  t = r.data.ayahs.map((a) => a.text); store.set('t' + s, t); return t;
}
function showBar(a) {
  sel = { s: a.dataset.s ? +a.dataset.s : current, n: +a.dataset.n, el: a };
  const s = surahs[sel.s - 1];
  $('#a-ref').textContent = tr('سورة {s} · الآية {n}', { s: s ? sn(s) : sel.s, n: nf.format(sel.n) });
  $('#abar').hidden = false; setPlayLabel();
}
$('#a-save').onclick = () => { if (sel) { save(sel.n, sel.s); toast(tr('تم حفظ المكان')); } };
/* tafsir sources (the list comes from the service; Al-Muyassar is always available) */
let tafsirs = store.get('tafsirs', null) || [{ id: 'ar.muyassar', name: 'التفسير الميسر', en: 'Al-Muyassar tafsir' }];
const tcache = {};
function fillTafsirs() {
  if (!tafsirs.some((x) => x.id === settings.tafsir)) settings.tafsir = 'ar.muyassar';
  const sel = $('#t-src'); sel.textContent = '';
  tafsirs.forEach((x) => sel.add(new Option(lang === 'en' && x.en ? x.en : x.name, x.id)));
  sel.value = settings.tafsir; sel.hidden = tafsirs.length < 2;
}
async function loadTafsirs() {
  fillTafsirs();
  try {
    const r = await getJSON(`${API}/edition?format=text&language=ar&type=tafsir`);
    const list = r.data.map((e) => ({ id: e.identifier, name: e.name, en: e.englishName }));
    if (list.length >= 2 && list.some((x) => x.id === 'ar.muyassar')) { tafsirs = list; store.set('tafsirs', list); fillTafsirs(); }
  } catch {}
}
async function tafsirText(s, n, ed) {
  if (ed === 'ar.muyassar') return (await getTafsir(s))[n - 1] || '';
  const k = ed + ':' + s + ':' + n;
  if (!(k in tcache)) tcache[k] = (await getJSON(`${API}/ayah/${s}:${n}/${ed}`)).data.text;
  return tcache[k];
}
/* Some tafsir entries only point elsewhere ("سبق الكلام ... في أول سورة البقرة" or "... في الآية رقم 13").
   Find those pointers and fetch what they point to, so every ayah gets a real explanation. */
async function findRefs(text, s, n) {
  const t = plain(text || '');
  if (!/(سبق|تقدم|مضي)/.test(t)) return [];
  const refs = [];
  const x = surahs.find((m) => m.number !== s &&
    new RegExp('اول\\s+سوره\\s+' + plain(shortName(m.name)).replace(/\s+/g, '\\s+') + '(?![\\u0621-\\u064A])').test(t));
  if (x) refs.push({ s: x.number, n: 1, label: tr('تفسير أول سورة {s}', { s: sn(x) }) });
  const am = t.match(/ايه\s*(?:رقم\s*)?([0-9\u0660-\u0669]+)/);
  if (am) {
    const k = +am[1].replace(/[\u0660-\u0669]/g, (c) => c.charCodeAt(0) - 0x660);
    if (k >= 1 && k !== n && k <= (surahs[s - 1]?.numberOfAyahs || 0)) refs.push({ s, n: k, label: tr('تفسير الآية {n}', { n: nf.format(k) }) });
  }
  return Promise.all(refs.map(async (r) => ({ ...r, text: await tafsirText(r.s, r.n, settings.tafsir) })));
}
let tview = null; // { s, n }
async function showTafsir(s, n) {
  const cur = (tview = { s, n }), m = surahs[s - 1], ed = settings.tafsir;
  $('#t-ref').textContent = tr('سورة {s} · الآية {n}', { s: m ? sn(m) : s, n: nf.format(n) });
  $('#t-prev').disabled = n <= 1; $('#t-next').disabled = !m || n >= m.numberOfAyahs;
  $('#t-ayah').textContent = ''; $('#t-text').textContent = tr('جارٍ التحميل…'); $('#t-refs').textContent = '';
  $('#t-note').textContent = tr('المصدر: {name} · alquran.cloud', { name: (() => { const x = tafsirs.find((y) => y.id === ed); return x ? (lang === 'en' && x.en ? x.en : x.name) : ed; })() });
  $('#tsheet').hidden = false;
  const el = findAyah(s, n);                       // keep the reader in step with the tafsir
  if (el) {
    document.querySelectorAll('.ayah.cur').forEach((x) => x.classList.remove('cur'));
    el.classList.add('cur'); showBar(el); el.scrollIntoView({ block: 'nearest' });
  }
  try {
    const [ay, text] = await Promise.all([getSurah(s).then((a) => a.find((x) => x.n === n)), tafsirText(s, n, ed)]);
    if (tview !== cur) return;
    $('#t-ayah').textContent = ay ? ay.t : '';
    $('#t-text').textContent = text || tr('لا يوجد تفسير لهذه الآية');
    const refs = await findRefs(text, s, n);
    if (tview !== cur) return;
    refs.filter((r) => r.text).forEach((r) => {
      const d = document.createElement('div'); d.className = 't-ref'; d.innerHTML = '<b></b><p></p>';
      d.querySelector('b').textContent = tr('وفي ذلك: {l}', { l: r.label }); d.querySelector('p').textContent = r.text;
      $('#t-refs').append(d);
    });
  } catch { if (tview === cur) $('#t-text').textContent = tr('تعذّر تحميل التفسير. تأكد من الاتصال بالإنترنت.'); }
}
$('#a-tafsir').onclick = () => { if (sel) showTafsir(sel.s, sel.n); };
$('#t-prev').onclick = () => { if (tview && tview.n > 1) showTafsir(tview.s, tview.n - 1); };
$('#t-next').onclick = () => { if (tview) showTafsir(tview.s, tview.n + 1); };
$('#t-src').addEventListener('change', (e) => {
  settings.tafsir = e.target.value; store.set('settings', settings);
  if (tview) showTafsir(tview.s, tview.n);
});
$('#t-close').onclick = () => { $('#tsheet').hidden = true; tview = null; };

/* ---------- prayer times & qibla ---------- */
const AMMAN = { lat: 31.9539, lng: 35.9106, label: 'عمّان' };
const KAABA = { lat: 21.4225, lng: 39.8262 };
const PRAYERS = [['Fajr', 'الفجر'], ['Sunrise', 'الشروق'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
let nf2 = new Intl.NumberFormat('ar-EG', { minimumIntegerDigits: 2 });
let loc = store.get('loc', null);   // { lat, lng, label }
let pt = null, ptTimer = null;      // today's times for the current location

const toMin = (s) => { const [h, m] = s.slice(0, 5).split(':').map(Number); return h * 60 + m; };
const fmt12 = (s) => { const m = toMin(s), h = Math.floor(m / 60); return nf2.format((h % 12) || 12) + ':' + nf2.format(m % 60) + ' ' + tr(h >= 12 ? 'م' : 'ص'); };
function nowSec(tz) {                // seconds since midnight at the prayer location
  let d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
  try {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    const g = (t) => +p.find((x) => x.type === t).value;
    h = g('hour'); m = g('minute'); s = g('second');
  } catch {}
  return h * 3600 + m * 60 + s;
}
function qibla(lat, lng) {           // bearing from north, clockwise, in degrees
  const r = Math.PI / 180, dl = (KAABA.lng - lng) * r, p1 = lat * r, p2 = KAABA.lat * r;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / r + 360) % 360;
}
async function getTimes() {
  const d = new Date(), key = todayStr() + '|' + loc.lat.toFixed(2) + ',' + loc.lng.toFixed(2);
  const c = store.get('pt', null);
  if (c && c.key === key) return c;
  const dd = String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear();
  const inJordan = loc.lat > 29 && loc.lat < 33.5 && loc.lng > 34.8 && loc.lng < 39.3;
  // method 23 = Jordan's Ministry of Awqaf; elsewhere the service picks the closest authority
  const r = await getJSON(`https://api.aladhan.com/v1/timings/${dd}?latitude=${loc.lat}&longitude=${loc.lng}${inJordan ? '&method=23' : ''}`);
  const o = { key, tz: r.data.meta.timezone, times: Object.fromEntries(PRAYERS.map(([k]) => [k, r.data.timings[k].slice(0, 5)])) };
  store.set('pt', o); return o;
}
function setLoc(l) { loc = l; store.set('loc', l); renderPrayer(); }
function useGPS() {
  if (!navigator.geolocation) return toast(tr('المتصفح لا يدعم تحديد الموقع'));
  toast(tr('جارٍ تحديد الموقع…'));
  navigator.geolocation.getCurrentPosition(
    (p) => setLoc({ lat: p.coords.latitude, lng: p.coords.longitude, label: 'موقعك الحالي' }),
    () => toast(tr('تعذّر تحديد الموقع. اسمح بالوصول للموقع أو اختر عمّان')),
    { timeout: 10000, maximumAge: 600000 });
}

async function renderPrayer() {
  clearInterval(ptTimer); stopCompass();
  const box = $('#prayer');
  if (!loc) {
    box.innerHTML = `<div class="card"><p class="label">${tr('المواقيت والقبلة')}</p><p class="wt">${tr('حدّد موقعك')}</p>
      <p class="meta">${tr('نحتاجه لحساب مواقيت الصلاة واتجاه القبلة. تُرسل الإحداثيات لخدمة المواقيت (aladhan.com) فقط.')}</p>
      <div class="row"><button class="btn" id="p-gps">${tr('استخدم موقعي')}</button><button class="btn ghost" id="p-amman">${tr('عمّان')}</button></div></div>`;
    $('#p-gps').onclick = useGPS; $('#p-amman').onclick = () => setLoc(AMMAN); return;
  }
  box.innerHTML = '<p class="msg">' + tr('جارٍ التحميل…') + '</p>';
  try { pt = await getTimes(); }
  catch {
    box.innerHTML = '<p class="msg">' + tr('تعذّر تحميل المواقيت. تأكد من الاتصال بالإنترنت.') + '<br><button class="btn" id="p-retry">' + tr('إعادة المحاولة') + '</button></p>';
    $('#p-retry').onclick = renderPrayer; return;
  }
  const q = qibla(loc.lat, loc.lng);
  box.innerHTML = `<div class="card"><p class="label">${tr('الصلاة القادمة')}</p><p class="wt" id="p-next"></p><p class="count" id="p-count"></p>
      <div class="row"><button class="btn ghost" id="p-loc"></button><button class="btn ghost" id="p-adhan"></button></div></div>
    <div class="group" id="p-list"></div>
    <div class="group"><h2>${tr('اتجاه القبلة')}</h2><p id="q-deg"></p>
      <div class="dial" id="dial"><div class="needle" id="needle"></div></div>
      <button class="btn" id="q-start" style="width:100%">${tr('تشغيل البوصلة')}</button><p class="note" id="q-note"></p></div>`;
  $('#p-loc').textContent = tr('{l} · تغيير الموقع', { l: tr(loc.label) });
  $('#p-loc').onclick = () => { loc = null; store.set('loc', null); renderPrayer(); };
  labelAdhanBtn(); $('#p-adhan').onclick = () => setAdhan(!settings.adhan.on);
  $('#p-list').innerHTML = PRAYERS.map(([k, n]) => `<div class="prow${k === 'Sunrise' ? ' dim' : ''}" data-k="${k}"><span>${tr(n)}</span><span>${fmt12(pt.times[k])}</span></div>`).join('');
  $('#q-deg').textContent = tr('القبلة {d}° من جهة الشمال (باتجاه عقارب الساعة)', { d: nf.format(Math.round(q)) });
  $('#needle').style.transform = `rotate(${q}deg)`;
  $('#q-start').onclick = () => startCompass(q);
  tickPrayer(); ptTimer = setInterval(tickPrayer, 1000);
}
function tickPrayer() {
  if (!pt || !$('#p-next')) return;
  const now = nowSec(pt.tz);
  const list = PRAYERS.filter(([k]) => k !== 'Sunrise').map(([k, n]) => ({ k, n, s: toMin(pt.times[k]) * 60 }));
  let nx = list.find((x) => x.s > now), add = 0;
  if (!nx) { nx = list[0]; add = 86400; }   // after Isha: Fajr of tomorrow (approximated by today's time)
  const left = nx.s + add - now;
  $('#p-next').textContent = tr(nx.n);
  $('#p-count').textContent = nf2.format(Math.floor(left / 3600)) + ':' + nf2.format(Math.floor(left % 3600 / 60)) + ':' + nf2.format(left % 60);
  document.querySelectorAll('.prow').forEach((r) => r.classList.toggle('now', r.dataset.k === nx.k));
}

/* compass (phone sensors) */
let compassEv = null, compassFn = null;
function stopCompass() { if (compassFn) window.removeEventListener(compassEv, compassFn, true); compassFn = null; }
async function startCompass(q) {
  const note = (t) => { $('#q-note').textContent = t; };
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission &&
        (await DeviceOrientationEvent.requestPermission()) !== 'granted') return note(tr('لم يُسمح بالوصول إلى حساس الاتجاه.'));
  } catch { return note(tr('تعذّر تشغيل البوصلة.')); }
  stopCompass();
  compassEv = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  let got = false;
  compassFn = (e) => {
    const h = e.webkitCompassHeading ?? (e.alpha == null ? null : (360 - e.alpha) % 360);
    if (h == null || isNaN(h)) return;
    if (!got) { got = true; $('#dial').classList.add('live'); note(tr('ضع الهاتف أفقياً. عندما يصير الرمز للأعلى فأنت باتجاه القبلة.')); }
    const a = (q - h + 360) % 360;
    $('#needle').style.transform = `rotate(${a}deg)`;
    $('#dial').classList.toggle('ok', a < 4 || a > 356);
  };
  window.addEventListener(compassEv, compassFn, true);
  note(tr('جارٍ قراءة الحساس…'));
  setTimeout(() => { if (!got) note(tr('لا توجد قراءة من الحساس. جرّب على الهاتف، أو استخدم الزاوية المكتوبة أعلاه مع بوصلة.')); }, 2500);
}

/* ---------- adhkar (data is in adhkar.js) ---------- */
let az = null; // { cat, i, left }
function renderAdhkarList() {
  const box = $('#az-list');
  if (typeof ADHKAR === 'undefined') { box.innerHTML = '<p class="msg">' + tr('ملف adhkar.js غير موجود. ضعه بجانب index.html.') + '</p>'; return; }
  const key = plain($('#az-q').value.trim()), done = store.get('az', {})[todayStr()] || {};
  box.textContent = '';
  ADHKAR.filter((c) => !key || plain(c.title).includes(key)).forEach((c) => {
    const b = document.createElement('button'); b.className = 'az-row';
    b.innerHTML = '<span class="t"></span><span class="n"></span>';
    b.querySelector('.t').textContent = c.title + (done[c.id] ? ' ✓' : '');
    b.querySelector('.n').textContent = nf.format(c.items.length);
    b.onclick = () => openAdhkar(c.id);
    box.append(b);
  });
  if (!box.children.length) box.innerHTML = '<p class="msg">' + tr('لا توجد نتائج') + '</p>';
}
$('#az-q').addEventListener('input', renderAdhkarList);
function openAdhkar(id) {
  const cat = ADHKAR.find((c) => c.id === id);
  az = { cat, i: 0, left: cat.items[0].c };
  $('#az').hidden = false; $('#tabs').hidden = true; $('#az').scrollTop = 0; showAz();
}
function closeAdhkar() { az = null; $('#az').hidden = true; $('#tabs').hidden = false; renderAdhkarList(); }
$('#az-close').onclick = closeAdhkar;
function azGo(i) { az.i = Math.max(0, i); az.left = az.cat.items[az.i]?.c; $('#az').scrollTop = 0; showAz(); }
function showAz() {
  const set = az.cat, items = set.items, body = $('#az-body');
  $('#az-title').textContent = set.title;
  if (az.i >= items.length) {
    const all = store.get('az', {}), t = todayStr();
    all[t] = Object.assign(all[t] || {}, { [set.id]: true }); store.set('az', all);
    body.innerHTML = '<p class="wt" style="text-align:center">' + tr('تقبّل الله منك') + '</p><p class="msg"></p><button class="btn" id="az-end" style="width:100%">' + tr('تم') + '</button>';
    body.querySelector('.msg').textContent = tr('أتممت: {t}', { t: set.title });
    $('#az-end').onclick = closeAdhkar; return;
  }
  body.innerHTML = `<p class="az-pos"></p><div class="az-text qfont"></div><button class="az-count" id="az-count"></button>
    <p class="az-hint"></p><div class="r-actions"><button class="btn warn" id="az-prev">${tr('السابق')}</button><button class="btn warn" id="az-next">${tr('تخطي')}</button></div>`;
  body.querySelector('.az-pos').textContent = tr('{i} من {t}', { i: nf.format(az.i + 1), t: nf.format(items.length) });
  body.querySelector('.az-text').textContent = items[az.i].t;
  const cnt = body.querySelector('#az-count');
  cnt.textContent = nf.format(az.left);
  body.querySelector('.az-hint').textContent = tr(items[az.i].c > 1 ? 'اضغط الدائرة عند كل مرة' : 'اضغط الدائرة عند الانتهاء');
  cnt.onclick = () => {
    navigator.vibrate?.(15);
    if (--az.left <= 0) azGo(az.i + 1); else cnt.textContent = nf.format(az.left);
  };
  $('#az-prev').onclick = () => azGo(az.i - 1);
  $('#az-next').onclick = () => azGo(az.i + 1);
}

/* ---------- audio recitation (optional) ---------- */
const audio = new Audio();
// aq = { list: [{ s, n }], i, voice }  verse by verse   |   aq = { whole: surahNumber }  one recording for the whole surah
let aq = null;
const urlCache = {};
const pad3 = (n) => String(n).padStart(3, '0');
const isUrl = (id) => (n) => `https://api.islamic.app/v1/audio/surah/${id}/${n}`;   // full-surah recording (redirects to the CDN)
const BASE_VOICES = [    // continuous reciters: one recording for the whole surah. More are added from the service's catalogue
  { id: 'mq:nufais', name: 'أحمد النفيس', en: 'Ahmad Alnufais', url: (n) => `https://server16.mp3quran.net/nufais/Rewayat-Hafs-A-n-Assem/${pad3(n)}.mp3` },
  { id: 'ia:kasib', name: 'أحمد كاسب', en: 'Ahmed Kasib', url: (n) => `https://archive.org/download/Ahmad-Kaseb/${pad3(n)}.mp3` },
  { id: 's:ar.alafasy', name: 'مشاري راشد العفاسي', en: 'Mishary Alafasy', url: isUrl('ar.alafasy') },
  { id: 's:ar.saadalghamdi', name: 'سعد الغامدي', en: 'Saad Al Ghamdi', url: isUrl('ar.saadalghamdi') },
];
let SURAH_VOICES = BASE_VOICES.slice();
function setSurahVoices(extra) {
  const have = new Set(BASE_VOICES.map((v) => v.id));
  SURAH_VOICES = BASE_VOICES.concat(extra.filter((r) => !have.has('s:' + r.identifier))
    .sort((a, b) => (a.englishName || a.identifier).localeCompare(b.englishName || b.identifier))
    .map((r) => ({ id: 's:' + r.identifier, name: r.name || r.englishName || r.identifier, en: r.englishName || r.name, url: isUrl(r.identifier) })));
}
setSurahVoices(store.get('svoices', []));
const surahVoice = (id) => SURAH_VOICES.find((v) => v.id === id);
let pre = null;          // the next verse is downloaded in advance so verse-by-verse playback has no gaps
async function preloadNext(cur) {
  const nx = cur.list[cur.i + 1]; if (!nx) return;
  try {
    const urls = await ayahUrls(nx.s, cur.voice);
    if (aq !== cur) return;
    pre = new Audio(); pre.preload = 'auto'; pre.src = urls[nx.n - 1];
  } catch {}
}
async function ayahUrls(s, voice) {
  const k = voice + ':' + s;
  if (!urlCache[k]) urlCache[k] = (await getJSON(`${API}/surah/${s}/${voice}`)).data.ayahs.map((a) => a.audio);
  return urlCache[k];
}
const findAyah = (s, n) => [...document.querySelectorAll('.ayah')]
  .find((el) => +el.dataset.n === n && (el.dataset.s ? +el.dataset.s === s : s === current));
function playingHere() {
  if (!aq || !sel) return false;
  return aq.whole ? aq.whole === sel.s : document.querySelector('.ayah.playing') === sel.el;
}
function setPlayLabel() {
  const b = $('#a-play'); if (!b) return;
  b.textContent = tr(playingHere() ? (audio.paused ? 'متابعة' : 'إيقاف مؤقت') : (surahVoice(settings.voice) ? 'استماع للسورة' : 'استماع'));
}
async function playCurrent() {
  const cur = aq, it = cur.list[cur.i];
  if (!it) return stopAudio();
  try {
    const urls = await ayahUrls(it.s, cur.voice);
    if (aq !== cur) return;
    audio.src = urls[it.n - 1];
    await audio.play();
  } catch { if (aq === cur) { toast(tr('تعذّر تشغيل الصوت. تأكد من الاتصال بالإنترنت.')); stopAudio(); } return; }
  if (aq !== cur) return;
  preloadNext(cur);
  const el = findAyah(it.s, it.n);
  document.querySelectorAll('.ayah.playing').forEach((x) => x.classList.remove('playing'));
  if (el) { el.classList.add('playing'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); showBar(el); }
  setPlayLabel();
}
function playFrom(list, voice) { aq = { list, i: 0, voice: voice || settings.voice }; playCurrent(); }
function playWhole(s) {            // full-surah reciters: one file per surah, starts from the beginning
  const cur = (aq = { whole: s });
  audio.src = surahVoice(settings.voice).url(s);
  const p = audio.play();
  if (p) p.catch(() => { if (aq === cur) { toast(tr('تعذّر تشغيل الصوت. تأكد من الاتصال بالإنترنت.')); stopAudio(); } });
  setPlayLabel();
}
function stopAudio() {
  aq = null; audio.pause();
  document.querySelectorAll('.ayah.playing').forEach((x) => x.classList.remove('playing'));
  const rl = $('#r-listen'); if (rl) rl.textContent = tr('استمع');
  setPlayLabel();
}
audio.addEventListener('ended', () => { if (!aq) return; if (aq.whole) return stopAudio(); aq.i++; playCurrent(); });
audio.addEventListener('error', () => { if (aq) { toast(tr('تعذّر تشغيل هذه التلاوة. قد لا تتوفر هذه السورة بصوت هذا القارئ، أو لا يوجد اتصال.')); stopAudio(); } });
audio.addEventListener('pause', setPlayLabel);
audio.addEventListener('play', setPlayLabel);
$('#a-play').onclick = () => {
  if (!sel) return;
  if (playingHere()) { audio.paused ? audio.play() : audio.pause(); return; }
  if (surahVoice(settings.voice)) return playWhole(sel.s);
  const all = [...document.querySelectorAll('.ayah')];
  playFrom(all.slice(all.indexOf(sel.el)).map((el) => ({ s: el.dataset.s ? +el.dataset.s : current, n: +el.dataset.n })));
};
const RECITERS = [   // verse-by-verse reciters, always available even if the list cannot be loaded
  { id: 'ar.alafasy', name: 'مشاري راشد العفاسي' },
  { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس' },
  { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد (مرتل)' },
  { id: 'ar.husary', name: 'محمود خليل الحصري' },
  { id: 'ar.minshawi', name: 'محمد صديق المنشاوي' },
  { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي' },
  { id: 'ar.hudhaify', name: 'علي بن عبد الرحمن الحذيفي' },
  { id: 'ar.shaatree', name: 'أبو بكر الشاطري' },
  { id: 'ar.muhammadjibreel', name: 'محمد جبريل' },
  { id: 'ar.abdullahbasfar', name: 'عبد الله بصفر' },
];
const vname = (x) => (lang === 'en' ? (x.en || tr(x.name)) : x.name);
function fillReciters(list) {
  if (!SURAH_VOICES.concat(list).some((x) => x.id === settings.voice)) settings.voice = SURAH_VOICES[0].id;
  ['#reciter', '#a-reciter'].forEach((q) => {
    const box = $(q); box.textContent = '';
    const g1 = document.createElement('optgroup'); g1.label = tr('تلاوة متصلة (السورة كاملة)');
    SURAH_VOICES.forEach((x) => g1.append(new Option(vname(x), x.id)));
    const g2 = document.createElement('optgroup'); g2.label = tr('آية بآية (مع تظليل الآية)');
    list.forEach((x) => g2.append(new Option(vname(x), x.id)));
    box.append(g1, g2); box.value = settings.voice;
  });
  setPlayLabel();
}
async function loadReciters() {
  fillReciters(store.get('reciters', null) || RECITERS);   // show something right away
  try {                                                    // then try to get the full list from the service
    const r = await getJSON(`${API}/edition?format=audio&language=ar&type=versebyverse`);
    const list = r.data.map((e) => ({ id: e.identifier, name: e.name, en: e.englishName }));
    if (list.length >= 2) { store.set('reciters', list); fillReciters(list); }
  } catch {}
  try {                                                    // every Arabic reciter that has full-surah recordings
    const r = await getJSON('https://api.islamic.app/v1/audio/reciters');
    const extra = r.data.filter((x) => x.language === 'ar' && x.type !== 'translation' && Array.isArray(x.audioLevels) && x.audioLevels.includes('surah'))
      .map(({ identifier, name, englishName }) => ({ identifier, name, englishName }));
    if (extra.length) { store.set('svoices', extra); setSurahVoices(extra); fillReciters(store.get('reciters', null) || RECITERS); }
  } catch {}
}
function onReciter(e) {
  settings.voice = e.target.value; store.set('settings', settings);
  $('#reciter').value = $('#a-reciter').value = settings.voice;
  const was = aq;
  if (was && was.list && !surahVoice(settings.voice)) { const rest = was.list.slice(was.i); audio.pause(); playFrom(rest); }   // switch voice, keep playing from here
  else if (was) stopAudio();
  setPlayLabel();
}
$('#reciter').addEventListener('change', onReciter);
$('#a-reciter').addEventListener('change', onReciter);

/* ---------- offline / PWA ---------- */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
$('#dl-btn').onclick = async () => {
  const note = $('#dl-note'), btn = $('#dl-btn'), bar = $('#dl-bar');
  if (!navigator.serviceWorker?.controller) {
    note.textContent = tr('تعمل هذه الميزة بعد فتح التطبيق عبر رابط https (أو localhost) وإعادة تحميل الصفحة مرة واحدة.'); return;
  }
  const urls = [`${API}/surah`];
  for (let n = 1; n <= 114; n++) urls.push(`${API}/surah/${n}/quran-uthmani`, `${API}/surah/${n}/ar.muyassar`);
  for (let p = 1; p <= TOTAL; p++) urls.push(`${API}/page/${p}/quran-uthmani`);
  const total = urls.length; let done = 0, fail = 0;
  btn.disabled = true; bar.hidden = false;
  const run = async () => {
    for (let u; (u = urls.shift()); ) {
      try { const r = await fetch(u); if (!r.ok) throw 0; await r.arrayBuffer(); } catch { fail++; }
      done++; bar.querySelector('i').style.width = Math.round(done / total * 100) + '%';
      note.textContent = tr('{i} من {t}', { i: nf.format(done), t: nf.format(total) });
    }
  };
  await Promise.all([run(), run(), run(), run(), run(), run()]);
  btn.disabled = false;
  note.textContent = fail ? tr('اكتمل التحميل مع {n} أخطاء. اضغط الزر لإعادة المحاولة.', { n: nf.format(fail) }) : tr('تم التحميل. التطبيق يعمل الآن بدون إنترنت.');
};

/* ---------- adhan notifications (while the app is open or running in the background) ---------- */
let adhanTimer = null;
function labelAdhanBtn() { const b = $('#p-adhan'); if (b) b.textContent = tr(settings.adhan.on ? 'تنبيه الأذان: مفعّل' : 'تفعيل تنبيه الأذان'); }
function renderAdhanSettings() {
  const on = $('#ad-on'), list = $('#ad-list'); if (!on) return;
  on.checked = !!settings.adhan.on;
  list.textContent = '';
  PRAYERS.filter(([k]) => k !== 'Sunrise').forEach(([k, n]) => {
    const l = document.createElement('label'); l.className = 'chk';
    const c = document.createElement('input'); c.type = 'checkbox'; c.dataset.k = k; c.checked = !!settings.adhan.p[k];
    c.onchange = () => { settings.adhan.p[k] = c.checked; store.set('settings', settings); };
    const s = document.createElement('span'); s.textContent = tr(n);
    l.append(c, s); list.append(l);
  });
  list.hidden = !settings.adhan.on;
  labelAdhanBtn();
}
async function setAdhan(want) {
  let on = want;
  const say = (t) => { const n = $('#ad-note'); if (n) n.textContent = t; toast(t); };
  if (on) {
    if (typeof Notification === 'undefined') { say(tr('التنبيهات غير مدعومة في هذا المتصفح.')); on = false; }
    else if (!loc) { say(tr('اختر موقعك من تبويب الصلاة أولاً.')); on = false; }
    else {
      let perm = Notification.permission;
      if (perm === 'default') { try { perm = await Notification.requestPermission(); } catch {} }
      if (perm !== 'granted') { say(tr('لم يُسمح بالتنبيهات. فعّلها من إعدادات المتصفح.')); on = false; }
    }
  }
  settings.adhan.on = on; store.set('settings', settings);
  startAdhan(); renderAdhanSettings();
}
async function notifyAdhan(k, tt) {
  const name = tr(PRAYERS.find((x) => x[0] === k)[1]);
  const title = tr('حان الآن وقت صلاة {p}', { p: name });
  const opts = { body: tr('{l} · {t}', { l: tr(loc.label), t: fmt12(tt.times[k]) }), icon: 'icon-192.png', badge: 'icon-192.png', tag: 'adhan-' + k, renotify: true, vibrate: [200, 100, 200] };
  if (document.visibilityState === 'visible') toast(title);
  try {
    const reg = navigator.serviceWorker && await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 1500))]);
    if (reg && reg.showNotification) { await reg.showNotification(title, opts); return; }
  } catch {}
  try { new Notification(title, opts); } catch {}
}
async function adhanCheck() {            // runs every 20 seconds and when the app comes back to the screen
  if (!settings.adhan.on || !loc || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  let tt; try { tt = await getTimes(); } catch { return; }
  const now = nowSec(tt.tz), today = todayStr();
  let sent = store.get('adhanSent', {});
  sent = Object.fromEntries(Object.entries(sent).filter(([id]) => id.startsWith(today)));
  for (const [k] of PRAYERS) {
    if (k === 'Sunrise' || !settings.adhan.p[k]) continue;
    const at = toMin(tt.times[k]) * 60, id = tt.key + '|' + k;
    if (now >= at && now - at <= 180 && !sent[id]) {   // only within 3 minutes of the time: no late alerts for earlier prayers
      sent[id] = 1; store.set('adhanSent', sent);
      notifyAdhan(k, tt);
    }
  }
}
function startAdhan() {
  clearInterval(adhanTimer); adhanTimer = null;
  if (settings.adhan.on && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    adhanTimer = setInterval(adhanCheck, 20000); adhanCheck();
  }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') adhanCheck(); });
$('#ad-on').addEventListener('change', (e) => setAdhan(e.target.checked));

/* ---------- start ---------- */
applySettings();
applyLang();
renderAdhanSettings();
startAdhan();
showView('home');
loadSurahs();
loadReciters();
loadTafsirs();
