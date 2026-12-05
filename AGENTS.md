# SiNE Archives

Make and commit website changes on `main` in this checkout (`SiNE Archives REPO`). Use the configured private Archive for canonical sources. On the authoring workstation, `The Archive/` sits beside the website source and is excluded from Git, the local web server, and the public build. The [README](README.md#repository) identifies the preserved website snapshot for historical reference.
Read and follow the [Imperial Obsidian design philosophy](DESIGN_PHILOSOPHY.md) before changing the interface. For interface work, use the [four Pearl Spectrum precedents](DESIGN_PHILOSOPHY.md#pearl-spectrum-in-practice) and their shared optical styles. Adapt the treatment to the component within the current task. Pearl Spectrum Phase V was cancelled. Treat changes to individual Systems pages as separate feature requests.
For Academy diagrams, interactive figures and Library illustrations, follow the [Apocachynthion educational illustration standards](APOCACHYNTHION_ILLUSTRATIONS.md).
For animation work, start with the [motion architecture and source map](MOTION_ARCHITECTURE.md). Reuse the global Motion provider and shared tokens. When changing the landing ripple, review both the WebGL crest and its CSS fallback against the same single-wave composition. Keep the timing score and replay instructions current when behavior changes.
Find current logo masters and House specifications under `Artworks/Design Systems` in the configured Archive. Use the existing approved corporate copies in `src/art/` and the asset pipeline for new publication symbols. See README.md for digital palette roles.
When introducing website imagery, consult the [SiNE Asset Pipeline](ASSET_PIPELINE.md) first. Use its approvals, profiles and shared image delivery API for publication imagery. Coordinate environment changes with decoded artwork and keep section navigation independent of the image lifecycle.
Use the [Google Drive source folder](https://drive.google.com/drive/folders/1FE6HmV2ajz02Or79rc95Nyd-A8wmICrN) when extracting text for new designs. Check the original passage when revising an extract.
Follow the [character publication workflow](CHARACTER_PUBLICATION.md) for new editions, retcon reconciliation, translation updates and freshness investigations. Treat investigation as read-only and prepare editions in a private copy outside this checkout. Read the Archive authoring standard and the current governing sources. Obtain explicit approval of the exact examination and Complete Dossier editions by language before promoting them or recording a reviewed revision. Follow the publishing steps below for approved material. Canonical edits require separate explicit authorization.
Every new character entry must include an English Complete Dossier, which both interface languages open. Derive Overview, Biography, Abilities and Relations from the dossier and governing sources. Review the dossier alongside the examination and hold promotion until both have an approved edition.
Preserve public canon and locale-specific wording. Use addressable routes, keyboard focus, full-motion transitions with reduced-motion support, and effect cleanup.

## Publishing

Push website commits directly to `origin/main`. Cloudflare Pages builds every push to `main` and publishes successful builds.

1. When the author says “commit and push everything” or makes an equivalent request, validate the requested changes and create the local commit on `main`.
2. Before every push, identify the exact commit in the same chat and ask, “Can I push?” Wait for a separate, explicit yes after asking. This confirmation is required even if the original request included pushing. If the commit changes, ask again.
3. After confirmation, push the approved commit to `origin/main`. Verify the remote commit and its Cloudflare Pages production deployment.

## Non-intrusive browser testing

This policy applies throughout SiNE Archives development and in every agent session.

- Use Playwright with its bundled Chromium in headless mode for all automated browser testing, visual inspection, screenshot capture, responsive testing and regression testing. Drive the page programmatically in an isolated Playwright browser context.
- Capture and directly inspect rendered screenshots for visual review. Where useful for a visual change, compare before-and-after screenshots at matching viewport sizes and page states, then refine the result.
- Obtain explicit user permission before launching a default browser, Zen Browser, Microsoft Edge or any other visible browser window. Keep website testing headless. Never control the physical desktop, mouse, keyboard or active application windows for testing, or interrupt the user's normal computer use.
- If headless automation is unavailable or fails, diagnose the cause and report any remaining limitation. Desktop interaction is unavailable as a fallback.
- Use `http://localhost:5174` for live local review, including staged character editions under `/__review/`. Run `npm run test:install` to install the bundled Chromium and `npm run test:live` against the local server for a connection check and responsive screenshots. Run `npm run build` and `npm test` for regression validation. The regression tests load the built files without starting a server.
