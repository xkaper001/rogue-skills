---
name: whatweb-fingerprinting
description: Plan a WhatWeb run against an approved web target at the right aggression level and produce the exact command with JSON or XML output for later review. Use when the operator wants to identify the web stack, CMS, frameworks or server software of an in-scope site.
license: Apache-2.0
compatibility: Requires WhatWeb 0.5 or later on the operator's tools host.
metadata:
  rogue.plugin: whatweb
  rogue.risk: active
  rogue.tools: whatweb
---

# WhatWeb fingerprinting

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Aggression levels

| Level | Flag | Traffic | Use when |
|---|---|---|---|
| Stealthy | `-a 1` (default) | One request per target, follows redirects | Almost always. Start here. |
| Aggressive | `-a 3` | Extra requests when a plugin matches, to pin versions | The rules of engagement allow more requests and level 1 left a gap |
| Heavy | `-a 4` | Many requests per plugin to every target | Rarely. Needs explicit permission; noisy in logs |

## Steps

1. Scope-check the URL's host and every host it redirects to. WhatWeb follows redirects by default: add `--max-redirects 0` if a redirect leaves scope, or `--follow-redirect=same-site`.
2. Write targets to a file and use `-i targets.txt`. Keep the scheme and port explicit (`https://app.example.com:8443/`).
3. Set a polite request rate if the client asked for one: `--wait <seconds>` and `--max-threads`.
4. Save structured output: `--log-json=<file>.json` (preferred) or `--log-xml`. Add `--log-brief` for a quick human summary.
5. Set an honest user agent if the rules of engagement require testers to be identifiable: `-U "<agreed string>"`.

## Example

```
whatweb -a 1 --follow-redirect=same-site --max-threads 4 \
  -i targets.txt --log-json=2026-12-07_app-example-com_whatweb.json
```

State the number of requests per target for the chosen level and remind the operator to keep the JSON with the engagement evidence.
