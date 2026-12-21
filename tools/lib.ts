// Shared loading for build, lint, sign and site. The only hand-written inputs are
// rogue.registry.yaml, plugins/*/rogue.plugin.yaml and the skill folders themselves.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { createHash } from "node:crypto";

export const ROOT = join(import.meta.dir, "..");
export type Risk = "passive" | "active" | "intrusive";
export const RISKS: Risk[] = ["passive", "active", "intrusive"];
export const riskRank = (r: string) => RISKS.indexOf(r as Risk);
/** tool: mapped to a tool on the host, installed automatically when it is detected.
 *  standalone: workflows, methodology, reporting; installed on request (or for everyone with autoInstall). */
export type Kind = "tool" | "standalone";
export const KINDS: Kind[] = ["tool", "standalone"];

export interface RegistryConfig {
  marketplace: string; displayName: string; description: string;
  owner: { name: string; email?: string; url?: string };
  repo: string; siteUrl: string; rawBase: string;
  cloudflare?: { worker?: string };
}
export interface ToolReq { id: string; bin: string; versions?: string }
export interface PluginSpec {
  name: string; displayName: string; version: string; description: string; category: string;
  kind: Kind; autoInstall?: boolean;
  keywords?: string[]; tools: ToolReq[]; risk: Risk; rogue: string; license: string;
  /** MCP server presets in Rogue this plugin pairs with (e.g. burp). Configuring one installs the plugin. */
  mcp?: string[];
}
export interface Frontmatter {
  name?: string; description?: string; license?: string; compatibility?: string;
  metadata?: Record<string, unknown>; "allowed-tools"?: string; [k: string]: unknown;
}
export interface Skill { name: string; dir: string; frontmatter: Frontmatter; body: string; raw: string }
export interface Plugin { spec: PluginSpec; dir: string; skills: Skill[] }
export interface FileEntry { path: string; sha256: string; size: number }

export function loadConfig(root = ROOT): RegistryConfig {
  return Bun.YAML.parse(readFileSync(join(root, "rogue.registry.yaml"), "utf8")) as RegistryConfig;
}

export function parseSkill(dir: string): Skill {
  const raw = readFileSync(join(dir, "SKILL.md"), "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { name: dir.split("/").pop()!, dir, frontmatter: {}, body: raw, raw };
  let fm: Frontmatter = {};
  try { fm = (Bun.YAML.parse(m[1]!) ?? {}) as Frontmatter; } catch (e) { fm = { __error: (e as Error).message } as any; }
  return { name: dir.split("/").pop()!, dir, frontmatter: fm, body: m[2]!, raw };
}

export function loadPlugins(root = ROOT): Plugin[] {
  const pdir = join(root, "plugins");
  return readdirSync(pdir).filter((n) => existsSync(join(pdir, n, "rogue.plugin.yaml"))).sort().map((n) => {
    const dir = join(pdir, n);
    const spec = Bun.YAML.parse(readFileSync(join(dir, "rogue.plugin.yaml"), "utf8")) as PluginSpec;
    spec.tools ??= [];
    const sdir = join(dir, "skills");
    const skills = existsSync(sdir) ? readdirSync(sdir).filter((s) => statSync(join(sdir, s)).isDirectory()).sort().map((s) => parseSkill(join(sdir, s))) : [];
    return { spec, dir, skills };
  });
}

/** Every file under a directory, relative paths, sorted. Symlinks are reported so lint can reject them. */
export function walk(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n);
    const st = statSync(p, { throwIfNoEntry: false } as any);
    if (!st) continue;
    if (st.isDirectory()) out.push(...walk(p, base));
    else out.push(relative(base, p));
  }
  return out;
}

export const sha256 = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");

/** Files Rogue installs for a plugin: the skills folder only. Generated manifests are not needed by Rogue. */
export function pluginFiles(p: Plugin): FileEntry[] {
  const sdir = join(p.dir, "skills");
  return walk(sdir).map((f) => {
    const buf = readFileSync(join(sdir, f));
    return { path: `skills/${f}`, sha256: sha256(buf), size: buf.length };
  });
}

export const meta = (s: Skill, k: string) => {
  const v = s.frontmatter.metadata?.[k];
  return typeof v === "string" ? v : undefined;
};
export const skillTools = (s: Skill) => (meta(s, "rogue.tools") ?? "").split(/[\s,]+/).filter(Boolean);
export const tagFor = (p: PluginSpec) => `${p.name}@${p.version}`;
