---
name: linux-privesc-enum
description: "Plan a thorough, low-noise Linux privilege-escalation enumeration on a host you already have access to: which vectors to check and how to save output for review. Use when starting post-access enumeration."
license: Apache-2.0
metadata:
  rogue.plugin: privilege-escalation
  rogue.risk: active
---

# Linux privilege-escalation enumeration

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Scope and footing first

- Confirm the host is in scope and that post-exploitation activity is authorised in the rules of engagement. Privilege escalation changes your access level on a real system; it belongs only in an authorised engagement.
- Note how you got access and as which user, so every finding is tied to a starting point.

## Enumerate by vector, not at random

Work the standard Linux vectors and save the evidence for each. Enumeration reads the system; it does not itself escalate.

1. **Context:** `id`, `sudo -l`, current groups, and the kernel and distro version.
2. **sudo rights:** what the current user may run as root, and whether any of it is a known escapable binary (check against GTFOBins rather than guessing).
3. **SUID/SGID binaries:** list them and compare against known-dangerous ones; unusual or custom SUID binaries are high-value leads.
4. **Cron and timers:** scheduled jobs running as root that reference writable scripts or use relative paths.
5. **Writable files and PATH:** world-writable files owned by root, writable service unit files, and writable entries early in a privileged PATH.
6. **Capabilities:** files with Linux capabilities set (`getcap -r / 2>/dev/null`).
7. **Credentials at rest:** readable config, history, key and backup files that may hold passwords or keys.
8. **Services and sockets:** local services running as root and reachable over a socket.

## Automate carefully

- An enumeration script (such as a LinPEAS-style collector) speeds step 1-7 up, but it is noisy and writes to disk. Run it only where the scope allows, redirect its full output to a file as evidence, and prefer a one-shot read over leaving tools on the host.
- Clean up anything you dropped at the end of the engagement.

## Hand off

Give the operator the enumeration commands or script, where the output is saved, and a note that it reads the host (does not escalate). The triage skill turns that output into ranked leads.
