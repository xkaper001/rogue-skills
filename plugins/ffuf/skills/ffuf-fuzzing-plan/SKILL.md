---
name: ffuf-fuzzing-plan
description: "Turn a scoped web target into a tuned ffuf command: choose the fuzzing mode, wordlist, matchers and filters, and set rate limits. Use before running ffuf."
license: Apache-2.0
metadata:
  rogue.plugin: ffuf
  rogue.risk: active
  rogue.tools: ffuf
---

# ffuf fuzzing plan

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Before you fuzz

- Confirm the host is in scope. Content discovery generates a lot of requests and shows clearly in logs.
- Calibrate against the target's baseline first: request a path you know is missing and note the status, size and word count of its response. That baseline drives your filters.

## Pick the mode

- **Directory and file discovery:** one `FUZZ` keyword in the path, a content wordlist. `ffuf -u https://app.example.com/FUZZ -w content.txt`.
- **Parameter discovery:** `FUZZ` in the query string with a parameter-name wordlist.
- **Value fuzzing / clusterbomb / pitchfork:** multiple keywords only when you genuinely need the combination; it multiplies request count fast.

## Choose the wordlist deliberately

- Match the stack: a PHP app wants `-e .php,.bak`; a Java app wants different extensions. Don't run a giant generic list against a known stack.
- Start small (common paths) and escalate only if the first pass is clean.

## Filter so the output is readable

- Filter out the baseline: `-fc 404` plus `-fs <size>` or `-fw <words>` for the catch-all response you calibrated.
- Or match only what you want: `-mc 200,204,301,302,401,403`.
- Rate-limit with `-rate <rps>` and `-p <delay>` to stay inside the agreed throughput, and `-t <threads>` to cap concurrency.
- Save output for triage: `-o ffuf.json -of json`.

## Hand off

Give the operator the command, the wordlist and filters, the output file, and the expected request volume. Mark it target-facing; it needs a scope confirmation before it runs.
