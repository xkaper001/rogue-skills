---
name: nmap-nse-selection
description: Choose Nmap Scripting Engine (NSE) scripts by risk category for a specific open service, and explain what each script sends before it is run. Use when the operator wants more detail on a service found by Nmap, or asks which NSE scripts are safe to run.
license: Apache-2.0
compatibility: Requires Nmap 7.80 or later on the operator's tools host.
metadata:
  rogue.plugin: nmap
  rogue.risk: active
  rogue.tools: nmap
---

# NSE script selection

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Principle

Pick scripts for a named service on a named port, never `--script all` or broad wildcards. Every script sends traffic, and some categories can lock accounts, change state or crash fragile services.

## Steps

1. Start from a saved scan that shows the port as open with a probed service.
2. Look up the categories in [references/nse-categories.md](references/nse-categories.md). Default to scripts in the `safe` category. Anything in `intrusive`, `brute`, `dos`, `exploit` or `vuln` needs explicit permission in the rules of engagement, and you should say which permission it needs.
3. Check the script's own documentation with `nmap --script-help <name>` on the tools host. Arguments such as credentials files or thread counts change the risk.
4. Build a narrow command: one host or a short target file, the specific port with `-p`, `-sV` if the script depends on version detection, and `-oX` output.

## Example

```
nmap -sV -p 443 --script ssl-enum-ciphers,ssl-cert \
  -oX 2026-12-07_app-example-com_443_tls.xml app.example.com
```

`ssl-enum-ciphers` and `ssl-cert` are in the `safe` category: they complete normal TLS handshakes and read the certificate.

## Never by default

- `brute` scripts (account lockout, noisy logs).
- `dos` scripts.
- `exploit` scripts, or `vuln` scripts that are not also `safe`.
- `--script-args` that load credential lists.
