/** The made-up clinic: its doctors and opening rules. Weekdays run 0 = Sunday to 6 = Saturday. */
export const CLINIC = {
  bookingDays: 14,
  slotMinutes: 30,
  doctors: [
    {
      id: "nusrat", days: [6, 0, 1, 2, 3], from: "10:00", to: "14:00", fee: 500,
      name: { en: "Dr. Nusrat Jahan", bn: "ডা. নুসরাত জাহান" },
      role: { en: "General dentist", bn: "সাধারণ দন্তচিকিৎসক" },
    },
    {
      id: "tanvir", days: [6, 1, 3, 4], from: "16:00", to: "20:00", fee: 800,
      name: { en: "Dr. Tanvir Hasan", bn: "ডা. তানভীর হাসান" },
      role: { en: "Root canal specialist", bn: "রুট ক্যানেল বিশেষজ্ঞ" },
    },
    {
      id: "farhana", days: [0, 2, 4], from: "15:00", to: "19:00", fee: 800,
      name: { en: "Dr. Farhana Akter", bn: "ডা. ফারহানা আক্তার" },
      role: { en: "Orthodontist", bn: "অর্থোডন্টিস্ট" },
    },
    {
      id: "mitu", days: [6, 2, 4], from: "10:00", to: "13:00", fee: 600,
      name: { en: "Dr. Mitu Rahman", bn: "ডা. মিতু রহমান" },
      role: { en: "Children's dentist", bn: "শিশু দন্তচিকিৎসক" },
    },
  ],
};
