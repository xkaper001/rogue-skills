---
name: ghidra-mcp-setup
description: "Connect Ghidra to an assistant through the GhidraMCP plugin and its ghidra-mcp bridge: install the extension, enable the plugin, start the bridge, and connect from Sandy, Claude Code or Codex. Use when the operator wants the assistant to read or annotate a program in Ghidra, or Ghidra's MCP tools are missing or failing."
license: Apache-2.0
metadata:
  sandy.plugin: ghidra
  sandy.risk: passive
  sandy.tools: ghidra
---

# Ghidra MCP setup

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

Reverse engineering a client's binary is usually covered by the engagement, but check the rules of engagement for licence or EULA limits first, and treat the binary and anything recovered from it as client data.

## Install the plugin

GhidraMCP is two parts: a Ghidra plugin that serves the open program over HTTP on `127.0.0.1:8080`, and a Python bridge (`ghidra-mcp`) that speaks MCP to the assistant.

1. Download the GhidraMCP release that matches the operator's Ghidra version from https://github.com/LaurieWired/GhidraMCP/releases.
2. In Ghidra, open **File → Install Extensions**, press **+**, choose the release zip, and restart Ghidra.
3. Enable **GhidraMCPPlugin** under **File → Configure → Developer**.
4. Open the binary in the **CodeBrowser** and let auto-analysis finish. The tools answer for the program that is open there.
5. Optional: change the port under **Edit → Tool Options → GhidraMCP HTTP Server**. Keep it on `127.0.0.1`.

## Connect

The bridge runs with `uvx` (from uv), so there is nothing else to install:

```
uvx --from git+https://github.com/LaurieWired/GhidraMCP ghidra-mcp --ghidra-server http://127.0.0.1:8080/
```

Without uv, `pip install git+https://github.com/LaurieWired/GhidraMCP` and run `ghidra-mcp` with the same arguments.

- **Sandy:** run `/mcp`, choose **Add Ghidra…**, then **Use in this workspace**. Reading is passive. Renaming, retyping and commenting are active: Confirm mode asks before each one, Auto runs them. Decompiled code, disassembly, strings and memory follow *Ask before sharing evidence excerpts*.
- **Claude Code:** `claude mcp add ghidra -- uvx --from git+https://github.com/LaurieWired/GhidraMCP ghidra-mcp --ghidra-server http://127.0.0.1:8080/`
- **Other clients:** use the same command as a stdio server, or start the bridge with `--transport streamable-http --mcp-port 8081` and connect to `http://127.0.0.1:8081/mcp`.

## When it fails

- **The bridge starts but every call errors:** Ghidra isn't running, the plugin is off, no program is open in the CodeBrowser, or the port differs from `--ghidra-server`.
- **The bridge doesn't start:** uv isn't installed or isn't on `PATH` for the program that launches it. Use the full path to `uvx`, or install `ghidra-mcp` with pip.
- **Results describe a different binary:** the tools follow the program in the active CodeBrowser window. Switch to the right one.
- **Names or comments don't appear:** the project changed but wasn't saved. Save in Ghidra; nothing is written to disk until then.
