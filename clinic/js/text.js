/** All page wording, in English and Bangla, plus dates, times and money. */
const WORDS = {
  en: {
    skip: "Skip to the appointments", brand: "Dantokotha Dental", title: "Dantokotha Dental, Dhaka",
    demoNote: "Demo clinic. The doctors, prices and bookings are made up, and bookings are saved only in this browser.",
    navAsk: "Ask the front desk", askTitle: "Ask the front desk",
    askText: "Write in Bangla or English. The assistant can find a time, book it, cancel it, explain a treatment or ask the Dhaka clinic directory about another clinic. You approve every booking, every cancellation and every message to another site.",
    askPrivacy: "No key needed. Your messages go through this site to Google's Gemini, and Google may use them to improve its products, so don't type a real name, number or health detail. If you add your own key in the settings, they go to that provider instead.",
    askConnected: "Ready. Ask in Bangla or English.", aiInUse: "In use: Google Gemini, paid for by this site. No key needed.",
    flow1: "You ask", flow2: "The clinic's agents look it up", flow3: "You approve it", flow4: "Only then it is booked or sent",
    weekOff: "off", askNeedsKey: "To start, add your AI provider key in the settings below the chat.",
    askFailed: "The assistant could not load. The rest of the page still works.",
    askGreeting: "Tell me what is wrong and when you can come, in Bangla or English. I can find a time, book or cancel for you.",
    recordNothing: "Clinic record: this message did not book or cancel anything.",
    recordBooked: "Clinic record: booked for {when}. Code {code}.", recordCancelled: "Clinic record: {code} for {when} is cancelled.",
    bookAskTitle: "Book this appointment?", bookAskText: "The clinic will hold this time for the patient.", bookAskNo: "Don't book",
    cancelAskTitle: "Cancel this appointment?", cancelAskText: "The time goes to someone else. This can't be undone.",
    when: "When", slipPhone: "Mobile",
    navTreatments: "Treatments", navDoctors: "Doctors", navManage: "My appointment",
    heroTitle: "What's wrong with your tooth?", heroText: "Pick the closest answer to see who can help soonest.",
    slotsTitle: "Earliest free times", dayLabel: "Day", anyDay: "Any day", noSlots: "No free times on this day. Try another day.",
    slotsFound: "{n} free times shown",
    bookTitle: "Who is the appointment for?", nameLabel: "Patient's name", phoneLabel: "Mobile number",
    bookButton: "Book this appointment", backButton: "Choose another time",
    bookedTitle: "Your appointment is booked", bookedText: "Keep this code. You need it with your mobile number to see or cancel the appointment.",
    slipHeading: "Appointment slip", slipDraft: "Not booked yet", slipBooked: "Booked", slipCancelled: "Cancelled",
    slipDoctor: "Doctor", slipFor: "For", slipFee: "Visit fee", slipPatient: "Patient", slipCode: "Code",
    urgentTitle: "When not to wait for an appointment",
    treatmentsTitle: "Treatments and what they cost", seeTimes: "See free times", oneVisit: "1 visit", manyVisits: "About {n} visits",
    doctorsTitle: "Doctors and visiting hours", colDoctor: "Doctor", colDays: "Days", colHours: "Hours", colFee: "Visit fee",
    closedNote: "The clinic is closed on Fridays.",
    manageTitle: "See or cancel your appointment", codeLabel: "Appointment code", lookUpButton: "Show my appointment",
    cancelButton: "Cancel this appointment", cancelAsk: "Cancel this appointment? The time goes to someone else.",
    cancelYes: "Yes, cancel it", cancelNo: "Keep it",
    footer: "Dantokotha Dental is a made-up clinic, built for the Open Agentic Web Challenge.",
    loadFailed: "The clinic's information didn't load. Check your connection and reload the page.",
    error: {
      treatment: "Choose what the visit is for.", doctorTreatment: "This doctor doesn't do that treatment.",
      date: "Choose a real date.", dateRange: "Choose a day in the next two weeks.",
      slotTaken: "That time is no longer free. Choose another one.", sameTime: "This mobile number already has an appointment at that time.",
      name: "Enter the patient's name.", phone: "Enter an 11-digit mobile number that starts with 01.",
      codeMissing: "Enter your appointment code.", notFound: "No appointment matches that code and mobile number. Check both.",
      alreadyCancelled: "This appointment is already cancelled.", started: "This appointment has already started, so it can't be cancelled here.",
    },
  },
  bn: {
    skip: "অ্যাপয়েন্টমেন্টে যান", brand: "দন্তকথা ডেন্টাল", title: "দন্তকথা ডেন্টাল, ঢাকা",
    demoNote: "ডেমো ক্লিনিক। ডাক্তার, মূল্য ও বুকিং সবই কাল্পনিক, আর বুকিং শুধু এই ব্রাউজারেই সেভ হয়।",
    navAsk: "রিসেপশনে জিজ্ঞাসা", askTitle: "রিসেপশনে জিজ্ঞাসা করুন",
    askText: "বাংলা বা ইংরেজিতে লিখুন। সহকারী সময় খুঁজে দিতে, অ্যাপয়েন্টমেন্ট নিতে বা বাতিল করতে, চিকিৎসা বুঝিয়ে বলতে, কিংবা অন্য ক্লিনিকের জন্য ঢাকার ক্লিনিক তালিকায় খোঁজ নিতে পারে। প্রতিটি বুকিং, বাতিল ও অন্য সাইটে পাঠানো বার্তা আপনার অনুমতি নিয়েই হয়।",
    askPrivacy: "কোনো কী লাগবে না। আপনার বার্তা এই সাইট হয়ে গুগলের জেমিনাইতে যায়, আর গুগল তা নিজেদের পণ্যের উন্নতিতে ব্যবহার করতে পারে। তাই আসল নাম, নম্বর বা স্বাস্থ্যের তথ্য লিখবেন না। সেটিংসে নিজের কী দিলে বার্তা সেই সেবাদাতার কাছে যাবে।",
    askConnected: "তৈরি। বাংলা বা ইংরেজিতে লিখুন।", aiInUse: "ব্যবহার হচ্ছে: গুগল জেমিনাই, খরচ এই সাইটের। কোনো কী লাগবে না।",
    flow1: "আপনি জিজ্ঞাসা করেন", flow2: "ক্লিনিকের এজেন্ট খুঁজে দেখে", flow3: "আপনি অনুমতি দেন", flow4: "তারপরই বুক হয় বা বার্তা যায়",
    weekOff: "ছুটি", askNeedsKey: "শুরু করতে চ্যাটের নিচের সেটিংসে আপনার AI সেবাদাতার কী দিন।",
    askFailed: "সহকারী লোড হয়নি। পেজের বাকি সব কাজ করছে।",
    askGreeting: "কী সমস্যা আর কবে আসতে পারবেন, বাংলা বা ইংরেজিতে লিখুন। আমি সময় খুঁজে দিতে, অ্যাপয়েন্টমেন্ট নিতে বা বাতিল করতে পারি।",
    recordNothing: "ক্লিনিকের রেকর্ড: এই বার্তায় কিছু বুক বা বাতিল হয়নি।",
    recordBooked: "ক্লিনিকের রেকর্ড: {when} বুক হয়েছে। কোড {code}।", recordCancelled: "ক্লিনিকের রেকর্ড: {when}, কোড {code}, বাতিল হয়েছে।",
    bookAskTitle: "এই অ্যাপয়েন্টমেন্টটি নেবেন?", bookAskText: "ক্লিনিক এই সময়টি রোগীর জন্য রেখে দেবে।", bookAskNo: "নেব না",
    cancelAskTitle: "অ্যাপয়েন্টমেন্টটি বাতিল করবেন?", cancelAskText: "সময়টি অন্য কেউ পেয়ে যাবেন। এটি আর ফেরানো যাবে না।",
    when: "সময়", slipPhone: "মোবাইল",
    navTreatments: "চিকিৎসা", navDoctors: "ডাক্তার", navManage: "আমার অ্যাপয়েন্টমেন্ট",
    heroTitle: "দাঁতে কী সমস্যা হচ্ছে?", heroText: "সবচেয়ে কাছের উত্তরটি বেছে নিন, কোন ডাক্তারকে সবার আগে দেখানো যাবে তা দেখুন।",
    slotsTitle: "সবচেয়ে আগের খালি সময়", dayLabel: "দিন", anyDay: "যেকোনো দিন", noSlots: "এই দিনে কোনো সময় খালি নেই। অন্য দিন দেখুন।",
    slotsFound: "{n}টি খালি সময় দেখানো হচ্ছে",
    bookTitle: "কার জন্য অ্যাপয়েন্টমেন্ট?", nameLabel: "রোগীর নাম", phoneLabel: "মোবাইল নম্বর",
    bookButton: "অ্যাপয়েন্টমেন্ট নিন", backButton: "অন্য সময় বাছুন",
    bookedTitle: "আপনার অ্যাপয়েন্টমেন্ট হয়ে গেছে", bookedText: "কোডটি রেখে দিন। অ্যাপয়েন্টমেন্ট দেখতে বা বাতিল করতে কোড ও মোবাইল নম্বর লাগবে।",
    slipHeading: "অ্যাপয়েন্টমেন্ট স্লিপ", slipDraft: "এখনো বুক হয়নি", slipBooked: "বুক হয়েছে", slipCancelled: "বাতিল হয়েছে",
    slipDoctor: "ডাক্তার", slipFor: "যে জন্য", slipFee: "ভিজিট ফি", slipPatient: "রোগী", slipCode: "কোড",
    urgentTitle: "যখন অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না",
    treatmentsTitle: "চিকিৎসা ও খরচ", seeTimes: "খালি সময় দেখুন", oneVisit: "১ বার আসতে হবে", manyVisits: "প্রায় {n} বার আসতে হবে",
    doctorsTitle: "ডাক্তার ও রোগী দেখার সময়", colDoctor: "ডাক্তার", colDays: "দিন", colHours: "সময়", colFee: "ভিজিট ফি",
    closedNote: "শুক্রবার ক্লিনিক বন্ধ।",
    manageTitle: "অ্যাপয়েন্টমেন্ট দেখুন বা বাতিল করুন", codeLabel: "অ্যাপয়েন্টমেন্ট কোড", lookUpButton: "আমার অ্যাপয়েন্টমেন্ট দেখান",
    cancelButton: "অ্যাপয়েন্টমেন্ট বাতিল করুন", cancelAsk: "অ্যাপয়েন্টমেন্টটি বাতিল করবেন? সময়টি অন্য কেউ পেয়ে যাবেন।",
    cancelYes: "হ্যাঁ, বাতিল করুন", cancelNo: "রেখে দিন",
    footer: "দন্তকথা ডেন্টাল একটি কাল্পনিক ক্লিনিক, Open Agentic Web Challenge-এর জন্য তৈরি।",
    loadFailed: "ক্লিনিকের তথ্য লোড হয়নি। ইন্টারনেট সংযোগ দেখে পেজটি আবার লোড করুন।",
    error: {
      treatment: "কী জন্য আসবেন তা বেছে নিন।", doctorTreatment: "এই ডাক্তার এই চিকিৎসা করেন না।",
      date: "সঠিক তারিখ দিন।", dateRange: "আগামী দুই সপ্তাহের মধ্যে একটি দিন বেছে নিন।",
      slotTaken: "এই সময়টি আর খালি নেই। অন্য সময় বেছে নিন।", sameTime: "এই মোবাইল নম্বরে ওই সময়ে আগেই একটি অ্যাপয়েন্টমেন্ট আছে।",
      name: "রোগীর নাম লিখুন।", phone: "০১ দিয়ে শুরু ১১ সংখ্যার মোবাইল নম্বর লিখুন।",
      codeMissing: "অ্যাপয়েন্টমেন্ট কোড লিখুন।", notFound: "এই কোড ও মোবাইল নম্বরে কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি। দুটোই মিলিয়ে দেখুন।",
      alreadyCancelled: "এই অ্যাপয়েন্টমেন্ট আগেই বাতিল হয়েছে।", started: "অ্যাপয়েন্টমেন্টের সময় শুরু হয়ে গেছে, তাই এখানে বাতিল করা যাবে না।",
    },
  },
};

