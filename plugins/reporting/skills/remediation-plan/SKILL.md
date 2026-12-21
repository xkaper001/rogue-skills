---
name: remediation-plan
description: Turn saved findings into a prioritised remediation plan with owners, effort, quick wins and verification steps. Use when the operator or client asks what to fix first, wants a remediation roadmap, or is planning a retest.
license: Apache-2.0
metadata:
  rogue.plugin: reporting
  rogue.risk: passive
  rogue.tools: ""
---

# Remediation plan

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Steps

1. Collect reviewed findings with severity, affected assets and remediation notes. In Rogue, use `rogue_list_findings`.
2. Group findings that share a root cause (one outdated base image, one missing header policy, one weak TLS configuration). Fixing the cause closes several findings at once.
3. Score each group on two axes: **risk** (severity, exposure to the internet, data involved) and **effort** (configuration change, code change, vendor dependency).
4. Order the plan:
   - **Now (this week)**: high risk, low effort. These are the quick wins.
   - **Next (this month)**: high risk, high effort. Name an interim mitigation for each.
   - **Later**: low risk. Batch them into normal maintenance.
5. For each item give: the findings it closes, the owner type, the concrete change, and **how to verify the fix** without the tester (a config check, a header check, a version check).

## Output

A table with columns: priority, item, findings closed, owner, effort, verification. Then a short paragraph on what a retest should cover and roughly how long it will take.
