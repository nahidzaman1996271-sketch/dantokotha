/** Made-up clinics. Only Dantokotha Dental has a site to visit. Hours are Dhaka time. */
export const AREAS = {
  dhanmondi: { en: "Dhanmondi", bn: "ধানমন্ডি" },
  mirpur: { en: "Mirpur", bn: "মিরপুর" },
  uttara: { en: "Uttara", bn: "উত্তরা" },
  mohammadpur: { en: "Mohammadpur", bn: "মোহাম্মদপুর" },
  "old-dhaka": { en: "Old Dhaka", bn: "পুরান ঢাকা" },
  banani: { en: "Banani", bn: "বনানী" },
};

export const SERVICES = {
  "tooth-pain": { en: "Tooth pain", bn: "দাঁত ব্যথা" },
  scaling: { en: "Scaling", bn: "স্কেলিং" },
  "root-canal": { en: "Root canal", bn: "রুট ক্যানেল" },
  "wisdom-tooth": { en: "Wisdom tooth removal", bn: "আক্কেল দাঁত তোলা" },
  implant: { en: "Implants", bn: "ইমপ্ল্যান্ট" },
  braces: { en: "Braces", bn: "ব্রেস" },
  children: { en: "Children", bn: "শিশু" },
};

export const WEEK = ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday"];
const EXCEPT_FRIDAY = WEEK.slice(0, 6);

export const CLINICS = [
  { id: "dantokotha", name: { en: "Dantokotha Dental", bn: "দন্তকথা ডেন্টাল" }, area: "dhanmondi", days: EXCEPT_FRIDAY, from: "10:00", to: "20:00", fee: 500, stepFree: true, services: ["tooth-pain", "scaling", "root-canal", "braces", "children"], site: "http://127.0.0.1:8080/" },
  { id: "sheora", name: { en: "Sheora Dental Point", bn: "শেওড়া ডেন্টাল পয়েন্ট" }, area: "mirpur", days: WEEK, from: "16:00", to: "21:30", fee: 400, stepFree: false, services: ["tooth-pain", "scaling", "root-canal"] },
  { id: "golchattar", name: { en: "Golchattar Dental Care", bn: "গোলচত্বর ডেন্টাল কেয়ার" }, area: "mirpur", days: ["sunday", "tuesday", "thursday", "friday"], from: "10:00", to: "18:00", fee: 600, stepFree: true, services: ["tooth-pain", "wisdom-tooth", "children"] },
  { id: "kashful", name: { en: "Kashful Dental Studio", bn: "কাশফুল ডেন্টাল স্টুডিও" }, area: "uttara", days: WEEK, from: "11:00", to: "21:00", fee: 1000, stepFree: true, services: ["scaling", "root-canal", "implant", "braces"] },
  { id: "town-hall", name: { en: "Town Hall Tooth Clinic", bn: "টাউন হল দাঁতের ক্লিনিক" }, area: "mohammadpur", days: EXCEPT_FRIDAY, from: "09:00", to: "14:00", fee: 300, stepFree: false, services: ["tooth-pain", "scaling"] },
  { id: "chawk", name: { en: "Chawk Dental Chamber", bn: "চক ডেন্টাল চেম্বার" }, area: "old-dhaka", days: ["saturday", "monday", "wednesday", "friday"], from: "17:00", to: "22:00", fee: 350, stepFree: false, services: ["tooth-pain", "root-canal", "wisdom-tooth"] },
  { id: "lake-road", name: { en: "Lake Road Oral Surgery", bn: "লেক রোড ওরাল সার্জারি" }, area: "banani", days: EXCEPT_FRIDAY, from: "12:00", to: "20:00", fee: 1200, stepFree: true, services: ["wisdom-tooth", "implant", "root-canal"] },
  { id: "chhoto-hashi", name: { en: "Chhoto Hashi Children's Dental", bn: "ছোট হাসি শিশু ডেন্টাল" }, area: "dhanmondi", days: ["friday", "saturday", "monday", "wednesday"], from: "15:00", to: "20:00", fee: 700, stepFree: true, services: ["children", "braces"] },
];
