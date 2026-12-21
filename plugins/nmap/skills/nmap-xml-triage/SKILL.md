---
name: nmap-xml-triage
description: Triage saved Nmap XML into a ranked list of interesting services, version leads and follow-up checks, citing the run and host for each item. Use when the operator has an nmap -oX file or asks what stands out in a port scan.
license: Apache-2.0
metadata:
  rogue.plugin: nmap
  rogue.risk: passive
  rogue.tools: nmap
---

# Nmap XML triage

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Read the run correctly

- Check `nmaprun@args` for what was actually scanned: scan type, port range, `-sV` or not, timing. A port missing from a top-1000 scan was never tested, not closed.
- `state="open|filtered"` and `filtered` mean no clear answer, usually a firewall. Do not report them as open.
- `service@method="table"` means Nmap guessed the service from the port number. `method="probed"` means it saw a response. Only probed services support version claims.
- `service@conf` below 10 and `extrainfo` fields are hints, not facts.
- `hostname` entries of type PTR come from reverse DNS and may point outside scope.

In Rogue, the import already normalises this. Use `rogue_list_ports` and `rogue_port_history` rather than parsing by hand.

## Rank what stands out

1. Remote administration: 22 ssh, 3389 ms-wbt-server, 5900 vnc, 5985/5986 winrm, 23 telnet.
2. Data stores reachable from the scan position: 3306, 5432, 1433, 1521, 6379, 9200, 27017, 11211.
3. File and directory services: 21, 139/445, 2049, 389/636.
4. Web services on unusual ports, and admin panels (8080, 8443, 9000, 10000).
5. Old version strings. Treat them as **potential advisory matches** until backports and configuration are checked.
6. Changes against the previous comparable run: new open ports, closed ports, version changes.

## Output

For each item: asset, port/protocol, service and version (observed or inferred), why it matters, citation, and the next step marked passive or target-facing. End with gaps, for example "UDP not scanned" or "no -sV on this run".
