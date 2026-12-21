---
name: nuclei-template-selection
description: "Choose which Nuclei templates and tags to run against a scoped target by risk and relevance, and build a command that saves cited output. Use before running Nuclei."
license: Apache-2.0
metadata:
  rogue.plugin: nuclei
  rogue.risk: active
  rogue.tools: nuclei
---

# Nuclei template selection

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Before you scan

- Confirm every target in the list is in scope. Nuclei runs well against many hosts, so the risk of hitting something out of scope is higher; pass a reviewed target file, not a wildcard.
- Decide on a risk ceiling with the operator. Some templates send real exploitation traffic. Default to detection, not exploitation.

## Match templates to the target

- Start from what fingerprinting found. If the stack is known (e.g. a specific CMS or framework), run its tag rather than the whole set: `-tags wordpress`, `-tags apache`, `-tags springboot`.
- Use severity to gate noise: `-severity critical,high` for a first pass, widen later.
- Prefer `-templates` pointed at reviewed template directories over `-update-templates` pulling everything blindly. Pin the template version so a run is reproducible and auditable.
- Exclude intrusive categories unless the scope allows them: `-exclude-tags intrusive,dos,fuzz`.

## Build a safe, saved command

- `nuclei -list targets.txt -severity critical,high -exclude-tags intrusive,dos -jsonl -o nuclei.jsonl`
- Rate-limit with `-rate-limit <rps>` and `-concurrency <n>` to stay inside the agreed throughput.
- Keep the JSONL output as evidence; the triage skill reads it.

## Hand off

Give the operator the command, the template tags and severity it covers, the output file, and one line on request volume. Mark it target-facing. Call out any template that performs active exploitation so they can decide explicitly.
