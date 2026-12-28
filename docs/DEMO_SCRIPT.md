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

## What is real

- Nahid's own voice, cleaned and levelled. No AI or cloned voice.
- The pages, cards, dialogs and booking are recordings of the running sites.
- The AI replies came from Gemini 3.5 Flash-Lite in one live run on 28 December 2026. They were saved and played back for the
  recording, with the waits shortened and the booking code swapped for the one made during the recording.
- The message moving between two windows in part 6 is an illustration.

## What is left

1. Someone watches it with sound before it is uploaded.
2. The film shows the local addresses. Recording it again on the public ones is optional: set `CLINIC_URL` and `DIRECTORY_URL`,
   then run `record.mjs` and `build.mjs`.
