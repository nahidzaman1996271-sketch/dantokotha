# Conformance

Checked on 28 December 2026 with the official checker, `conformance/check_site.mjs`, at agentic-web
commit `a5efcf5`, in Chrome 159. Both sites were served locally.

| Site | Result |
| --- | --- |
| Clinic | **PASS** |
| Directory | **PASS** |

Two things these runs did not show:

- **The checker did not use a real model.** It needs a provider key for that step, and none was set.
- **We tried a real model by hand** on 28 December 2026: `models/gemini-3.5-flash-lite`, both sites running locally.
  Finding a time, booking, saying no, cancelling and asking the directory all worked. Before that, the model
  once said "booked" when nothing was, once said "not booked" when it was, once miscopied a phone number and
  once wrote the wrong year. The page now prints its own record under such replies, uses the number the visitor
  typed, corrects the year when only one fits, and gives the agents the outcome in plain words. English and Bangla both work.
- **The checker saw no booking question.** It called the booking action with made-up values, and the
  clinic refused them before asking. The browser run below covers this.

## The public sites

On 28 December 2026 the checker, at commit `a5efcf5`, was run again on the public addresses without `--local-site`.

| Site | Result |
| --- | --- |
| https://dantokotha-dental.netlify.app | **PASS** |
| https://dhaka-dental-directory.netlify.app | **PASS** |

The real model request was skipped again, because no key was set.

Later that day the sites changed: visitors now use the site's own key through a relay. The checker was run again.

| Site | Result | Real model request |
| --- | --- | --- |
| https://dantokotha-dental.netlify.app | **PASS** | Answered by the site's relay |
| https://dhaka-dental-directory.netlify.app | **PASS**, one warning | Not made |

The warning: the directory uses the relay on the clinic's address, which the checker does not recognise as a model
address, so it did not send its own request there. We tried that path by hand on the public sites, with real answers:
a free time in Bangla on the clinic, the directory asking the clinic, and the clinic asking the directory. Both
partner calls asked first.

## Run it again

From the agentic-web repository, with both sites running:

```shell
git pull
node conformance/check_site.mjs http://127.0.0.1:8080/ --local-site
node conformance/check_site.mjs http://localhost:8081/ --local-site
```

## The spec's interoperability list (§6)

| Item | Status | How it was checked |
| --- | --- | --- |
| 1. Two-agent network over HTTPS | Partly | Three agents published. HTTPS waits for hosting. |
| 2. Runs in a browser | Yes | Official checker |
| 3. Internal agent and a grounded action | Yes | `tests/agents.test.mjs`, and a browser run |
| 4. Approved call to a second origin | Yes | Browser run: a permission card, then an answer from the directory's own search |
| 5. Second site never gets the key | Yes, for the calls checked | Checker item P6: the key went only to the model provider |
| 6. Private context stays private | Yes | No agent shares any (checker item N11) |
| 7. Bad networks, cycles and limits are stopped | Not tested here | Left to the unchanged reference runtime |

## Browser run

A scripted stand-in replaced the AI provider, and everything else was real:

- The permission card appeared in Bangla with the whole message. Nothing from the directory was loaded
  before the visitor pressed send.
- After that, the directory's agent used its own search and got the two Mirpur clinics open on Friday.
- Declining the booking dialog saved nothing. The agent got the status `cancelled`.
- Confirming saved one booking. The agent got the code, but not the patient's name or number.
- At 375 pixels wide, nothing overflowed. There were no console errors.
