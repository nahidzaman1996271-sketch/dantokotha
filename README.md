# Dantokotha: a clinic front desk that asks in Bangla

A dental clinic website whose agents run in the visitor's browser and speak Bangla and English.
It links to a second site, a Dhaka clinic directory, and asks before it sends that site anything.
Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

Both sites are made-up demos. Doctors, clinics, prices and bookings are sample data.

## Live sites

- Clinic: https://dantokotha-dental.netlify.app
- Directory: https://dhaka-dental-directory.netlify.app
- Video: https://youtu.be/FCvosSmDbEw

The chat needs no key: the clinic's site pays for a small free allowance. You can add your own key instead.
Visitors in the EEA, Switzerland and the UK need their own key, because Google's free tier does not cover them.

## Run it

You need Node.js 22 or newer. There is nothing to install.

```shell
npm start
```

- Clinic: http://127.0.0.1:8080/
- Directory: http://localhost:8081/

The two host names matter. The browser treats them as two different sites, as they would be online.

The chat uses a small relay (`relay/ai-relay.js`) that adds the site's AI key on the server, so the key never
reaches a visitor. To run it locally, copy `.env.example` to `.env` and add a Gemini key. On Netlify, set
`CLINIC_GEMINI_KEY` in the clinic project. The relay fixes the model and the reply length, answers only these two
sites and limits each visitor to 40 requests a minute. Without it, visitors can still add their own key.

To use the chat, open **AI model settings** under it and add your own key. The key stays in your
browser and goes only to the AI provider you pick. On `127.0.0.1` and `localhost` the runtime also keeps it in a
cookie, so when you finish, select **Delete setup** under **Advanced settings** and close the tab.

If you use a free Google AI Studio key, open Advanced settings and set the model to
`models/gemini-3.5-flash-lite`. The default Gemini model was too busy to answer when we tested it on
28 December 2026.

Your messages, and the clinic data the agents read, go to that provider. If you book in the chat,
that includes the patient's name and number. To avoid that, ask the assistant to put a time on the
page and fill in the form yourself.

## What it does

- **Three agents.** The reception agent talks to the visitor. Only the scheduler can book or cancel.
  The treatment guide explains treatments and prices, and never diagnoses.
- **Real actions.** The agents call the same code as the page's buttons, so they follow the same rules
  and the page shows the result.
- **A yes before anything final.** Booking and cancelling open a dialog with the clinic's own record of
  the time, doctor, patient and fee.
- **Two linked sites.** The clinic can ask the directory which clinics open on a Friday. The directory
  can ask the clinic for its free times. Each message needs the visitor's approval.
- **The consent pack.** A small, reusable part that asks these questions in the visitor's language.

## The consent pack

The standard browser runtime asks for permission in English only, and its card shows the first 140
characters of a message even though the other site gets all of it. `consent-pack/` replaces that card
through the runtime's own hook. It shows the whole message, in Bangla or English. No runtime file changes.

To use it on your own agentic site, copy the folder, link `consent-pack.css` and add this after `boot()`:

```js
import { ConsentPack } from "./consent-pack/consent-pack.js";

new ConsentPack({
  language: () => "bn",
  chat: () => document.querySelector("#ns-msgs"),
}).install(engine);
```

To add a language, translate the `en` words in `consent-pack/words.js`. The tests fail if a word or a
placeholder is missing.

## Linked sites

| Site | Network address | Shares with other sites |
| --- | --- | --- |
| Clinic | `/dantokotha_front_desk` | Clinic facts, free times, treatment guide |
| Directory | `/dhaka_dental_directory` | Areas, clinic search |

Any site may call these reads, because they return only what the public pages show. Booking,
cancelling and looking up an appointment are never shared. The agents are told never to put a name,
number or booking code in a message to another site. The runtime does not enforce that, which is why
the card shows the whole message.

## Test it

```shell
npm test
node tools/build.mjs --check
```

The tests run the real runtime with a scripted model, so they need no key. `docs/CONFORMANCE.md` has the
official checker's results.

## Put it online

The sites need two different https addresses.

```shell
node tools/build.mjs --clinic https://your-clinic.example --directory https://your-directory.example
```

This writes `dist/clinic` and `dist/directory`. Upload each to its own address. The `_headers` files set the
headers other sites need, on Netlify and Cloudflare Pages.

## Layout

| Path | What it is |
| --- | --- |
| `clinic/`, `directory/` | The two websites: plain HTML, CSS and JavaScript |
| `clinic/dantokotha_front_desk.hocon` | The clinic's three agents |
| `clinic/site-actions.js` | What the agents can do on the page |
| `clinic/js/appointment-book.js` | The booking rules |
| `*/bridge/bridge-actions.js` | What each site shares with others |
| `consent-pack/` | The reusable permission questions |
| `tools/build.mjs` | Copies the shared parts into both sites and builds the networks |
| `vendor/agentify/` | Unchanged runtime and scripts from [agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0) |
| `docs/` | Spec notes, conformance results, demo script and write-up |

## Team

Nahid Ibn Zaman, SM Kaif, Mahmuda Khanum and Farhan Ishraq Ifti.

## AI tools used

Claude Code wrote most of the code, tests and documentation, directed by the team. See `BUILD_LOG.md`.
The page design followed the [unslop](https://github.com/heydamir/unslop) guide by Damir Sokolovsky (CC BY 4.0).

## License

Apache-2.0
