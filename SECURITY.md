# Security, disclosure and takedown

These skills are guidance for **authorised** security testing. They contain no exploit payloads, credentials or executable code.

## Report a problem

- A skill that could cause harm, leaks data, or encourages testing without authorisation
- A compromised release, signing key or registry index
- A request to remove content

Open a private report with GitHub's "Report a vulnerability" button on this repository (Security tab). Please don't open a public issue for these. We aim to acknowledge within two working days.

## Signing key

The registry index (`<siteUrl>/index.json`) is signed with Ed25519 in CI. The private key lives only in the `ROGUE_INDEX_SIGNING_KEY` secret of the protected `release` environment. If it is ever exposed, we rotate it: Rogue accepts a list of pinned keys, so a new key ships in a Rogue release before the old one is removed.