export class Text {
  static LANGUAGES = Object.keys(WORDS);
  static WORDS = WORDS;

  constructor(language = "en") { this.language = Text.LANGUAGES.includes(language) ? language : "en"; }

  get(key, values = {}) {
    const found = key.split(".").reduce((part, name) => part?.[name], WORDS[this.language]);
    return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), found ?? key);
  }

  /** Pick this language from data such as {en: "...", bn: "..."}. */
  of(pair) { return pair[this.language]; }

  digits(value) {
    return this.language === "bn" ? String(value).replace(/\d/g, (d) => String.fromCharCode(0x09e6 + Number(d))) : String(value);
  }

  /** "Tk 1,500" or "১,৫০০ টাকা". The ৳ sign is hard to read in the fonts Windows has. */
  money(taka, upTo = null) {
    const amounts = [taka, upTo].filter((n) => n !== null).map((n) => this.digits(n.toLocaleString("en-IN"))).join(" – ");
    return this.language === "bn" ? `${amounts} টাকা` : `Tk ${amounts}`;
  }

  date(date, style = "short") {
    return new Intl.DateTimeFormat(this.language === "bn" ? "bn-BD" : "en-GB", {
      timeZone: "UTC", weekday: style, day: "numeric", month: style,
    }).format(new Date(`${date}T00:00:00Z`));
  }

  weekday(index) {
    // 3 January 2027 is a Sunday.
    return new Intl.DateTimeFormat(this.language === "bn" ? "bn-BD" : "en-GB", { timeZone: "UTC", weekday: "short" })
      .format(new Date(Date.UTC(2027, 0, 3 + index)));
  }

  /** "4:30 pm", or "বিকাল ৪:৩০" with the part of the day in front, as people say it. */
  time(time) {
    const [hour, minute] = time.split(":").map(Number);
    const clock = this.digits(`${hour % 12 || 12}:${String(minute).padStart(2, "0")}`);
    if (this.language === "en") return `${clock} ${hour < 12 ? "am" : "pm"}`;
    const part = hour < 12 ? "সকাল" : hour < 15 ? "দুপুর" : hour < 18 ? "বিকাল" : hour < 20 ? "সন্ধ্যা" : "রাত";
    return `${part} ${clock}`;
  }
}
