---
id: 3bdba5dd-88f9-4949-8edc-1c3fd30e2e8e
created_at: 2026-05-31T13:50:00-07:00
updated_at: 2026-05-31T13:50:00-07:00
---

# Zimaboard Draw.io SVG Link Workflow

This README explains the full flow for making links inside published Draw.io SVG maps work on Obsidian Publish.

## What this system does

The system lets you write a lightweight marker inside a Draw.io node:

```text
url:0d15eb21-4a3e-4127-9487-f969afa049df
```

Then the script automatically turns it into:

```text
https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/0d15eb21-4a3e-4127-9487-f969afa049df
```

Then, if the Short.io API key is available, it shortens it to something like:

```text
https://ktrx.short.gy/ref-0d15eb21
```

The script also injects invisible clickable SVG overlays so the linked node can become clickable.

## Key files

```text
zimaboard--nfc_cards_migration/
├── README.md
├── indexes/
│   └── human--/
│       └── human--scratchpad_map_index.md
├── maps/
│   └── human/
│       └── scratchpad_map.drawio.svg
├── markdown/
│   ├── referenced/
│   │   ├── 0d15eb21-4a3e-4127-9487-f969afa049df.md
│   │   ├── 6928dba3-bbf1-4bf0-8ab9-a0a8dfc316e5.md
│   │   └── 7f3a9c21-4e6d-4b82-91f7-c8d4e5a72b16.md
│   └── reports/
│       └── report--drawio_svg_clickable_links.md
└── scripts/
    ├── linkify_drawio_svg.js
    └── shortio_url_cache.json

publish.js
.env
```

### `scripts/linkify_drawio_svg.js`

Main automation script.

It:

- scans `.drawio.svg` files
- detects links in draw.io metadata and visible labels
- detects `url:<uuid>` markers
- expands UUID markers into Obsidian Publish URLs
- creates/uses Short.io links when `SHORTIO_API_KEY` is available
- replaces markers with the short URL
- injects invisible clickable SVG overlays

### `scripts/shortio_url_cache.json`

Local cache of generated Short.io links.

Example:

```json
{
  "links": {
    "https://publish.obsidian.md/ktr/.../0d15eb21-4a3e-4127-9487-f969afa049df": {
      "shortURL": "https://ktrx.short.gy/ref-0d15eb21"
    }
  }
}
```

This avoids recreating Short.io links every time the script runs.

This file does **not** contain the API key.

### `.env`

Must contain the Short.io API key:

```bash
SHORTIO_API_KEY=...
```

The script reads this automatically.

### `publish.js`

Custom Obsidian Publish JavaScript.

It helps with clickable overlays for published `.drawio.svg` images. It detects Draw.io SVG images by their `src` and can create a runtime clickable overlay based on internal SVG link metadata.

### `indexes/human--/human--scratchpad_map_index.md`

The published page for the scratchpad map.

Current reliable pattern:

- render SVG as a normal `<img>` for visual fidelity
- add page-level transparent HTML overlays for critical clickable nodes
- use cache-busted SVG URLs

## Full workflow

## 1. Create or identify the referenced note

Every UUID marker should point to a real note under:

```text
zimaboard--nfc_cards_migration/markdown/referenced/
```

Example file:

```text
zimaboard--nfc_cards_migration/markdown/referenced/0d15eb21-4a3e-4127-9487-f969afa049df.md
```

The UUID in the filename is what you use in Draw.io:

```text
url:0d15eb21-4a3e-4127-9487-f969afa049df
```

## 2. Add the UUID marker to a Draw.io node

Inside the Draw.io node label, add:

```text
url:<uuid>
```

Example:

```text
url:0d15eb21-4a3e-4127-9487-f969afa049df
```

You can also use normal URLs directly, for example:

```text
https://ktrx.short.gy/gmux-path
```

Supported sources include:

- `link=` attributes
- `href=` attributes
- `url=` attributes
- `markdownRefs=` attributes
- `data-refs=` attributes
- visible `https://...` text
- visible `url:<uuid>` text

