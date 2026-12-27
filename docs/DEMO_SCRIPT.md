# Demo video

The rules ask for a public YouTube video **under 2 minutes** that shows the site in a browser, with **you** explaining it.
AI-generated narration is not allowed, and the film uses no music.

The film is made in `D:\hyperframes\dantokotha-video`. It runs about 1 minute 40 seconds, and your voice sets the final length.

| Part | On screen | What you explain |
| --- | --- | --- |
| 1 | A Bangla question, then the runtime's English permission card | Why the question should be readable |
| 2 | The name | What you built |
| 3 | The clinic page, in English and then Bangla | It works as a normal website |
| 4 | A Bangla question in the chat | Agents run in the browser, and times come from the clinic's code |
| 5 | The booking dialog and the slip | Nothing is booked without a yes |
| 6 | The Bangla permission card, then the directory | One site asks another after you approve |
| 7 | The same card in English and Bangla, and the line of code | Other sites can reuse it |
| 8 | The name again | |

## What is left

1. **Your voice.** The exact lines are in `VOICEOVER.md` in the film's folder.
2. **A real model.** The current cut says "Draft" on screen because its AI replies are scripted. Don't submit it. Set your key in the
   terminal as `OTARI_API_KEY`, then run `node record.mjs chat --real` and `node build.mjs`. The label goes away by itself.
3. **The public address.** Record again after the sites are online, so the film shows the real addresses.
