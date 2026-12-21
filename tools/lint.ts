#!/usr/bin/env bun
// Agent Skills spec checks plus Rogue's offsec content policy.
//   bun tools/lint.ts                 lint everything
//   bun tools/lint.ts --base <ref>    also require a version bump for plugins changed since <ref>
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { ROOT, RISKS, KINDS, loadPlugins, meta, riskRank, skillTools, walk, type Plugin } from "./lib.ts";

export const AUTHORISED_USE = "Use this skill only for targets the operator is authorised to test, inside the approved scope and rules of engagement. Before suggesting anything that sends traffic to a target, confirm the target is in scope and not excluded. Prefer saved evidence over new traffic. If you cannot run commands yourself, give the operator the exact command and say what it will send.";

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const ALLOWED_EXT = new Set([".md", ".txt"]);
const FM_KEYS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]);

// Secrets that must never be committed in skill text.
const SECRET_PATTERNS: [RegExp, string][] = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/\bAKIA[0-9A-Z]{16}\b/, "AWS access key id"],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, "GitHub token"],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/, "Slack token"],
  [/\bsk-[A-Za-z0-9_-]{20,}\b/, "API secret key"],
];
// Exploit payload markers. Skills point to evidence and methods, never ship payloads.
const PAYLOAD_PATTERNS: [RegExp, string][] = [
  [/\/bin\/(ba)?sh\s+-i\b.*\/dev\/tcp\//, "reverse shell"],
  [/\bnc(at)?\s+(-\w+\s+)*-e\s+\/bin\//, "netcat shell"],
  [/msfvenom\s+.*-p\s+/, "msfvenom payload"],
  [/(\\x[0-9a-fA-F]{2}){16,}/, "shellcode bytes"],
];
const isDocIp = (ip: string) => {
  const [a, b, c] = ip.split(".").map(Number) as [number, number, number];
  return a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113) || a === 0;
};
const IP_RE = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;
// Domains used in examples must be reserved example names (RFC 2606 / 6761).
const DOMAIN_RE = /\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|ai|dev|co|uk|in|de|app)\b/g;
const ALLOWED_DOMAINS = /(^|\.)(example\.(com|net|org)|nmap\.org|github\.com|githubusercontent\.com|agentskills\.io|owasp\.org|rogue\.ai)$/i;

export interface Problem { where: string; message: string }

