// Copy — English + Arabic

export type Lang = "en" | "ar";

const en = {
  brand: "Swimming Club", langOther: "العربية", back: "Back",
  kicker: "Swim classes for kids aged 3–16",
  heroTitle: "Swim Club Season‑2", // non-breaking hyphen keeps "Season-2" together
  heroSub: "Pick a season, a time and a group for each child, then pay online. No phone call needed.",
  heroCta: "Choose a season", heroReward: "2 kids 10% off · 3+ kids 15% off",
  seasons: "Seasons", seasonsSub: "Tap a season to start",
  s_winter: "Winter 2026–27", s_spring: "Spring 2027", s_summer: "Summer 2027",
  st_open: "Open", st_few: "Few spots left", st_soon: "Opens {d}",
  fromPrice: "{p} per child · 4 weeks, 12 classes",
  choose: "Choose this season", details: "See details",
  how1: "Pick a season", how2: "Pick a time", how3: "Add kids & pay",
  how1s: "Open seasons below", how2s: "Period and class time", how3s: "KNET or card",
  promoT: "Family reward", promoS: "2 children save 10%. 3 or more save 15%. Applied automatically before you pay.",
  lbT: "Splash stars", lbS: "Most lengths swum in class", tabMonth: "This month", tabAll: "All season",
  faqT: "Questions parents ask", faqS: "Quick answers before you book",
  q1: "Does my child need to swim already?", a1: "No. Seahorses and Turtles start from zero. The coach checks every child in the first class and moves them if needed.",
  q2: "What should we bring?", a2: "Swimsuit, swim cap, goggles and a towel. Lockers are free.",
  q3: "What if my child misses a class?", a3: "Message us before the class and we’ll offer a make-up class in the same period if there’s room.",
  q4: "Can parents watch?", a4: "Yes, from the viewing gallery above the pool.",
  rmT: "Remove {n}?", rmS: "Their name and age will be cleared from this booking.", keep: "Keep", rmYes: "Remove",
  breakdown: "Price breakdown", close: "Done", details2: "Details",
  remember: "Remember my details on this device", rememberS: "Name and number only. Card details are never saved.",
  lengths: "lengths",
  footer: "Questions? Call or WhatsApp us", footerHours: "Sun–Thu, 8 am – 8 pm",
  step_season: "Season", step_time: "Time", step_kids: "Children", step_pay: "Pay",
  timeT: "Pick a period and time", timeLead: "{s}. Each period is 4 weeks with 12 classes.",
  period: "Period", classTime: "Class time", classes12: "12 classes",
  sh_morning: "Morning", sh_afternoon: "Afternoon", sh_evening: "Evening",
  d_stt: "Sun · Tue · Thu", d_mws: "Mon · Wed · Sat",
  full: "Full", left: "{n} left", periodFull: "All times full",
  pickBoth: "Pick a period and a time to continue", pickTime: "Pick a class time to continue", cont: "Continue",
  emptyT: "Registration isn’t open yet", emptyS: "{s} opens on {d}. We’ll send you a text the moment it does.",
  notify: "Text me when it opens", notified: "Done. We’ll text you when registration opens.",
  otherSeason: "See open seasons",
  kidsT: "Who’s swimming?", kidsLead: "Just a name and age. We place each child in the right group.",
  howMany: "Number of children", less: "Remove a child", more: "Add a child",
  child: "Child {n}", name: "First name", namePh: "e.g. Sara", age: "Age",
  errName: "Add a first name", errAge: "We teach ages 3 to 16",
  group: "Group", groupHint: "Type the age and we’ll pick the group",
  g_seahorse: "Seahorses", g_turtle: "Turtles", g_dolphin: "Dolphins", g_orca: "Orcas",
  ages: "{a}–{b} yrs",
  nudge1: "Add a second child and save 10%", nudge2: "Add a third child and save 15%",
  rewardT: "Family reward unlocked: {p}% off", rewardS: "You save {x} on this booking",
  rewardNudgeS: "Family discount is applied automatically",
  spotsWarn: "Only {n} spots left at this time.",
  toPay: "Continue to payment", total: "Total",
  payT: "Review and pay", payLead: "Check the details, then pay securely.",
  summary: "Your booking", edit: "Change", subtotal: "{n} × {p}", familyDisc: "Family discount {p}%", totalLbl: "Total to pay",
  method: "Pay with", knet: "KNET", cardM: "Card",
  parent: "Parent", parentName: "Your name", phone: "Mobile number",
  cardNo: "Card number", exp: "Expiry (MM/YY)", cvc: "CVC",
  errReq: "Required", errPhone: "Enter an 8-digit mobile number", errCard: "Check the card number", errExp: "Use MM/YY", errCvc: "3 or 4 digits",
  pay: "Pay {x}", paying: "Processing payment…",
  declined: "Your card was declined. Try another card or KNET. Your choices are saved.",
  saveFail: "We couldn’t save your booking. Check your connection and try again. Your choices are saved.",
  demo: "Prototype: no money is taken. Use card 4000 0000 0000 0002 to see the declined state.",
  knetNote: "You’ll confirm on your bank’s KNET page, then come right back here.",
  secure: "Secure payment",
  doneT: "You’re booked!", doneS: "Your booking details go to {ph}. See you at the pool.",
  refL: "Booking number", paid: "Paid", firstClass: "First class",
  addCal: "Add first class to calendar", home: "Back to home",
  sel: "Selected", step: "Step {a} of {b}", loading: "Loading…", howItWorks: "How it works",
};

