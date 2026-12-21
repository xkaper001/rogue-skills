---
name: nikto-scan-planning
description: "Turn a scoped web target into a tuned Nikto command: pick the right tuning options, format saved output, and set rate and TLS flags. Use before running Nikto against an authorised host."
license: Apache-2.0
metadata:
  rogue.plugin: nikto
  rogue.risk: active
  rogue.tools: nikto
---

# Nikto scan planning

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Before you scan

- Confirm the host and port are in scope and not on the excluded list.
- Nikto is noisy by design: it sends thousands of requests and is trivially logged. Check the rules of engagement for a scan window and any WAF or IPS that may block or alert.
- Fingerprint first (see the whatweb plugin). A known stack lets you tune Nikto instead of running everything.

## Build the command

- Target one host at a time: `nikto -h https://app.example.com -p 443`.
- Save machine-readable output so the triage skill can read it: `-o nikto-app.json -Format json` (or `-Format xml`). Always keep the raw output as evidence.
- Tune to the target with `-Tuning`. Drop categories that don't apply rather than running the full set:
  - `1` interesting files, `2` misconfiguration, `3` information disclosure, `4` injection (XSS/script), `b` software identification, `c` remote source inclusion.
  - For a hardened production app, start with `-Tuning 23b` (config, info, software) before anything intrusive.
- Pass authentication with `-id user:pass` only when the scope allows authenticated scanning.
- Supply the fingerprinted server with `-nossl` / `-ssl` set correctly; a wrong TLS guess wastes the run.

## Keep it in scope and gentle

- Rate-limit with `-Pause <seconds>` between requests when the rules of engagement cap throughput.
- Use `-maxtime` to cap a run so it fits the agreed window.
- Never point Nikto at a host you only reached through an open redirect or a vhost you haven't confirmed is in scope.

## Hand off

Give the operator the exact command, the output file it writes, and one line on what it will send (request volume and categories). Mark the step target-facing: it needs an explicit scope confirmation before it runs.