export function lintPlugin(p: Plugin, root = ROOT): Problem[] {
  const out: Problem[] = [];
  const rel = relative(root, p.dir);
  const add = (where: string, message: string) => out.push({ where, message });
  const s = p.spec;
  if (!NAME_RE.test(s.name ?? "") || s.name !== p.dir.split("/").pop()) add(rel, "plugin name must be kebab-case and match its folder");
  if (!SEMVER_RE.test(s.version ?? "")) add(rel, `version "${s.version}" is not semver`);
  if (!s.description || s.description.length > 1024) add(rel, "plugin description is required (≤1024 chars)");
  if (!RISKS.includes(s.risk)) add(rel, `risk must be one of ${RISKS.join(", ")}`);
  if (!s.license) add(rel, "license is required");
  if (!KINDS.includes(s.kind)) add(rel, `kind must be one of ${KINDS.join(", ")}`);
  else if (s.kind === "tool" && !s.tools.length) add(rel, "a tool plugin must declare at least one tool");
  else if (s.kind === "standalone" && s.tools.length) add(rel, "a standalone plugin must not declare tools (make it kind: tool)");
  if (s.autoInstall !== undefined && (typeof s.autoInstall !== "boolean" || s.kind !== "standalone")) add(rel, "autoInstall is a boolean for standalone plugins only (tool plugins install when their tool is detected)");
  if (s.autoInstall && s.risk !== "passive") add(rel, "only passive standalone plugins may install for everyone (autoInstall)");
  for (const t of s.tools) if (!NAME_RE.test(t.id) || !t.bin) add(rel, `tool ${JSON.stringify(t)} needs a kebab-case id and a bin`);
  if (s.mcp !== undefined && (!Array.isArray(s.mcp) || s.mcp.some((m) => typeof m !== "string" || !NAME_RE.test(m)))) add(rel, "mcp must be a list of kebab-case Rogue MCP preset ids");
  if (s.mcp?.length && s.kind !== "tool") add(rel, "only tool plugins can pair with an MCP server (mcp)");
  if (!p.skills.length) add(rel, "plugin has no skills");

  // Only markdown/text under skills/, no symlinks, no scripts in v1.
  const sdir = join(p.dir, "skills");
  const visit = (d: string) => {
    for (const n of readdirSync(d)) {
      const f = join(d, n), st = lstatSync(f), r = relative(root, f);
      if (st.isSymbolicLink()) add(r, "symlinks are not allowed");
      else if (st.isDirectory()) { if (n === "scripts") add(r, "scripts/ is not allowed in v1 (markdown-only skills)"); visit(f); }
      else if (!ALLOWED_EXT.has(extname(n).toLowerCase())) add(r, `file type ${extname(n) || "(none)"} is not allowed; skills are markdown only`);
      else if (st.mode & 0o111) add(r, "files must not be executable");
    }
  };
  try { visit(sdir); } catch { /* reported above as no skills */ }

  let maxRisk = 0;
  for (const sk of p.skills) {
    const where = relative(root, join(sk.dir, "SKILL.md"));
    const fm = sk.frontmatter;
    if ((fm as any).__error) { add(where, `frontmatter is not valid YAML: ${(fm as any).__error}`); continue; }
    if (!fm.name) add(where, "frontmatter name is required");
    else {
      if (fm.name.length > 64 || !NAME_RE.test(fm.name)) add(where, "name must be ≤64 chars, lowercase letters, digits and single hyphens");
      if (fm.name !== sk.name) add(where, `name "${fm.name}" must match its folder "${sk.name}"`);
    }
    if (typeof fm.description !== "string" || !fm.description.trim()) add(where, "description is required");
    else if (fm.description.length > 1024) add(where, "description must be ≤1024 chars");
    else if (!/\buse (when|before|for)\b/i.test(fm.description)) add(where, "description should say when to use the skill (\"Use when …\")");
    if (fm.compatibility !== undefined && (typeof fm.compatibility !== "string" || fm.compatibility.length > 500)) add(where, "compatibility must be a string ≤500 chars");
    for (const k of Object.keys(fm)) if (!FM_KEYS.has(k)) add(where, `unknown frontmatter key "${k}" (put extra data under metadata)`);
    if (fm.metadata && (typeof fm.metadata !== "object" || Object.values(fm.metadata).some((v) => typeof v !== "string"))) add(where, "metadata must map strings to strings (quote numbers)");
    if (meta(sk, "rogue.plugin") !== s.name) add(where, `metadata rogue.plugin must be "${s.name}"`);
    const risk = meta(sk, "rogue.risk");
    if (!risk || !RISKS.includes(risk as any)) add(where, `metadata rogue.risk must be one of ${RISKS.join(", ")}`);
    else maxRisk = Math.max(maxRisk, riskRank(risk));
    const known = new Set(s.tools.map((t) => t.id));
    for (const t of skillTools(sk)) if (!known.has(t)) add(where, `metadata rogue.tools lists "${t}", which the plugin does not declare`);
    const at = fm["allowed-tools"];
    if (at && risk !== "passive" && /\bBash\b|\bshell\b|\bexec\b/i.test(String(at))) add(where, "allowed-tools must not pre-approve shell access for active or intrusive skills");

    const lines = sk.body.split("\n");
    if (lines.length > 500) add(where, "SKILL.md body should stay under 500 lines; move detail to references/");
    const h = lines.findIndex((l) => l.trim() === "## Authorised use");
    if (h < 0 || h > 12) add(where, "a \"## Authorised use\" section must appear near the top");
    else if (!sk.body.includes(AUTHORISED_USE)) add(where, "the Authorised use section must contain the standard paragraph (see tools/lint.ts AUTHORISED_USE)");

    // Relative links must resolve inside the skill folder.
    for (const m of sk.body.matchAll(/\]\(([^)#\s]+)\)/g)) {
      const target = m[1]!;
      if (/^[a-z]+:/i.test(target)) continue;
      if (target.startsWith("/") || target.includes("..")) add(where, `link ${target} must be relative and stay inside the skill`);
      else if (!walk(sk.dir).includes(target)) add(where, `link ${target} does not exist`);
    }
  }
  if (p.skills.length && maxRisk > riskRank(s.risk)) add(rel, `plugin risk "${s.risk}" is lower than its riskiest skill (${RISKS[maxRisk]})`);

  // Content checks over every file.
  for (const f of walk(sdir)) {
    const text = readFileSync(join(sdir, f), "utf8"), where = relative(root, join(sdir, f));
    for (const [re, what] of SECRET_PATTERNS) if (re.test(text)) add(where, `looks like a ${what}`);
    for (const [re, what] of PAYLOAD_PATTERNS) if (re.test(text)) add(where, `contains a ${what}; skills must not ship payloads`);
    for (const ip of text.match(IP_RE) ?? []) if (!isDocIp(ip)) add(where, `public IP ${ip}: use documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24)`);
    for (const d of text.match(DOMAIN_RE) ?? []) if (!ALLOWED_DOMAINS.test(d)) add(where, `domain ${d}: use example.com / example.net in examples`);
  }
  return out;
}

/** Plugins whose files changed since `base` but whose version did not. */
export async function missingBumps(base: string, root = ROOT): Promise<Problem[]> {
  const run = async (args: string[]) => {
    const p = Bun.spawn(["git", ...args], { cwd: root, stdout: "pipe", stderr: "pipe" });
    return { out: await new Response(p.stdout).text(), code: await p.exited };
  };
  const diff = await run(["diff", "--name-only", `${base}...HEAD`, "--", "plugins/"]);
  if (diff.code !== 0) return [{ where: base, message: "could not diff against base ref" }];
  // Only skill content counts: generated manifests (homepage URLs etc.) change without a release.
  const changed = new Set(diff.out.split("\n").filter((l) => l.split("/")[2] === "skills").map((l) => l.split("/")[1]).filter(Boolean));
  const out: Problem[] = [];
  for (const p of loadPlugins(root)) {
    if (!changed.has(p.spec.name)) continue;
    const old = await run(["show", `${base}:plugins/${p.spec.name}/rogue.plugin.yaml`]);
    if (old.code !== 0) continue; // new plugin
    const prev = (Bun.YAML.parse(old.out) as any).version;
    if (prev === p.spec.version) out.push({ where: `plugins/${p.spec.name}`, message: `files changed but version is still ${prev}; bump it in rogue.plugin.yaml` });
  }
  return out;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const plugins = loadPlugins();
  const problems = plugins.flatMap((p) => lintPlugin(p));
  const names = plugins.flatMap((p) => p.skills.map((s) => s.name));
  for (const n of names.filter((n, i) => names.indexOf(n) !== i)) problems.push({ where: n, message: "skill names must be unique across plugins (npx skills dedupes by name)" });
  const b = args.indexOf("--base");
  if (b >= 0) problems.push(...(await missingBumps(args[b + 1]!)));
  for (const p of problems) console.error(`✗ ${p.where}: ${p.message}`);
  const count = plugins.reduce((n, p) => n + p.skills.length, 0);
  if (problems.length) { console.error(`\n${problems.length} problem(s) in ${plugins.length} plugins / ${count} skills.`); process.exit(1); }
  console.log(`✓ ${plugins.length} plugins, ${count} skills pass lint.`);
}
