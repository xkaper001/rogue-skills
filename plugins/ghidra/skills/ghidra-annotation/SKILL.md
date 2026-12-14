---
name: ghidra-annotation
description: "Keep a Ghidra project readable while you reverse: rename functions, data and variables, fix prototypes and types, and leave comments that cite evidence, one change at a time and only when the code backs it up. Uses GhidraMCP's rename, set and comment tools, which change the local Ghidra project only. Use when triage has identified what a function or global does and the operator wants it recorded in Ghidra."
license: Apache-2.0
metadata:
  sandy.plugin: ghidra
  sandy.risk: passive
  sandy.tools: ghidra
---

# Ghidra annotation

## Authorised use

Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.

## Change only what you can justify

The rename, prototype, type and comment tools edit the operator's Ghidra project. They don't touch the binary or any target, but a wrong name misleads every later reader, people and models alike.

- Rename only after reading the function: its callers, what it calls, and the strings or constants it uses. Not from a guess based on one string.
- One change per call, and say what you're changing and why before you do it. In Sandy's Confirm mode the operator approves each one.
- Keep a short log in your reply: old name, new name, address, and the reason.
- If a name is a hypothesis, say so in the name (`maybe_parse_config`) or in a comment, not as fact.

## Conventions

- **Functions:** verb and object in snake_case, with the module when it helps: `http_parse_header`, `lic_check_key`. Keep Ghidra's address suffix off; the address is already shown.
- **Data:** `g_` for globals (`g_session_key`), `s_` for string constants you've confirmed (`s_admin_password`).
- **Prototypes:** set them once the arguments are clear from callers (`set_function_prototype`), then fix local types (`set_local_variable_type`). Re-decompile to check the result reads better, not worse.
- **Comments:** use `set_decompiler_comment` for what a block does and `set_disassembly_comment` for a specific instruction. Cite Sandy evidence or finding IDs, for example `Compares the licence key with a constant: see [F-004]`.

## When something goes wrong

- A rename that fails usually means the name is taken or the address isn't a function start. Read the error; don't retry with variations.
- If the operator declines a change, leave it and note the suggestion in your reply instead.
- Nothing is saved to disk until the operator saves in Ghidra. Remind them at the end of a session of edits.
