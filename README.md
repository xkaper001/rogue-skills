# Rogue Skills

Maintainer-curated skills for **authorised** penetration testing, one plugin per tool. Every skill is a standard [Agent Skills](https://agentskills.io/specification) folder (`SKILL.md`), so the same commit installs in Rogue, Claude Code, Codex, and any agent `npx skills` supports.

There are two kinds of plugin:

- **Tool skills** (`kind: tool`) are mapped to a tool. Rogue installs them automatically when it detects that tool on the tools host.
- **Standalone skills** (`kind: standalone`) are workflows, methodology and reporting, not tied to a tool. Users install the ones they want; a passive standalone plugin can set `autoInstall: true` to be installed for everyone (only `core` does).

| Plugin | Kind | Risk | Tools | Skills |
|---|---|---|---|---|
| `core` | standalone, for everyone | passive | — | scope-check, evidence-review, finding-writeup |
| `reporting` | standalone | passive | — | executive-summary, remediation-plan |
| `web-methodology` | standalone | active | — | web-test-plan |
| `privilege-escalation` | standalone | active | — | linux-privesc-enum, privesc-findings-triage |
| `nmap` | tool | active | nmap ≥ 7.80 | nmap-scan-planning, nmap-xml-triage, nmap-nse-selection |
| `whatweb` | tool | active | whatweb ≥ 0.5 | whatweb-fingerprinting, whatweb-results-triage |
| `nikto` | tool | active | nikto ≥ 2.1 | nikto-scan-planning, nikto-results-triage |
| `nuclei` | tool | active | nuclei ≥ 3.0 | nuclei-template-selection, nuclei-results-triage |
| `ffuf` | tool | active | ffuf ≥ 2.0 | ffuf-fuzzing-plan, ffuf-results-triage |
| `sqlmap` | tool | intrusive (installs off) | sqlmap ≥ 1.6 | sqlmap-injection-testing, sqlmap-results-triage |
| `tshark` | tool | passive | tshark ≥ 3.6 | tshark-capture-plan, tshark-traffic-triage |
| `burp` | tool, pairs with Rogue's `burp` MCP server | active | burpsuite | burp-mcp-setup, burp-history-triage, burp-request-testing |

Several offsec plugins were written from scratch with SecOpsAgentKit as inspiration; see [NOTICE](NOTICE).

## Install

```bash
# Rogue: tool skills install automatically for every tool it detects; standalone ones with `i` in /skills.

# Any agent, through the open skills CLI
npx skills add xkaper001/rogue-skills                         # pick interactively
npx skills add xkaper001/rogue-skills --skill nmap-xml-triage -a claude-code

# Claude Code
/plugin marketplace add xkaper001/rogue-skills
/plugin install nmap@rogue

# Codex
codex plugin marketplace add xkaper001/rogue-skills
codex plugin add nmap@rogue
```

Browse everything at the skills website, https://skills.rogue.xkaper.dev (`siteUrl` in `rogue.registry.yaml`).

## Layout

```
rogue.registry.yaml                 marketplace name, repo, website URL   (hand-written)
plugins/<tool>/rogue.plugin.yaml    plugin version, tools, risk          (hand-written)
plugins/<tool>/skills/<skill>/      SKILL.md + references/               (hand-written)

.claude-plugin/marketplace.json     Claude Code + npx skills             (generated)
.agents/plugins/marketplace.json    Codex                                (generated)
plugins/<tool>/plugin.json          portable / Codex manifest            (generated)
plugins/<tool>/.claude-plugin/plugin.json   Claude Code manifest         (generated)
dist/index.json(.sig)               signed Rogue registry index          (release only)
dist/site/                          website, serves index.json too       (release only)
cloudflare.config.ts                Cloudflare Worker config (cf CLI)    (generated)
wrangler.config.ts                  cf build settings (assets directory) (generated)
```

## Adding or changing a skill

1. Create `plugins/<tool>/skills/<skill-name>/SKILL.md`. The folder name is the skill name: lowercase, digits and single hyphens.
2. Frontmatter needs `name`, `description` (say what it does **and** "Use when …"), `license`, and `metadata` with `rogue.plugin`, `rogue.risk` (`passive`, `active` or `intrusive`) and `rogue.tools`.
3. Start the body with the standard `## Authorised use` section (copy it from any skill; `tools/lint.ts` holds the canonical text).
4. Bump `version` in the plugin's `rogue.plugin.yaml` (patch for wording, minor for new skills, major for renames/removals).
5. Run `bun run build && bun run lint && bun test`, and commit the generated files.

Tool reached over MCP? Add `mcp: [<preset>]` to a tool plugin, where `<preset>` is a Rogue MCP preset id (today: `burp`). Rogue then installs the plugin when the operator adds that server in `/mcp`, as well as when the tool's binary is detected. Skills should name the MCP tools they use and say which ones send traffic.

New tool? Copy `plugins/whatweb/` (`kind: tool`), change `rogue.plugin.yaml`, and make sure the tool `id` matches Rogue's catalog id so Rogue can map it to the host inventory. New workflow or methodology? Copy `plugins/reporting/` (`kind: standalone`, `tools: []`).

## Content rules (enforced by `tools/lint.ts`)

- Markdown only: no `scripts/`, binaries, executables or symlinks in v1.
- No exploit payloads, credentials or tokens.
- Example IPs come from documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, or private ranges); example domains are `example.com` / `example.net`.
- `allowed-tools` may not pre-approve shell access for active or intrusive skills.
- A plugin's `risk` is at least as high as its riskiest skill.
- PRs must bump the version of any plugin whose files changed.

