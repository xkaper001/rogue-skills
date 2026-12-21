---
name: sqlmap-injection-testing
description: "Plan a scoped, least-impact sqlmap run against a parameter you already suspect is injectable: set detection level, risk, techniques and safeguards. Use before running sqlmap, and only where exploitation is authorised."
license: Apache-2.0
metadata:
  rogue.plugin: sqlmap
  rogue.risk: intrusive
  rogue.tools: sqlmap
---

# sqlmap injection testing

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## This is intrusive

sqlmap sends real injection payloads and can modify or dump data. Run it only where the rules of engagement explicitly authorise active exploitation of the specific target and parameter. If in doubt, stop and confirm with the operator. Never run data-modifying or OS-level options without written sign-off.

## Start from a suspected point, not a sweep

- Identify the request and parameter you already have reason to suspect (from an error, a differential response, or a manual test). Feed sqlmap that one request, not a crawl of the whole site.
- Save the raw request to a file and use `-r request.txt` so headers, cookies and method are exact. Mark the injectable parameter with `-p <name>`.

## Keep impact low

- Begin at the lowest detection and risk: `--level=1 --risk=1`. Raise only if detection fails and the scope allows it.
- Limit techniques to what fits: `--technique=BT` (boolean + time) is lower-impact than stacked queries or inline. Avoid stacked queries unless authorised.
- Enumerate structure before data: `--banner`, `--current-db`, `--dbs`, then `--tables`. Dumping rows (`--dump`) touches real data; only with explicit sign-off, and prefer `--dump --where` or a single non-sensitive column to prove impact.
- Never use `--os-shell`, `--os-cmd`, `--sql-shell` or file read/write options unless the scope names them.

## Stay safe and in scope

- Throttle with `--delay` and `--time-sec`, and set `--threads` low, so you don't overload a production database.
- Use `--batch` only once you've reviewed the prompts it will auto-answer.
- Keep sqlmap's session and log files as evidence.

## Hand off

Give the operator the exact command, state that it sends injection payloads, name what it will enumerate (structure, not data, by default), and mark it intrusive. It must not run until the operator confirms the specific target and that exploitation is in scope.
