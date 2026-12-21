---
name: scope-check
description: Check a proposed target, command or test step against the engagement's approved scope and exclusions before anything is sent. Use before any target-facing suggestion, when the operator asks "is this in scope?", or when evidence mentions a new domain, subdomain or IP.
license: Apache-2.0
metadata:
  rogue.plugin: core
  rogue.risk: passive
  rogue.tools: ""
---

# Scope check

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## When to run it

- Before you suggest a command, script or request that reaches a target.
- When saved evidence shows an asset nobody has approved yet: a new subdomain, a resolved IP, a redirect to another host, a certificate SAN.
- When the operator asks whether something is in scope.

## Steps

1. Get the current scope. In Rogue, call `rogue_case_summary`. Elsewhere, ask the operator for the scope document or rules of engagement and quote the lines you rely on.
2. List every asset the step would touch. A URL touches its host. A hostname touches every IP it resolves to. A CIDR touches every address in it. Redirects and third-party assets (CDNs, SSO providers, SaaS) count as separate assets.
3. Check each asset against the scope rules:
   - An exclusion always wins over an inclusion.
   - An exact domain covers that domain only. Subdomains need their own inclusion or an explicit wildcard.
   - An IP linked to an in-scope domain is **pending review** until it is approved on its own. Shared hosting and CDN edges are the usual trap.
   - Anything not listed is out of scope.
4. Check the rules of engagement too: testing windows, rate limits, forbidden techniques (for example no brute force, no denial of service), and notification requirements.
5. Answer with a verdict per asset: **in scope**, **excluded**, or **pending review**, plus the rule that decided it.

## Output

```
app.example.com      in scope         (include domain app.example.com)
203.0.113.10         pending review   (resolved from app.example.com; IP not approved)
cdn.example.net      out of scope     (third party, not listed)
```

Then say plainly whether the step can go ahead, and if not, what the operator needs to approve first. Never treat "pending review" as approval.