export type Key = keyof typeof en;

const ar: Record<Key, string> = {
  brand: "نادي السباحة", langOther: "English", back: "رجوع",
  kicker: "دروس سباحة للأطفال من 3 إلى 16 سنة",
  heroTitle: "نادي السباحة - الموسم 2",
  heroSub: "اختر الموسم والوقت والمجموعة لكل طفل، ثم ادفع أونلاين. بدون مكالمات.",
  heroCta: "اختر موسماً", heroReward: "طفلان خصم 10٪ · 3 أطفال أو أكثر 15٪",
  seasons: "المواسم", seasonsSub: "اضغط على موسم للبدء",
  s_winter: "شتاء 2026–27", s_spring: "ربيع 2027", s_summer: "صيف 2027",
  st_open: "مفتوح", st_few: "أماكن قليلة", st_soon: "يفتح {d}",
  fromPrice: "{p} لكل طفل · 4 أسابيع، 12 حصة",
  choose: "اختر هذا الموسم", details: "عرض التفاصيل",
  how1: "اختر الموسم", how2: "اختر الوقت", how3: "أضف أطفالك وادفع",
  how1s: "المواسم المفتوحة بالأسفل", how2s: "الفترة ووقت الحصة", how3s: "كي نت أو بطاقة",
  promoT: "مكافأة العائلة", promoS: "طفلان يوفّران 10٪، و3 أطفال أو أكثر 15٪. يُطبَّق تلقائياً قبل الدفع.",
  lbT: "نجوم المسبح", lbS: "أكثر الأطوال سباحةً في الحصص", tabMonth: "هذا الشهر", tabAll: "كل الموسم",
  faqT: "أسئلة يسألها الأهالي", faqS: "إجابات سريعة قبل الحجز",
  q1: "هل يجب أن يعرف طفلي السباحة؟", a1: "لا. مجموعتا أحصنة البحر والسلاحف تبدآن من الصفر. يقيّم المدرب كل طفل في الحصة الأولى وينقله إذا لزم.",
  q2: "ماذا نحضر معنا؟", a2: "ملابس السباحة وقبعة ونظارة ومنشفة. الخزائن مجانية.",
  q3: "ماذا لو غاب طفلي عن حصة؟", a3: "راسلنا قبل الحصة وسنقترح حصة تعويضية في نفس الفترة إن توفّر مكان.",
  q4: "هل يمكن للأهل المشاهدة؟", a4: "نعم، من شرفة المشاهدة فوق المسبح.",
  rmT: "إزالة {n}؟", rmS: "سيُحذف الاسم والعمر من هذا الحجز.", keep: "إبقاء", rmYes: "إزالة",
  breakdown: "تفاصيل السعر", close: "تم", details2: "التفاصيل",
  remember: "تذكّر بياناتي على هذا الجهاز", rememberS: "الاسم والرقم فقط. لا نحفظ بيانات البطاقة أبداً.",
  lengths: "طول",
  footer: "لديك سؤال؟ اتصل بنا أو راسلنا على واتساب", footerHours: "الأحد–الخميس، 8 صباحاً – 8 مساءً",
  step_season: "الموسم", step_time: "الوقت", step_kids: "الأطفال", step_pay: "الدفع",
  timeT: "اختر الفترة والوقت", timeLead: "{s}. كل فترة 4 أسابيع وفيها 12 حصة.",
  period: "الفترة", classTime: "وقت الحصة", classes12: "12 حصة",
  sh_morning: "صباحاً", sh_afternoon: "عصراً", sh_evening: "مساءً",
  d_stt: "الأحد · الثلاثاء · الخميس", d_mws: "الاثنين · الأربعاء · السبت",
  full: "مكتمل", left: "متبقٍ {n}", periodFull: "كل الأوقات مكتملة",
  pickBoth: "اختر الفترة والوقت للمتابعة", pickTime: "اختر وقت الحصة للمتابعة", cont: "متابعة",
  emptyT: "التسجيل لم يُفتح بعد", emptyS: "يفتح {s} في {d}. سنرسل لك رسالة فور فتحه.",
  notify: "أرسل لي رسالة عند الفتح", notified: "تم. سنرسل لك رسالة عند فتح التسجيل.",
  otherSeason: "عرض المواسم المفتوحة",
  kidsT: "من سيسبح؟", kidsLead: "الاسم والعمر فقط. نضع كل طفل في المجموعة المناسبة.",
  howMany: "عدد الأطفال", less: "إزالة طفل", more: "إضافة طفل",
  child: "الطفل {n}", name: "الاسم الأول", namePh: "مثال: سارة", age: "العمر",
  errName: "أضف الاسم الأول", errAge: "نعلّم الأعمار من 3 إلى 16",
  group: "المجموعة", groupHint: "اكتب العمر وسنختار المجموعة",
  g_seahorse: "أحصنة البحر", g_turtle: "السلاحف", g_dolphin: "الدلافين", g_orca: "الحيتان",
  ages: "{a}–{b} سنة",
  nudge1: "أضف طفلاً ثانياً ووفّر 10٪", nudge2: "أضف طفلاً ثالثاً ووفّر 15٪",
  rewardT: "حصلت على مكافأة العائلة: خصم {p}٪", rewardS: "توفّر {x} في هذا الحجز",
  rewardNudgeS: "يُطبَّق خصم العائلة تلقائياً",
  spotsWarn: "متبقٍ {n} أماكن فقط في هذا الوقت.",
  toPay: "المتابعة إلى الدفع", total: "الإجمالي",
  payT: "المراجعة والدفع", payLead: "راجع التفاصيل ثم ادفع بأمان.",
  summary: "حجزك", edit: "تغيير", subtotal: "{n} × {p}", familyDisc: "خصم العائلة {p}٪", totalLbl: "المبلغ المطلوب",
  method: "طريقة الدفع", knet: "كي نت", cardM: "بطاقة",
  parent: "ولي الأمر", parentName: "اسمك", phone: "رقم الهاتف",
  cardNo: "رقم البطاقة", exp: "الانتهاء (MM/YY)", cvc: "رمز الأمان",
  errReq: "مطلوب", errPhone: "أدخل رقماً من 8 أرقام", errCard: "تحقق من رقم البطاقة", errExp: "استخدم MM/YY", errCvc: "3 أو 4 أرقام",
  pay: "ادفع {x}", paying: "جارٍ الدفع…",
  declined: "تم رفض البطاقة. جرّب بطاقة أخرى أو كي نت. اختياراتك محفوظة.",
  saveFail: "تعذّر حفظ حجزك. تحقق من الاتصال وحاول مرة أخرى. اختياراتك محفوظة.",
  demo: "نموذج تجريبي: لا يتم خصم أي مبلغ. استخدم البطاقة 4000 0000 0000 0002 لرؤية حالة الرفض.",
  knetNote: "ستؤكد الدفع في صفحة كي نت الخاصة ببنكك، ثم تعود إلى هنا مباشرة.",
  secure: "دفع آمن",
  doneT: "تم الحجز!", doneS: "تصلك تفاصيل الحجز على {ph}. نراك في المسبح.",
  refL: "رقم الحجز", paid: "المدفوع", firstClass: "أول حصة",
  addCal: "أضف أول حصة إلى التقويم", home: "العودة للرئيسية",
  sel: "محدد", step: "الخطوة {a} من {b}", loading: "جارٍ التحميل…", howItWorks: "كيف يعمل",
};

const T: Record<Lang, Record<Key, string>> = { en, ar };

export function translate(lang: Lang, k: Key | string, v?: Record<string, string | number>) {
  let s: string = T[lang][k as Key] ?? T.en[k as Key] ?? k;
  if (v) for (const x in v) s = s.split("{" + x + "}").join(String(v[x]));
  return s;
}

// Formatting helpers bound to a language
export function formatters(lang: Lang) {
  const loc = lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB";
  const d = (iso: string) => new Date(iso + "T12:00:00");
  const fDate = (iso: string, y?: boolean) =>
    d(iso).toLocaleDateString(loc, y ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" });
  return {
    money: (n: number) =>
      new Intl.NumberFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-KW", { style: "currency", currency: "KWD", minimumFractionDigits: 3 }).format(n),
    fDate,
    fRange: (a: string, b: string) => `${fDate(a)} – ${fDate(b, true)}`,
    fTime: (hm: string) => {
      const [h, m] = hm.split(":");
      return new Date(2027, 0, 1, +h, +m).toLocaleTimeString(lang === "ar" ? loc : "en-US", { hour: "numeric", minute: "2-digit" });
    },
  };
}
