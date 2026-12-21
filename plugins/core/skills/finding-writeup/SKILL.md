---
name: finding-writeup
description: Turn reviewed evidence into a clear finding draft with title, severity, affected assets, evidence citations, impact, uncertainty and remediation. Use when the operator wants to record or report an issue, or asks how to write up something they confirmed.
license: Apache-2.0
metadata:
  rogue.plugin: core
  rogue.risk: passive
  rogue.tools: ""
---

# Finding write-up

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Before you write

- Only write up what the evidence supports. A potential advisory match is not a vulnerability until applicability is established (version, configuration, backports, reachable code path).
- Excluded assets never appear in a finding. Pending-review assets are named as such.
- The operator decides what is saved. In Rogue, use `rogue_propose_finding`, which records a draft only.

## Structure

1. **Title**: the weakness and where it is, in plain words. "TLS 1.0 enabled on app.example.com:443", not "Weak crypto".
2. **Severity**: informational, low, medium, high or critical. Base it on the likely impact in this environment and the effort to exploit, and say which factors drove it. Use CVSS only if the client asks for it.
3. **Affected assets**: each asset, port and protocol, with scope status.
4. **Evidence**: the evidence IDs or files, and the exact lines that show the issue.
5. **Impact**: what an attacker could realistically do, in two or three sentences, without exaggeration.
6. **Uncertainty**: what was not confirmed and why (for example "version string only; backports not checked").
7. **Remediation**: the specific change, plus a way for the client to verify the fix.

## Style

- Write for a client engineer who has not seen the engagement.
- Prefer short sentences and concrete values over adjectives.
- No exploit payloads, credentials or client secrets in the write-up. Point to the evidence record instead.
