---
name: web-test-plan
description: Build a scoped web application test plan from the rules of engagement and saved recon, organised by OWASP Web Security Testing Guide areas, with each check marked passive or target-facing. Use when the operator starts a web app engagement or asks what to test next on an in-scope site.
license: Apache-2.0
metadata:
  rogue.plugin: web-methodology
  rogue.risk: active
  rogue.tools: ""
---

# Web application test plan

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Inputs

- Approved scope: hostnames, paths, environments (production or staging), test accounts and roles.
- Rules of engagement: testing windows, rate limits, forbidden techniques (often denial of service and brute force), data handling.
- Saved recon: port scans, fingerprints, crawls. In Rogue, use `rogue_case_summary` and `rogue_list_ports`.

## Build the plan

1. List each in-scope application with its technology (from saved fingerprints), authentication type and roles.
2. Walk the areas in [references/wstg-areas.md](references/wstg-areas.md). For each area, keep only the checks that apply to this application and are allowed by the rules of engagement.
3. Mark every check:
   - **passive**: review saved evidence or documentation, no new traffic.
   - **target-facing**: needs a scope check first. Note the expected request volume.
   - **needs permission**: anything resembling brute force, heavy fuzzing or account lockout. Ask the operator to confirm it is allowed.
4. Order by value: authentication and access control first, then input handling, then configuration.
5. For each check, say what evidence to save (request and response, screenshot, tool output) so findings can cite it later.

## Output

A checklist grouped by area, each line with the check, its marking, the evidence to save, and a status box. End with open questions for the client, such as missing test accounts or unclear environments.
