---
name: burp-mcp-setup
description: "Connect Burp Suite to an assistant through PortSwigger's official MCP Server extension: install it, check the address, choose safe approval settings, and connect from Rogue, Claude Code or Codex. Use when the operator wants the assistant to read Burp history or send requests through Burp, or Burp's MCP tools are missing or failing."
license: Apache-2.0
metadata:
  rogue.plugin: burp
  rogue.risk: passive
  rogue.tools: burpsuite
---

# Burp MCP setup

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Install the extension

1. In Burp Suite (Community or Professional), open **Extensions → BApp Store**, find **MCP Server** by PortSwigger, and install it.
2. Open the new **MCP** tab. Check **Enabled** is on. The server listens on `127.0.0.1:9876` by default; change host and port under the advanced options only if that port is taken.
3. Leave **Enable tools that can edit your config** off unless the operator needs the assistant to change Burp settings.
4. Keep Burp's approval prompts on for HTTP requests and history access. They are a second gate: Burp asks the person at the keyboard before the extension sends a request or reads history.

The extension serves Streamable HTTP at `http://127.0.0.1:9876/mcp` and the older SSE transport at `http://127.0.0.1:9876/`. It also ships a stdio proxy jar for clients that only speak stdio; Burp's installer can extract it.

## Connect

- **Rogue:** run `/mcp`, choose **Add Burp Suite…**, then **Use in this workspace**. Rogue labels each Burp tool passive, active or intrusive. Intrusive tools (Intruder, config changes, the task engine) stay off until the workspace allows them. Pick a permission mode with Shift+Tab: Confirm asks before each request.
- **Claude Code:** add an HTTP MCP server pointing at `http://127.0.0.1:9876/mcp`, for example `claude mcp add --transport http burp http://127.0.0.1:9876/mcp`.
- **Other clients:** use the Streamable HTTP URL if supported, otherwise the SSE URL or the stdio proxy jar.

## Burp on another machine

If Burp runs on a Kali VM or another host, don't expose port 9876 to the network. Forward it over SSH and keep the default address on your side:

```
ssh -N -L 9876:127.0.0.1:9876 kali
```

## When it fails

- **Connection refused:** Burp isn't running, the extension is off, or the port differs. Check the MCP tab.
- **Tools listed but calls say "denied by Burp Suite":** the operator declined Burp's prompt, or auto-approve is off for that host. That's working as intended.
- **No scanner or Collaborator tools:** those exist only in Burp Professional.
- **Fewer tools than expected:** config-editing tools are hidden unless enabled in the MCP tab.
