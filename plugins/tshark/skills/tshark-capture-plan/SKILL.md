---
name: tshark-capture-plan
description: "Plan a scoped, privacy-aware packet capture: choose the interface, capture filter, rotation and storage so the saved pcap is useful and minimal. Use before capturing traffic."
license: Apache-2.0
metadata:
  rogue.plugin: tshark
  rogue.risk: passive
  rogue.tools: tshark
---

# TShark capture plan

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Before you capture

- Capturing traffic can record third-party and personal data. Confirm the capture is authorised, scoped to the hosts in the engagement, and allowed under the rules of engagement and applicable privacy rules.
- Capture is passive: TShark reads what crosses the wire, it does not send payloads to targets. Keep it that way; this skill is for observation, not injection.

## Scope the capture at the filter, not after

- Use a capture (BPF) filter to record only in-scope traffic: `tshark -i eth0 -f "host 192.0.2.10 and port 443" -w capture.pcapng`.
- Narrow by host and port so you don't record unrelated users' sessions. Minimise what you collect.
- Rotate files to keep them manageable: `-b filesize:10240 -b files:10` writes 10 MB ring-buffer files.
- Set a stop condition with `-a duration:<seconds>` so the capture fits the window.

## Store it safely

- A pcap can contain credentials and session tokens. Store it as sensitive evidence, restrict access, and plan its deletion at the end of the engagement.
- Prefer `.pcapng` so capture metadata and comments are preserved.

## Hand off

Give the operator the capture command, the filter (what it records and excludes), the rotation and stop settings, and a note that the file is sensitive. The capture itself is passive, but the data handling needs care.
