---
name: burp-request-testing
description: "Verify one web lead with the smallest possible set of requests through Burp: a single in-scope request with send_http1_request or send_http2_request, or a prepared Repeater tab the operator sends. Covers choosing the request, keeping it low impact, and reading the response. Use when a lead from Burp history or another tool needs confirming and the operator agrees to send traffic."
license: Apache-2.0
metadata:
  rogue.plugin: burp
  rogue.risk: active
  rogue.tools: burpsuite
---

# Burp request testing

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## This sends traffic

`send_http1_request` and `send_http2_request` send a real request to the target through Burp. `create_repeater_tab` and `create_repeater_tab_http2` only prepare a request; nothing goes out until the operator presses Send in Burp. Prefer a Repeater tab when the operator wants to stay hands-on, or when the request changes state.

In Rogue, these tools are scope-checked and follow the workspace's permission mode. In Confirm mode the operator approves each call. If a call is declined or refused, don't retry it with other arguments. Explain what you wanted to check and ask.

Never use Intruder (`send_to_intruder`) from this skill. Brute force and fuzzing are intrusive and need their own explicit sign-off.

## Pick the request

1. Start from a real request in proxy history, not a guess. Copy its method, path, headers and body, and change one thing.
2. State the hypothesis in one line, for example "order 1044 belongs to another user; the API returns it without an ownership check".
3. Choose the smallest change that tests it: one ID, one parameter, one header. Keep the operator's own session unless the test is about missing auth.
4. Prefer safe methods. Use `GET` or `HEAD` to confirm a read. Don't replay `POST`, `PUT`, `PATCH` or `DELETE` against production data without the operator confirming that changing data is allowed; prepare a Repeater tab instead.
5. Set `targetHostname`, `targetPort` and `usesHttps` to match the history item, and make the `Host` header (or `:authority` for HTTP/2) the same host. Rogue checks both against scope.

## Format the request

- HTTP/1.1 `content` is the full raw request: request line, headers, a blank line, then the body. Use `\r\n` line endings. Keep `Content-Length` correct if you change the body.
- HTTP/2 takes `pseudoHeaders` (`method`, `path`, `scheme`, `authority`), `headers` as a map, and `requestBody`. Don't put headers in the body.
- Leave out headers you don't need. Never invent credentials.

## Read the response

Compare with the baseline from history: status, length, key fields, and timing. A difference is evidence only if you can explain it. Quote the few lines that matter and cite the request you sent. If the result is ambiguous, say so and propose the next single request, or stop.

## Hand off

Summarise: hypothesis, the request sent (method, host, path, what changed), what came back, and whether the lead is confirmed, ruled out or still open. Propose a finding draft only for a confirmed result, with the request and response as evidence and a clear note of what was and wasn't tested.
