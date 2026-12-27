/**
 * The words on every question the pack asks, one object per language.
 *
 * To add a language, copy "en", translate it and keep the {placeholders}. The tests fail
 * on a missing word or placeholder.
 */
export const WORDS = {
  en: {
    partnerTitle: "Send this message to {partner}?",
    partnerSite: "Website: {origin}",
    partnerMessage: "The whole message",
    partnerNote: "{partner} gets only this message, not the rest of your chat.",
    cost: "Estimated use: about {tokens} tokens, or more if the site looks things up.",
    allow: "Send it",
    always: "Send, and don't ask again for this site until I reload",
    decline: "Don't send",
    sent: "You allowed this message to {partner}.",
    declined: "Not sent. {partner} was not contacted.",
    technical: "Technical details",
  },
  bn: {
    partnerTitle: "{partner}-কে এই বার্তাটি পাঠাব?",
    partnerSite: "ওয়েবসাইট: {origin}",
    partnerMessage: "পুরো বার্তা",
    partnerNote: "{partner} শুধু এই বার্তাটি পাবে, আপনার চ্যাটের বাকি অংশ নয়।",
    cost: "আনুমানিক ব্যবহার: প্রায় {tokens} টোকেন। সাইটটি তথ্য খুঁজলে আরও বেশি লাগতে পারে।",
    allow: "পাঠান",
    always: "পাঠান, পেজ রিলোড করার আগে এই সাইটের জন্য আর জিজ্ঞাসা করবেন না",
    decline: "পাঠাবেন না",
    sent: "আপনি {partner}-কে এই বার্তা পাঠানোর অনুমতি দিয়েছেন।",
    declined: "পাঠানো হয়নি। {partner}-এর সঙ্গে যোগাযোগ করা হয়নি।",
    technical: "কারিগরি তথ্য",
  },
};

/** Fill in one text. Values are put in as they are: names, origins and messages are never translated. */
export function say(language, key, values = {}) {
  const text = (WORDS[language] || WORDS.en)[key] ?? WORDS.en[key];
  return text.replace(/\{(\w+)\}/g, (whole, name) => (Object.hasOwn(values, name) ? String(values[name]) : whole));
}
