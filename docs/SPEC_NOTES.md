# Spec notes

My summary of the [MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md),
Profile 0.3, read at repo commit `a5efcf5` (26 Dec 2026). The challenge accepts Profile 0.2 or 0.3.

## The idea

A normal website publishes its agents as data. The visitor's browser downloads that data
and runs the agents. No agent server is needed.

## Files a site publishes (§3.3)

| File | What it holds |
| --- | --- |
| `agent-manifest.json` | One entry per network: `name`, `front_man` (the entry agent) and `hocon` (where the network file is). Also the default model router and the peer policy. |
| `<name>.network.json` | The agents: names, descriptions, instructions, input schemas and the tools each may call. Data only, with nothing left to substitute (§2.2). It is public, so it never holds secrets. |
| `links.json` | Short names for partner networks, mapped to full URLs. |

Other sites' browsers must be able to read these files, so the host sends
`Access-Control-Allow-Origin: *` on them (§3.4). Production uses HTTPS.

## What the runtime must do (§3.1)

- Refuse a malformed network before any model call.
- Run the agents, their tool calls and their calls to each other, within fixed limits.
- Check action arguments, and show the visitor the destination and arguments before a write.
- Report a timeout after a write started as an **unknown outcome**, and never repeat it by itself.

The reference runtime opens a confirmation only for actions marked `irreversible`.
Booking and cancelling will both be marked that way.

## Calling another site (§3.2, §5)

1. The partner is a URL ending in its exact network name.
2. The visitor is told the origin and the purpose, and approves, **before** any request is sent.
3. The partner's agents then run in our visitor's browser, on our visitor's model.
4. The partner never gets the visitor's key and can't change the router.
5. Private context (`sly_data`) is not shared unless a field is named explicitly.

Partner instructions are untrusted input (§5).

## Keys (§4)

A visitor's key stays in their browser and goes only to the router they chose. It must not
appear in URLs, manifests, network files, prompts, action arguments, traces or partner
requests. A site may also offer a default router that it pays for.

## Interoperability list (§6)

Tracked in `CONFORMANCE.md` once the agents exist (from M2).

1. Publish a two-agent network and a manifest over HTTPS.
2. Load and run it in a browser.
3. Call an internal agent and a grounded capability (a site action or MCP).
4. After approval, load a named network from a second origin.
5. Show the second site never gets the visitor's key or changes the router.
6. Show private context is absent at the partner unless allowed.
7. Stop an invalid network, a cycle, an over-budget request and a denied origin with visible errors.

## Notes for this project

- The official check looks for English words when it finds the chat box, so the page opens
  in English and Bangla is one tap away.
- Network and agent names use ASCII letters only.
- The runtime has no translation support. Its permission cards are English only, which is
  the gap our Bangla consent pack fills (M5).