## Releases and signing

On every push to `main`, `.github/workflows/release.yml`:

1. tags each plugin version that has no tag yet (`nmap@0.2.0`),
2. builds `dist/index.json`, listing every file with its SHA-256 and the tag it is served from,
3. signs it with Ed25519 (`ROGUE_INDEX_SIGNING_KEY`, held in the protected `release` environment) and adds a GitHub artifact attestation,
4. builds the website and deploys it to Cloudflare (a Worker with static assets, no server code), with `index.json` and `index.json.sig` at the site root.

Rogue verifies the signature against a pinned public key, then checks each downloaded file's hash.

### One-time setup

```bash
bun tools/sign.ts keygen ./keys     # prints the public key to pin in Rogue
# store keys/signing.key as the ROGUE_INDEX_SIGNING_KEY secret in the "release" environment, then delete it
```

`siteUrl` in `rogue.registry.yaml` is the website's address, https://skills.rogue.xkaper.dev, a custom domain on the Worker. If it ever changes, edit it there and run `bun run build`.

## Hosting on Cloudflare

The website and the signed index are served by a Cloudflare Worker with static assets only, with no server code. Its official address is the custom domain in `siteUrl` (https://skills.rogue.xkaper.dev), and its `workers.dev` address (`https://rogue-skills.<account-subdomain>.workers.dev`) stays on as well. It's deployed with Cloudflare's [`cf` CLI](https://developers.cloudflare.com/cf/), not Wrangler. `cloudflare.config.ts` (and `wrangler.config.ts`, which only tells `cf build` where the assets are) are generated from `rogue.registry.yaml`.

`siteUrl` can be either kind of address, and the build checks it:

- **Custom domain** (`https://skills.example.com`): it must be a bare `https` origin, with no path, port or trailing slash, and `cloudflare.worker` must name the Worker. The host goes into the Worker's `domains`, so each deploy attaches the domain (and keeps it attached) and creates its DNS record. The domain's zone must be on the same Cloudflare account.
- **workers.dev** (`https://rogue-skills.<account-subdomain>.workers.dev`): the first label must be the Worker's name. No custom domain is declared.

`cf` runs on Node.js 22.19 or later, not Bun, so use `npx cf` or the `bun run dev` and `bun run deploy` scripts. Wrangler stays installed only as the bundler `cf build` uses for this project.

`dist/site/_headers` (generated by `tools/site.ts`) sets:

| Path | Headers |
|---|---|
| `/index.json`, `/index.json.sig` | `Access-Control-Allow-Origin: *`, `Cache-Control: public, max-age=300, must-revalidate`, `X-Robots-Tag: noindex` |
| `/assets/*` | `Cache-Control: public, max-age=86400` |
| everything | `nosniff`, a strict CSP, `X-Frame-Options: DENY`, referrer and permissions policies |

Pages use Cloudflare's default (`max-age=0, must-revalidate` with ETags), so a deploy is visible immediately. Unknown paths get `404.html`.

One-time setup:

1. **Address.** Set `siteUrl` in `rogue.registry.yaml` to the custom domain (a hostname in a zone on this Cloudflare account), run `bun run build`, and commit. To use only workers.dev instead, open *Workers & Pages* in the Cloudflare dashboard, pick an account subdomain if it asks, and set `siteUrl: https://rogue-skills.<that-subdomain>.workers.dev`.
2. **Account ID.** Copy the **Account ID** from *Workers & Pages* in the Cloudflare dashboard (or the account home).
3. **API token.** *Manage Account → Account API Tokens → Create Token*, choose the **Edit Cloudflare Workers** template, and scope it to this account only. For a custom domain, include its zone under *Zone Resources*, because the deploy attaches the domain.
4. **GitHub secrets.** In the repo, create an environment named `release` (add yourself as a required reviewer), then add `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `ROGUE_INDEX_SIGNING_KEY` to it.
5. **Deploy.** Push to `main`, or run the `release` workflow by hand. It creates the Worker if needed, attaches the custom domain, and puts the site and the signed index live at `siteUrl`. Only this workflow builds and signs `index.json`, so don't also deploy from Cloudflare's dashboard (Workers Builds): a dashboard build has no signing key and replaces the release with a site that has no index. In the Worker's *Settings → Build*, leave the Git connection off, or turn on *Disable builds*.
6. **Rogue.** Set `DEFAULT_INDEX_URL` in Rogue's `src/core/registry.ts` to `<siteUrl>/index.json`.

Try it locally with `bun run dev` (builds the site, then `cf dev`). A manual deploy is `bun run deploy` after `npx cf auth login`; `cf` doesn't reuse a Wrangler login. `npx cf deploy --dry-run` checks the config without credentials.

## Checks

| Command | What it checks |
|---|---|
| `bun run lint` | Agent Skills spec + offsec content policy |
| `bun run check` | generated manifests are committed and current |
| `bun test` | lint rules, index hashes, signing, website output |
| CI `validate.yml` | the above, plus `claude plugin validate`, `npx skills add --list`, a Codex marketplace load, and `cf deploy --dry-run` |


## Licence

Apache-2.0. See [SECURITY.md](SECURITY.md) for disclosure and takedown requests.
