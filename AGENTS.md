# SiNE Archives

## Core Invariants

- **Character media intake:** For attached artwork or clips intended for upscaling or character import, follow [the upscaler guide](tools/upscale/README.md). Chat uploads saved under `.user_uploaded/` are downscaled, recompressed previews and must never be upscaled or imported—always obtain the untouched original local file path (or have the author place it in the workspace / drop it onto `Upscale.bat`). Run the local CLI with the established character slug and intended role. Return the verified private candidate and any warnings. Staging never authorizes publication or Archive edits.

- **Branch & Archive boundary:** Develop and commit on `main` in `SiNE Archives REPO`. Read canonical sources from the configured private Archive (`The Archive/` on the authoring workstation, excluded from Git, Vite, and the build) and the [Google Drive source folder](https://drive.google.com/drive/folders/1FE6HmV2ajz02Or79rc95Nyd-A8wmICrN) for text extracts. Canonical edits require separate explicit authorization.
- **Visual & motion rules:** Follow [Imperial Obsidian](docs/DESIGN_PHILOSOPHY.md) (square corners, obsidian field, pearl hierarchy) and the [four Pearl Spectrum precedents](docs/DESIGN_PHILOSOPHY.md#pearl-spectrum-in-practice) (Pearl Spectrum Phase V was cancelled). Reuse `MotionProvider` and shared tokens from [docs/MOTION_ARCHITECTURE.md](docs/MOTION_ARCHITECTURE.md). Follow [docs/APOCACHYNTHION_ILLUSTRATIONS.md](docs/APOCACHYNTHION_ILLUSTRATIONS.md) for Academy diagrams and Library figures. Treat changes to individual Systems pages as separate feature requests.
- **Imagery & logos:** Find current logo masters and House specs under `Artworks/Design Systems` in the Archive. Keep approved corporate copies in `src/art/` and use the [Asset Pipeline](docs/ASSET_PIPELINE.md) (`PublicationImage`) for publication imagery. Keep section navigation independent of image decoding.
- **Character publication:** Investigate read-only. For requested changes, edit directly in `src/content/characters/<slug>/` and verify at `http://localhost:5174/?lang=en#/characters/<slug>`. Every ordinary entry requires Overview, Biography, Abilities, Relations and the English Complete Dossier shared by both locales. Obtain explicit approval of exact editions by language and artwork before committing or recording reviewed revisions.
- **Language policy:** Author all new pages, features, and content in **English only** for now (Portuguese translation is deferred until explicitly requested). Preserve existing bilingual wording on already-published surfaces and keep `pt-br` routes working cleanly by falling back to English where no Portuguese copy exists yet.
- **Engineering standards:** Preserve public canon and existing locale-specific wording. Maintain addressable hash routes, keyboard focus, full-motion transitions with reduced-motion support, and effect cleanup. On Windows PowerShell where `npm.ps1` is restricted, use `npm.cmd`.

## Publishing

Push website commits directly to `origin/main` (Cloudflare Pages builds and publishes every push to `main`).

1. When asked to commit and push, validate the changes (`npm run verify` and `npm test`) and create the local commit on `main`.
2. Before every push, identify the exact commit in the same chat and ask, **“Can I push?”** Wait for a separate, explicit yes after asking — even if the original request included pushing. If the commit changes, ask again.
3. After confirmation, push the approved commit to `origin/main` and verify the remote commit and Cloudflare Pages production deployment.

## Non-intrusive browser testing

- Use Playwright with its bundled Chromium in **headless mode** for all automated testing, visual inspection, screenshot capture, responsive checks, and regression runs in an isolated context.
- Capture and inspect rendered screenshots directly (before/after at matching viewports when refining visuals).
- Never launch a visible browser window (default browser, Zen Browser, Edge, etc.) or control the physical desktop, mouse, keyboard, or active windows without explicit user permission. If headless automation fails, diagnose and report it without falling back to desktop interaction.
- Use `http://localhost:5174` for live local review. Run `npm run test:install` to install bundled Chromium, `npm run test:live` for connection checks and screenshots, `npm run verify` for build + typecheck + unit tests, and `npm test` for built-artifact regressions.

## Reference Guides & Workspace Skills

| Topic | Reference / Skill |
| --- | --- |
| Routes, components, fonts & Windows caveats | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Institutional Marking, symbols and Registry filters | [docs/INSTITUTIONAL_MARKING.md](docs/INSTITUTIONAL_MARKING.md) |
| Content pipelines (History, Library, Soundtracks & lifecycle) | [.agent/skills/content-authoring/SKILL.md](.agent/skills/content-authoring/SKILL.md) · [docs/CONTENT_PIPELINES.md](docs/CONTENT_PIPELINES.md) |
| Character authoring and dossier refresh | [.agent/skills/character-publication/SKILL.md](.agent/skills/character-publication/SKILL.md) · [docs/CHARACTER_PUBLICATION.md](docs/CHARACTER_PUBLICATION.md) |
| Asset approvals, sync & `PublicationImage` | [.agent/skills/asset-pipeline/SKILL.md](.agent/skills/asset-pipeline/SKILL.md) · [docs/ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md) |
| Headless Playwright visual review & replay | [.agent/skills/browser-visual-review/SKILL.md](.agent/skills/browser-visual-review/SKILL.md) · [docs/MOTION_ARCHITECTURE.md](docs/MOTION_ARCHITECTURE.md) |
| Validation, commit & push gate to `origin/main` | [.agent/skills/publish-main/SKILL.md](.agent/skills/publish-main/SKILL.md) |
| Infinite Index & Systems entrance | [docs/INFINITE_INDEX.md](docs/INFINITE_INDEX.md) · [docs/history/INFINITE_INDEX_HISTORY.md](docs/history/INFINITE_INDEX_HISTORY.md) |
