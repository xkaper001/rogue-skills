---
name: nmap-scan-planning
description: Plan a scoped Nmap run (host discovery, port selection, service detection, timing) and produce the exact command with XML output for later import. Use when the operator asks how to scan an approved target, which Nmap options to use, or how to re-scan to confirm a change.
license: Apache-2.0
compatibility: Requires Nmap 7.80 or later on the operator's tools host.
metadata:
  rogue.plugin: nmap
  rogue.risk: active
  rogue.tools: nmap
---

# Nmap scan planning

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Steps

1. **Scope first.** Run the scope check for every target and resolved address. Write targets to a file (`-iL targets.txt`) and pass known exclusions with `--excludefile excludes.txt` so a typo cannot widen the run.
2. **Pick the goal**, because it decides the options:
   - *Is the host up?* `-sn` (ping scan only, no port scan).
   - *What is listening?* a TCP port scan. Start with `--top-ports 1000`, widen to `-p-` only when the rules of engagement allow the extra traffic.
   - *What is it?* add `-sV` for service and version detection on the open ports you already know about.
   - *Has it changed?* repeat the earlier run's exact options against the same targets so the comparison is fair.
3. **Choose the scan type.** `-sS` (SYN) needs root; `-sT` (connect) does not and is noisier in logs. UDP (`-sU`) is slow: limit it to named ports such as 53, 123, 161, 500.
4. **Respect the environment.** Default timing is `-T3`. Use `-T2` or `--max-rate` for fragile or production systems, and note any testing window. Avoid `-T5` and `--min-rate` above what the client agreed.
5. **Always save XML** with `-oX`, using a name that says target, scope and date, plus `-oN` if a human-readable copy helps. Rogue imports the XML with `/import`.
6. **Leave scripts out** unless there is a reason. If you need NSE, use the nmap-nse-selection skill to pick safe categories.

## Example

```
sudo nmap -sS -sV --top-ports 1000 -T3 \
  -iL targets.txt --excludefile excludes.txt \
  -oX 2026-12-07_app-example-com_top1000.xml -oN 2026-12-07_app-example-com_top1000.nmap
```

Explain each option in one line, state roughly how many packets per host the run sends, and say what the operator should import afterwards.

## Avoid

- Scanning resolved IPs that are still pending review.
- `-A` as a default: it bundles OS detection, version detection, default scripts and traceroute, which is more traffic than most questions need.
- Running from a shared or untrusted host without telling the operator where results are stored.
