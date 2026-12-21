---
name: browser-visual-review
description: >-
  Non-intrusive headless Playwright browser testing, visual screenshot inspection, motion replay,
  and test-results hygiene for SiNE Archives. Use whenever visually verifying UI changes, layout,
  animations, or running browser regressions.
---

# Headless Browser Visual Review

## Policy

- Always use Playwright with its bundled Chromium in **headless mode** in an isolated browser context.
- Never launch a visible browser window (default browser, Zen Browser, Edge, etc.) or control the physical desktop/mouse/keyboard without explicit user permission.
- Capture and inspect rendered PNG screenshots directly using `read_file`. Compare before-and-after screenshots at matching viewports (e.g. `1440x900` desktop and `390x844` phone) when refining UI or motion.

## Common Workflows

Run with `npm.cmd` on Windows PowerShell if `npm.ps1` is blocked:

1. **Install bundled Chromium (if missing):**
   `npm.cmd run test:install`
2. **Regression suite (against `dist/`, no dev server needed):**
   `npm.cmd run build` then `npm.cmd test`
3. **Live local server review (`http://localhost:5174`):**
   - `npm.cmd run test:live` — verifies connectivity and writes desktop/phone screenshots under `test-results/live-browser/`.
   - **Landing ripple replay:** navigate to `http://localhost:5174/?replay=1#/`, wait for the emblem, and trigger pointer movement in Playwright (remembered visits skip the ripple unless `?replay=1` is set; `prefers-reduced-motion: reduce` still takes precedence).
   - **Systems Nacre & Archive passage studies:** `http://localhost:5174/studies/infinite-index/?study=nacre` (moving) vs `&still=1` (matched still), and `http://localhost:5174/studies/archive-passage/`.
   - **Characters** open at `http://localhost:5174/?lang=en#/characters/<slug>`.
4. **Cleanup:**
   - Run `npm.cmd run clean:test-results` after visual review sessions so `test-results/` does not accumulate gigabytes of stale captures.
