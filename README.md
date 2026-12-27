# Dantokotha Agentic Front Desk

A dental clinic front desk for the open agentic web, in Bangla and English.
Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

**Status:** milestone 1 of 7. The clinic site works on its own. The agents come next.

Dantokotha Dental is a made-up clinic. Its doctors, prices and bookings are sample data,
and bookings are kept only in the visitor's own browser.

## Run it

You need Node.js 22 or newer. There is nothing to install.

```shell
npm start
```

Open http://127.0.0.1:8080/. Run the tests with `npm test`.

## What works now

- Pick what is wrong and see the earliest free times with a suitable dentist.
- Book a time, look it up with its code and mobile number, and cancel it.
- Switch between English and Bangla. Phone numbers can be typed in either script.

## Layout

| Path | What it is |
| --- | --- |
| `clinic/` | The website: plain HTML, CSS and JavaScript |
| `clinic/data/treatments.json` | Treatments, price ranges and urgent-care advice in both languages |
| `clinic/js/appointment-book.js` | The booking rules |
| `clinic/js/clinic-page.js` | Connects the page to the rules; the agents will call the same operations |
| `docs/SPEC_NOTES.md` | Summary of the agentic web spec |
| `tests/` | Node tests |
| `tools/serve_site.mjs` | Local server, copied unchanged from the [agentic-web repo](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0) |

## AI tools used

Claude Code wrote code, tests and documentation with me. See `BUILD_LOG.md`.

## License

Apache-2.0
