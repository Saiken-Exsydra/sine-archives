---
name: publish-main
description: >-
  Validation, local commit on main, mandatory chat confirmation gate ("Can I push?"), push to
  origin/main, and Cloudflare Pages deployment check. Use whenever the author asks to commit,
  publish, or push website changes.
---

# Publishing to `origin/main`

Cloudflare Pages builds and publishes every push to `origin/main`.

## Procedure

1. **Validate before committing:**
   - Run `npm.cmd run verify` (`assets:check`, `content:check`, TypeScript checks for `src/`, `tests/`, and `studies/`, `vite build`, `content:test`, `assets:test`, `archive:test`, `upscale:test`).
   - Run `npm.cmd test` (headless Chromium Playwright regression suite against `dist/`).
2. **Create the local commit on `main`:**
   - Review `git status` and `git diff` to ensure no private Archive files, local maps (`.asset-sources.local.json`, `.character-sources.local.json`), `.codex-attachments/`, logs, or `test-results/` artifacts are included.
   - Stage explicit paths and commit locally on `main`.
3. **Mandatory push confirmation gate:**
   - Identify the exact commit hash and subject in the chat.
   - Ask explicitly: **“Can I push?”**
   - Wait for a separate, explicit **yes** after asking — even if the user's original message said "commit and push everything". If the commit is amended or changed, ask again.
4. **Push & verify:**
   - After explicit confirmation, run `git push origin main`.
   - Verify the remote `origin/main` commit matches HEAD and confirm the Cloudflare Pages production build status when available.
