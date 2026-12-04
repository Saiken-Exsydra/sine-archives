# SiNE Archives production cutover

The preserved Astro snapshot is commit `4a91322ee39aa573be8ca8c6ac792fc35d717a77`. The [archive branch](https://github.com/Saiken-Exsydra/sine-archives/tree/archive/astro-main-2026-12-04) keeps the Astro source and Git history. The [source ZIP](https://github.com/Saiken-Exsydra/sine-archives/archive/4a91322ee39aa573be8ca8c6ac792fc35d717a77.zip) contains the committed source, artwork, audio, content, and lockfile. An extracted copy uses Node.js 22 and `npm ci` followed by `npm run build`.

The cutover branch brings together the Astro `main` history and the published React branch through `e6f2982790db68b5f045626fe1439473de97c65e`. The production tree builds the React application.

## Old bookmarks

The [route inventory](tools/cutover/astro-routes.json) records the legacy English and Brazilian Portuguese routes. The production build publishes temporary redirects for both forms of each path and sets the language from the original URL.

| Astro address | React destination |
| --- | --- |
| Home and the Portuguese home | Archive entrance in the requested language |
| Characters and published character records | Character exhibition and the corresponding individual |
| Codex for a published character with an English dossier | That character’s Complete Dossier |
| Systems, Observatory, Divination, and Bloom | The corresponding Infinite Index or Systems entry |
| The Redactory, the Apocachynthion organization, the Dive, and the Index Theorem | The Academy Threshold, the Dive, or the Library reader |
| The Archive cosmology entry | The Archive’s existing React placeholder |
| Other records and sections, including Places, the atlas, Search, and Soundtracks | A localized Work in Progress page with a return link |

The historical search data endpoint, development lab and retired assets use the site’s 404 response. The Astro snapshot retains their source. Cloudflare’s existing indexing policy is carried over in the response header, robots file and HTML metadata.

## Deployment

Use the existing Cloudflare Pages project and custom domain. The production branch is `main`. Confirm that its build settings use the repository root, the Node.js version pinned in `.node-version`, `npm run build` and `dist` as the output directory. The React build contains `index.html`, `_redirects`, `_headers`, `robots.txt` and `404.html`.

After the production cutover is approved, land with a regular merge commit on `main`. Give the production merge a message such as `Deploy the React edition of SiNE Archives` without the Cloudflare skip prefix. On the existing domain, verify the home, `/pt-br/characters/lenore-engelmeyer/codex/`, `/systems/redactory/index-theorem/` and `/pt-br/places/map/`. Check that an unknown URL returns 404.

If the production smoke checks fail, roll back in Cloudflare Pages to the last successful Astro production deployment. To restore the repository tree as well, revert the production merge using its first parent with `git revert -m 1 <merge-sha>` and land the revert normally.
