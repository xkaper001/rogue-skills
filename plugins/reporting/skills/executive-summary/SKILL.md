---
name: executive-summary
description: Write a one-page executive summary of an engagement for non-technical leadership, from saved findings only. Use when the operator asks for an executive summary, a management overview, or the opening section of a report.
license: Apache-2.0
metadata:
  rogue.plugin: reporting
  rogue.risk: passive
  rogue.tools: ""
---

# Executive summary

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Inputs

- Saved findings with their severity and review state. In Rogue, use `rogue_list_findings`. Leave out drafts and anything not yet reviewed.
- The engagement objective, scope and dates. In Rogue, use `rogue_case_summary`.
- Anything the client said matters most (a launch, a regulator, a past incident). Ask if you don't know.

## Structure (one page)

1. **Bottom line** in two sentences: the overall risk and the single most important action.
2. **What we tested**: scope, dates and approach in one short paragraph, including what was out of scope.
3. **What we found**: counts by severity, then the three findings that matter most, each as one plain sentence about business impact ("an attacker on the internet could read customer invoices"), not a vulnerability class.
4. **What is working**: one or two controls that held up. This keeps the summary credible.
5. **What to do next**: up to five actions in priority order, each with an owner type (engineering, IT, vendor) and a rough effort (days, weeks).

## Style

- No jargon, CVE numbers or tool names. Those belong in the technical findings.
- Don't inflate. If nothing critical was found, say so plainly.
- Every claim must trace to a saved finding ID. List the IDs in a short footnote line for the reviewer.