## 3. Export/save the Draw.io SVG

Save the map as a `.drawio.svg` file, for example:

```text
zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg
```

## 4. Dry-run the script

From the vault root:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js
```

This shows what would change without writing files.

## 5. Apply the changes

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
```

What this does:

1. Finds `url:<uuid>` markers.
2. Converts them to long Obsidian Publish URLs.
3. Uses Short.io to create or reuse a short URL.
4. Replaces the marker in the SVG with the short URL.
5. Injects a transparent clickable SVG rectangle overlay.
6. Updates `scripts/shortio_url_cache.json`.

Example transformation:

```text
url:0d15eb21-4a3e-4127-9487-f969afa049df
```

becomes:

```text
https://ktrx.short.gy/ref-0d15eb21
```

## 6. Validate the result

Run:

```bash
node --check zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

Expected result:

```text
ok maps/... (no changes)
```

If the script says `would update` or exits non-zero, run:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
```

## 7. Page-level overlays are updated automatically

Important: the published page displays the SVG as an `<img>`. Links inside an `<img>` SVG are not directly clickable.

To solve that, `linkify_drawio_svg.js --write` now also updates matching Markdown index pages under `indexes/`.

For `scratchpad_map.drawio.svg`, it updates:

```text
zimaboard--nfc_cards_migration/indexes/human--/human--scratchpad_map_index.md
```

It reads the injected SVG overlays:

```svg
<a class="pi-drawio-link" ...>
  <rect ... />
</a>
```

Then it converts their SVG `viewBox` coordinates into percentage-based HTML overlays in the index page.

So the normal command is enough:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
```

If the index page changes, the script will print:

```text
updated indexes/human--/human--scratchpad_map_index.md (index overlays)
```

Current explicit overlays in `human--scratchpad_map_index.md` include:

```text
https://ktrx.short.gy/gmux-path
https://ktrx.short.gy/ref-0d15eb21
https://ktrx.short.gy/ref-6928dba3
https://ktrx.short.gy/ref-7f3a9c21
```

## 8. Bump cache-busters when the SVG changes

Obsidian Publish and browsers can cache SVGs aggressively.

If the SVG changed, update the query string in the index page:

```text
?v=YYYYMMDD-HHMM
```

Example:

```text
scratchpad_map.drawio.svg?v=20260531-1339
```

This forces browsers/CDNs to load the latest SVG.

## 9. Publish changed files from Obsidian

Open Obsidian's publish dialog:

```text
Command Palette → Publish changes...
```

Usually publish:

```text
zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg
zimaboard--nfc_cards_migration/indexes/human--/human--scratchpad_map_index.md
publish.js
```

Only publish `publish.js` when it changed.

Usually you do **not** need to publish:

```text
zimaboard--nfc_cards_migration/scripts/shortio_url_cache.json
```

The cache is mainly local automation state.

## 10. Verify published raw files

Check the published SVG directly:

```bash
curl -fsSL 'https://publish-01.obsidian.md/access/7aea5088d0b83006be83597bf4c243e1/zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg?v=20260531-1339' | grep 'ref-0d15eb21'
```

Check that old markers are gone:

```bash
curl -fsSL 'https://publish-01.obsidian.md/access/7aea5088d0b83006be83597bf4c243e1/zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg?v=20260531-1339' | grep 'url:0d15eb21'
```

Expected:

- `ref-0d15eb21` exists
- `url:0d15eb21` does not exist

## 11. Verify Short.io redirects

```bash
curl -ILs 'https://ktrx.short.gy/ref-0d15eb21'
```

Expected:

```text
HTTP/2 302
location: https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/0d15eb21-4a3e-4127-9487-f969afa049df
```

## Current Short.io naming convention

UUID links use:

```text
ref-<first-eight-uuid-chars>
```

Example:

```text
0d15eb21-4a3e-4127-9487-f969afa049df
```

becomes:

```text
https://ktrx.short.gy/ref-0d15eb21
```

The `/gmux Path Problem` hand-made link uses:

```text
https://ktrx.short.gy/gmux-path
```

## Important rendering lesson

Do **not** wrap Draw.io visual groups in `<a>` tags.

Bad pattern:

```svg
<a href="...">
  <g data-cell-id="...">...</g>
