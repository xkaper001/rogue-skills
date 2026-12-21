#!/usr/bin/env bun
// Ed25519 signing for the Rogue registry index.
//   bun tools/sign.ts keygen <dir>         write signing.key (keep secret) and signing.pub
//   bun tools/sign.ts sign <index.json>    sign with $ROGUE_INDEX_SIGNING_KEY (PEM), writes <index.json>.sig
//   bun tools/sign.ts verify <index.json> <pub-file-or-base64>
// The signature file is JSON: { keyId, sig } where sig is base64 over the exact index bytes.
// Rogue pins the public key (base64 SPKI DER) and refuses an index that does not verify.
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify, createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

export const keyId = (spkiB64: string) => createHash("sha256").update(Buffer.from(spkiB64, "base64")).digest("hex").slice(0, 16);

export function signIndex(bytes: Buffer, privatePem: string) {
  const priv = createPrivateKey(privatePem);
  const pub = createPublicKey(priv).export({ type: "spki", format: "der" }).toString("base64");
  return { keyId: keyId(pub), sig: sign(null, bytes, priv).toString("base64") };
}

export function verifyIndex(bytes: Buffer, sigJson: string, trusted: string[]): boolean {
  const s = JSON.parse(sigJson) as { keyId: string; sig: string };
  const pub = trusted.find((k) => keyId(k) === s.keyId);
  if (!pub) return false;
  return verify(null, bytes, createPublicKey({ key: Buffer.from(pub, "base64"), format: "der", type: "spki" }), Buffer.from(s.sig, "base64"));
}

if (import.meta.main) {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === "keygen") {
    const dir = a ?? ".";
    mkdirSync(dir, { recursive: true });
    if (existsSync(join(dir, "signing.key"))) { console.error("signing.key already exists; refusing to overwrite"); process.exit(1); }
    const k = generateKeyPairSync("ed25519");
    writeFileSync(join(dir, "signing.key"), k.privateKey.export({ type: "pkcs8", format: "pem" }) as string, { mode: 0o600 });
    const pub = k.publicKey.export({ type: "spki", format: "der" }).toString("base64");
    writeFileSync(join(dir, "signing.pub"), pub + "\n");
    console.log(`Public key (pin this in Rogue's src/core/registry.ts TRUSTED_KEYS):\n${pub}\nkeyId ${keyId(pub)}\n\nStore signing.key as the GitHub Actions secret ROGUE_INDEX_SIGNING_KEY, then delete the local copy.`);
  } else if (cmd === "sign") {
    const pem = process.env.ROGUE_INDEX_SIGNING_KEY;
    if (!pem) { console.error("ROGUE_INDEX_SIGNING_KEY is not set"); process.exit(1); }
    const sig = signIndex(readFileSync(a!), pem);
    writeFileSync(`${a}.sig`, JSON.stringify(sig) + "\n");
    console.log(`signed ${a} with key ${sig.keyId}`);
  } else if (cmd === "verify") {
    const pub = existsSync(b!) ? readFileSync(b!, "utf8").trim() : b!;
    const ok = verifyIndex(readFileSync(a!), readFileSync(`${a}.sig`, "utf8"), [pub]);
    console.log(ok ? "signature OK" : "signature INVALID");
    process.exit(ok ? 0 : 1);
  } else {
    console.error("usage: sign.ts keygen <dir> | sign <index.json> | verify <index.json> <pub>");
    process.exit(2);
  }
}
