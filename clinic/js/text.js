/** All page wording, in English and Bangla, plus dates, times and money. */
const WORDS = {
  en: {
    skip: "Skip to the appointments", brand: "Dantokotha Dental", title: "Dantokotha Dental, Dhaka",
    demoNote: "Demo clinic. The doctors, prices and bookings are made up, and bookings stay in this browser.",
    navTreatments: "Treatments", navDoctors: "Doctors", navManage: "My appointment",
    heroTitle: "What's wrong with your tooth?", heroText: "Pick the closest answer. We'll show the earliest dentist who can help.",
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
    demoNote: "ডেমো ক্লিনিক। ডাক্তার, মূল্য ও বুকিং সবই কাল্পনিক, আর বুকিং শুধু এই ব্রাউজারেই থাকে।",
    navTreatments: "চিকিৎসা", navDoctors: "ডাক্তার", navManage: "আমার অ্যাপয়েন্টমেন্ট",
    heroTitle: "দাঁতে কী সমস্যা হচ্ছে?", heroText: "সবচেয়ে কাছের উত্তরটি বেছে নিন। কোন ডাক্তারকে সবচেয়ে আগে দেখানো যাবে, তা দেখাচ্ছি।",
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

  /** "৳1,500" or "১,৫০০ টাকা". The ৳ sign is tiny in many Bangla fonts, so Bangla uses the word. */
  money(taka, upTo = null) {
    const amounts = [taka, upTo].filter((n) => n !== null).map((n) => this.digits(n.toLocaleString("en-IN")));
    return this.language === "bn" ? `${amounts.join(" – ")} টাকা` : amounts.map((n) => `৳${n}`).join(" – ");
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