</a>
```

This can change how Draw.io `foreignObject` HTML renders and can make text drift or resize.

Preferred pattern:

```svg
<a class="pi-drawio-link" href="...">
  <rect opacity="0" pointer-events="all" ... />
</a>
```

This keeps the visual node untouched and adds a separate invisible click target.

## Safari warning

Safari may render Draw.io-exported `foreignObject` HTML text differently from Chrome.

Symptoms:

- node title drifts away
- title becomes huge
- text alignment changes

The confirmed fix for the `/gmux Path Problem` node was to replace its rendered `foreignObject` text with native SVG `<text>`.

If a future Draw.io export reintroduces the broken text, patch that node again so it uses native SVG text.

Current fixed pattern:

```svg
<g pointer-events="none" fill="#000000" font-family="Helvetica, Arial, sans-serif" text-anchor="middle">
  <text x="1598" y="104" font-size="28" font-weight="700" text-decoration="underline">The /gmux Path Problem</text>
  <text x="1598" y="147" font-size="24">ktr.gg/gmux vs gmux.ktr.gg</text>
  <text x="1598" y="190" font-size="24">https://ktrx.short.gy/gmux-path</text>
</g>
```

## Troubleshooting

### Script says `0 url-refs` but the diagram still visibly shows `url:`

This can happen if Draw.io splits rich text into a visible `url:` span plus a hidden zero-size encoded graph payload. The script now detects and collapses that artifact.

Run the latest script again:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

A successful fix may report something like:

```text
updated maps/human/scratchpad_map.drawio.svg (... hidden-url artifacts)
```

Afterward, verify:

```bash
python3 - <<'PY'
from pathlib import Path
s = Path('zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg').read_text()
print('url:', s.count('url:'))
print('hidden graph artifacts:', s.count('%3CmxGraphModel'))
print('short URL:', s.count('https://ktrx.short.gy/ref-0d15eb21'))
PY
```

Expected for the fixed test node:

```text
url: 0
hidden graph artifacts: 0
short URL: greater than 0
```

### `url:<uuid>` is still visible in the published SVG

Run:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
```

Then publish the SVG again and bump the cache-buster in the index page.

### Short.io link is not created

Check `.env` contains:

```bash
SHORTIO_API_KEY=...
```

Then run:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
```

If no API key is available, the script can still replace `url:<uuid>` with the long Obsidian Publish URL, but it will not shorten it.

### Page still shows an old SVG

Bump the cache-buster in the index page:

```text
?v=YYYYMMDD-HHMM
```

Then publish the index page and SVG again.

Also hard-refresh the browser.

### It works in Chrome but not Safari

Likely a Draw.io `foreignObject` rendering issue.

Fix by converting the problematic node's rendered text to native SVG `<text>`.

### SVG link exists but is not clickable as an image

That is expected.

SVG links inside an `<img>` are not clickable by default.

Solutions used here:

1. Inject SVG-internal overlays for metadata and direct SVG usage.
2. Use `publish.js` to add runtime overlays for Draw.io SVG images.
3. For critical nodes, add page-level HTML overlays in the index page.

## Useful commands

Dry run:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js
```

Write changes:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
```

Check mode:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

Disable Short.io:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write --no-shortio
```

Use a different Short.io domain:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write --shortio-domain ktrx.short.gy
```

Use a different UUID URL base:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write \
  --uuid-url-base https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/
```

## Current final architecture

```text
Draw.io node text
  ↓
url:<uuid>
  ↓
linkify_drawio_svg.js
  ↓
Obsidian Publish referenced-note URL
  ↓
Short.io short URL
  ↓
SVG visible text + SVG invisible overlay
  ↓
Obsidian Publish page image embed
  ↓
publish.js / page-level HTML overlay
  ↓
Clickable published diagram
```
