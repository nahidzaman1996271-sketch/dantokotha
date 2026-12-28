# Build log

- **2026-12-28, M1:** New project started during the challenge. Clinic site with slot search, booking, look-up and cancelling in English and Bangla; spec notes; booking and wording tests. Code, tests and docs written by Claude Code; plan and direction by Nahid. `serve_site.mjs` (now in `vendor/agentify/`) and `LICENSE` copied from the agentic-web repo.
- **2026-12-28, redesign:** Nahid asked for a plainer look with far fewer colours. The page is now black ink on white with one green, following the unslop guide. Its companion detector reports nothing that needs fixing.
- **2026-12-28, M2 and M3:** Three clinic agents, eight page actions and a confirmation dialog for booking and cancelling.
- **2026-12-28, M4:** Second site, the Dhaka clinic directory, with its own agent. The two sites can call each other after the visitor agrees.
- **2026-12-28, M5:** Consent pack in Bangla and English, used by both sites.
- **2026-12-28, M6:** 49 tests pass. The official checker passes both sites locally. No real AI model has been used yet. Details in `docs/CONFORMANCE.md`.
- **2026-12-28, M7:** README, demo script, Devpost draft and submission checklist. Code, tests and docs for M2 to M7 written by Claude Code.
- **2026-12-28, demo film:** Draft cut made with HyperFrames from recordings of the real site. The AI replies in it are scripted and labelled as a draft. Sound effects from Pixabay. Voice and real-model footage still to come.
- **2026-12-28, team:** SM Kaif joined. The work up to here was done by Nahid with Claude Code.
- **2026-12-28, team:** Mahmuda Khanum and Farhan Ishraq Ifti joined. No work from them yet.
- **2026-12-28, first real model:** Tested with Gemini 3.5 Flash-Lite. It once claimed a booking that did not happen and once dropped a digit from a Bangla phone number. Added `clinic/turn-record.js`: a line from the clinic's own records under booking replies, and the visitor's typed number wins over a miscopied one. The page now switches to Bangla itself, so the agents have seven page actions. 54 tests pass. Code by Claude Code.
- **2026-12-28, more real-model fixes:** Booking results now say BOOKED, CANCELLED or NOTHING CHANGED, because the model once read a success as a refusal. A date with the wrong year is corrected when only one year fits the booking window. 55 tests pass. Code by Claude Code.
- **2026-12-28, demo film:** Narrated by Nahid. The chat shows real Gemini 3.5 Flash-Lite replies, saved from one live run and played back for the recording. Edited with Claude Code and HyperFrames.
- **2026-12-28, English and partner fixes:** English questions sometimes got Bangla answers, so the language rule was rewritten. The directory's agent no longer filters its own page, because that made the clinic ask to open another window. Code by Claude Code.
- **2026-12-28, published:** The code is public on GitHub under Apache-2.0.
- **2026-12-28, online:** Both sites are on Netlify and pass the official checker on their public addresses.
- **2026-12-28, design and shared key:** Stronger design with a drawing that explains each problem, a map of areas and opening-hours bars. A server relay adds the site's AI key, so visitors need none. Claude Code wrote both.
- **2026-12-28, shared key on:** Visitors can chat on both public sites without a key. Both pass the official checker.
