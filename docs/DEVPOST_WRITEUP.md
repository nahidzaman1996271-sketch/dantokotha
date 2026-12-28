# Devpost write-up (draft)

Read this through together and change anything that doesn't sound like you. Fill in the parts in [brackets].

**Project name:** Dantokotha

**Tagline:** A Dhaka dental clinic whose agents book, cancel and ask other sites for help, and always ask you first, in Bangla.

## Inspiration

Agentic websites are careful about permission: before an agent contacts another site, the visitor must agree. But the
standard browser runtime asks that question in English. If you can't read the question, your "yes" means little. We live
in Dhaka, where many people are more comfortable in Bangla, so we built a site where every permission question can be
read in Bangla.

## What it does

Dantokotha is a made-up dental clinic. You can use it as a normal website, or ask its agents in Bangla or English.

- They find the earliest dentist for your problem, book a time and cancel it. The page shows a dialog with the clinic's own record before anything final happens.
- When the clinic can't help, for example on a Friday, they ask a second site, a Dhaka clinic directory. You see the whole message first.
- The directory can ask the clinic for free times in the same way.
- You don't need an AI key. In the EEA, Switzerland and the UK you add your own, because the free tier we use doesn't cover them.
- If you don't want to type your phone number in a chat, the agent puts the time on the page and you fill in the form.

## How we built it

Both sites are plain HTML, CSS and JavaScript with no framework. The agents run in the browser. The only server code is a small
relay that adds our AI key, so visitors can chat without one. The sites use the unchanged browser runtime from
the agentic-web repository. Three agents run the clinic: reception, a scheduler and a treatment guide. Only the scheduler
can book or cancel. The agents call the same functions as the page's buttons, so they can't invent a time or a doctor.

The part we'd like others to reuse is the **consent pack**. It plugs into the runtime's own hook, so no runtime file changes. It shows
the permission card and the confirmation dialog in the visitor's language. It also shows the whole message; the standard card stops at 140 characters.
Adding a language means translating one short list, and a test tells you if you missed a word.

Claude Code wrote most of the code, tests and documentation under our direction.

**Team:** Nahid Ibn Zaman: [what you did]. SM Kaif: [what Kaif did]. Mahmuda Khanum: [what Mahmuda did]. Farhan Ishraq Ifti: [what Ifti did].

## How it follows the open agentic web specification

- **Public files:** each site publishes `agent-manifest.json`, its agent network as resolved JSON, and `links.json`, all readable from other sites.
- **Runs in the browser:** the reference runtime loads the network and runs the agents on the page. Agents act through the site actions the manifest declares.
- **Choice of model:** the manifest names a default AI service that needs no key from the visitor, and visitors can use their own key instead.
- **Site to site:** each site names the other as its only allowed partner. A partner is contacted only after the visitor agrees, and it gets only the message shown.
- **Final actions:** booking and cancelling are marked irreversible, so the page asks first.

## Challenges

- Bangla is not only a translation. Times are said with the part of the day first, phone numbers can be typed in Bangla digits, and the taka sign is hard to read in common fonts.
- A booking that times out may or may not have happened. The agents are told to say so and never to retry, and the booking code refuses a second appointment for the same number and time.

## What we're proud of

- Both public sites pass the official Stage 1 checker.
- Nothing from the other site loads until the visitor agrees.

## What we learned

[Two or three sentences in your own words, from the team.]

## What's next

More languages in the consent pack, and trying it with a real clinic.

## Built with

JavaScript, HTML, CSS, HOCON, Node.js, neuro-san agent network format, agentic-web browser runtime

## Links

- Clinic: https://dantokotha-dental.netlify.app
- Directory: https://dhaka-dental-directory.netlify.app
- Code: https://github.com/nahidzaman1996271-sketch/dantokotha
- Video: https://youtu.be/FCvosSmDbEw

## If you used Mozilla Otari

The form asks for your Otari account email and a sentence or two about a problem you had. Write this only if you used it,
from what really happened.
