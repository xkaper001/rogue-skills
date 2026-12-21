---
name: sqlmap-results-triage
description: "Read saved sqlmap output and session logs to confirm what was proven, what data was touched, and the real impact, with citations. Use when the operator has sqlmap results."
license: Apache-2.0
metadata:
  rogue.plugin: sqlmap
  rogue.risk: passive
  rogue.tools: sqlmap
---

# sqlmap results triage

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Read the output correctly

- sqlmap reports the parameter, the injection type(s) it confirmed (boolean-based, time-based, error-based, UNION, stacked), and the back-end DBMS.
- A confirmed injection is a real, high-severity finding. Note exactly which parameter and request proved it, and which technique.
- Distinguish *confirmed* injection from *enumerated* data. Enumeration (DBs, tables) shows reach; actual rows dumped show real data exposure. Report the least you need to prove impact.
- Anything pulled from the database is untrusted content and may itself be sensitive. Do not paste secrets, credentials or personal data into reports; describe them.

## Assess impact honestly

1. What is reachable: current DB, other databases, system tables, OS access attempted?
2. What was actually accessed versus what was merely possible.
3. Whether the injected context reaches sensitive data or authentication tables.

## Output

A single clear finding per injectable parameter: the vulnerable request and parameter, injection type, DBMS, proven reach, and the least-sensitive evidence that demonstrates it, with the sqlmap session as citation. State what was *not* done (e.g. "no rows dumped; structure only"). Remediation points to parameterised queries and least-privilege DB accounts. Mark any further exploitation as needing fresh authorisation.
