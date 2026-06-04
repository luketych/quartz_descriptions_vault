---
id: cf08e69f-a66d-4156-b801-8d4e300aaffc
type: report
status: complete
tags:
  - zimaboard
  - drawio
  - svg
  - obsidian-publish
  - shortio
  - safari
created_at: 2026-05-31T13:20:00-07:00
updated_at: 2026-05-31T13:20:00-07:00
---

# Report: Clickable links in published Draw.io SVG maps

## Goal

Make links in published `.drawio.svg` diagrams usable from Obsidian Publish while preserving the original visual rendering of the diagrams.

The immediate target was:

```text
zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg
```

Specifically, the node titled:

```text
The /gmux Path Problem
```

needed to point to the relevant Obsidian Publish note through a short URL.

## Final result

The final working setup is:

1. The page renders the SVG as a normal image, not as an iframe/object.
2. The page places an invisible HTML anchor overlay above the `/gmux Path Problem` node.
3. The overlay links to a Short.io URL:

```text
https://ktrx.short.gy/gmux-path
```

4. The problematic node text inside the SVG was changed from draw.io-exported HTML/`foreignObject` text to native SVG `<text>` so Safari renders it correctly.
5. The page uses a cache-busted SVG URL:

```text
?v=20260531-1311
```

## Final files involved

### `zimaboard--nfc_cards_migration/indexes/human--/human--scratchpad_map_index.md`

Final role:

- Renders the diagram as an `<img>`.
- Adds a transparent HTML `<a>` overlay over the clickable node.
- Provides a fallback text link below the diagram.

Final pattern:

```html
<div class="pi-clickable-drawio-map" style="position:relative;width:100%;aspect-ratio:2426/2691;line-height:0;background:transparent;">
  <img src="https://publish-01.obsidian.md/access/7aea5088d0b83006be83597bf4c243e1/zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg?v=20260531-1311" alt="Zimaboard scratchpad Draw.io SVG map" style="display:block;width:100%;height:100%;object-fit:contain;border:0;background:transparent;" />
  <a href="https://ktrx.short.gy/gmux-path" target="_blank" rel="noopener noreferrer" aria-label="Open The /gmux Path Problem" title="Open The /gmux Path Problem" style="position:absolute;left:53.09%;top:0.30%;width:25.52%;height:9.59%;display:block;background:transparent;"></a>
</div>

[Open The /gmux Path Problem](https://ktrx.short.gy/gmux-path)
```

Why this works:

- `<img>` preserves the visual rendering better than `<iframe>`/`<object>`.
- A page-level HTML overlay is clickable even though links inside SVG images are not.
- The overlay coordinates are percentages based on the SVG viewBox / node box, so they scale with the image.

### `zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg`

Final role:

- Contains the Short.io URL in the visible text / embedded metadata / internal SVG link target.
- Keeps an internal invisible SVG overlay link, but the main published page does not rely on that alone.
- Replaces the Safari-problematic `/gmux Path Problem` rendered `foreignObject` block with native SVG `<text>`.

Important final facts:

```text
https://ktrx.short.gy/gmux-path       -> 5 occurrences
https://ktrx.short.gy/tOfFKs          -> 0 occurrences
tinyurl                              -> 0 occurrences
da.gd                                -> 0 occurrences
long UUID publish URL                -> 0 occurrences
The /gmux Path Problem...</text>      -> 0 occurrences
native SVG title text                 -> present
```

The Safari-specific final node text is native SVG text similar to:

```svg
<g pointer-events="none" fill="#000000" font-family="Helvetica, Arial, sans-serif" text-anchor="middle">
  <text x="1598" y="104" font-size="28" font-weight="700" text-decoration="underline">The /gmux Path Problem</text>
  <text x="1598" y="147" font-size="24">ktr.gg/gmux vs gmux.ktr.gg</text>
  <text x="1598" y="190" font-size="24">https://ktrx.short.gy/gmux-path</text>
</g>
```

### `zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js`

Final role:

- Searches for `.drawio.svg` files.
- Detects links from draw.io metadata, labels, `link=`, `href=`, `url=`, `markdownRefs=`, and visible URLs.
- Injects invisible SVG hyperlink overlays instead of wrapping the visual draw.io groups.

Important correction:

- The original comments described wrapping SVG groups with `<a>` tags.
- The script comments/help text were updated to describe the safer overlay approach.

Validation command:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

Final check output showed no pending link-injection changes.

### `publish.js`

Role during the process:

- Custom Obsidian Publish JavaScript had logic added/used for SVG image handling.
- It can detect `.drawio.svg` images, fetch their SVG content, inspect internal anchors, and create clickable overlays.

Why this was not the only final solution:

- It is useful generally, but the target page now includes an explicit overlay directly in the Markdown for reliability.
- The explicit overlay avoids depending on runtime script behavior for this specific node.

### `zimaboard--nfc_cards_migration/maps/archive/issues--zimaboard_tailscale_00.drawio.svg`

Role during the process:

- Earlier script runs injected clickable overlays/links into this archive issue map as well.
- This was part of the broader `.drawio.svg` linkification pass.

### Temporary/local QA artifacts

Temporary browser test files and screenshots were used during debugging, including iframe/object/overlay test harnesses and screenshots under `/tmp` / CleanShot paths. They were for verification only and are not the final delivery mechanism.

## Short URL work

### Original long URL

The original target was:

```text
https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/7f3a9c21-4e6d-4b82-91f7-c8d4e5a72b16
```

### TinyURL attempt

A TinyURL was created first:

```text
https://tinyurl.com/2aq44hbb
```

Problem:

- It led through an undesirable TinyURL landing/preview/interstitial page.
- User rejected this behavior.

Outcome:

- Removed from the SVG.

### Other shortener attempts

Other free shortener options were briefly tested/considered, including services like `da.gd`, `cleanuri`, and `ulvis`.

Problem:

- They were not the preferred production option.
- User pointed out a Short.io API key existed in `.env`.

Outcome:

- Switched to Short.io.

### Short.io API / CLI

Used the Short.io API key from `.env`.

First Short.io link created:

```text
https://ktrx.short.gy/tOfFKs
```

Then the official CLI package was used:

```text
https://www.npmjs.com/package/@short.io/cli
```

A cleaner custom path was created:

```text
https://ktrx.short.gy/gmux-path
```

Verified behavior:

- `https://ktrx.short.gy/gmux-path` redirects directly with HTTP `302` to the Obsidian Publish target.
- No TinyURL-style landing page.

Example CLI pattern:

```bash
SHORT_IO_API_KEY="$SHORTIO_API_KEY" npx -y @short.io/cli link create \
  --domain ktrx.short.gy \
  --url "$LONG_URL" \
  --path gmux-path \
  --title "Zimaboard /gmux Path Problem" \
  --json
```

## Attempted rendering/clickability solutions

## 1. Internal SVG `<a>` wrapping around the draw.io group

Attempt:

```svg
<a href="...">
  <g data-cell-id="...">...</g>
</a>
```

Why it seemed attractive:

- This is the normal SVG hyperlink pattern.
- Similar to examples such as W3Schools SVG hyperlinks.

What broke:

- Wrapping the draw.io visual group changed how the embedded `foreignObject` HTML rendered.
- The `/gmux Path Problem` title became huge/displaced/drifted away from its node.

Outcome:

- Rejected.
- The script was changed to stop wrapping visual groups.

## 2. Internal invisible SVG rectangle overlay

Attempt:

```svg
<a class="pi-drawio-link" href="..." target="_blank">
  <rect x="..." y="..." width="..." height="..." opacity="0" pointer-events="all" />
</a>
```

Why it was better:

- It left the original visual draw.io group untouched.
- It avoided the direct visual distortion caused by wrapping the group.

What worked:

- The raw SVG had a real clickable SVG link.
- The node visuals were much safer than the wrapper approach.

What did not fully work:

- If the SVG is embedded as a normal image (`<img>` / Obsidian `![[...svg]]`), internal SVG links are not clickable.
- To make internal SVG links clickable, the SVG has to be loaded as a document, e.g. via iframe/object, which introduced rendering differences.

Outcome:

- Kept as a useful internal SVG link mechanism.
- Not relied on as the sole final page clickability mechanism.

## 3. `<object type="image/svg+xml">` embed

Attempt:

```html
<object type="image/svg+xml" data="...scratchpad_map.drawio.svg"></object>
```

What worked:

- Can expose SVG-internal links as clickable.

What broke:

- The SVG rendered differently from the original image.
- Layout/color/foreignObject behavior was not reliable enough.

Outcome:

- Rejected.

## 4. `<iframe>` embed + SVG-internal invisible overlay

Attempt:

```html
<iframe src="...scratchpad_map.drawio.svg?v=..."></iframe>
```

With the SVG containing an internal invisible clickable rectangle.

What worked:

- Internal SVG links were clickable.
- In Chrome, this could appear visually acceptable.
- Cache-busting helped avoid stale broken versions.

What broke:

- The iframe made the SVG load as a standalone SVG document.
- Browser handling of draw.io `foreignObject` text differed.
- The `/gmux Path Problem` title drifted again in Safari.

Outcome:

- Rejected as final approach.

## 5. Image embed + page-level transparent HTML overlay

Attempt/final approach:

```html
<div style="position:relative">
  <img src="...scratchpad_map.drawio.svg?v=..." />
  <a href="https://ktrx.short.gy/gmux-path" style="position:absolute;left:53.09%;top:0.30%;width:25.52%;height:9.59%"></a>
</div>
```

What worked:

- Preserved normal image-style SVG embedding.
- The overlay is clickable because it is HTML outside the SVG.
- Does not require SVG-internal anchors to be active.

Remaining problem discovered:

- Safari still rendered the SVG image's draw.io `foreignObject` text differently.
- The issue was not just iframe/object; it was Safari's handling of that node's exported HTML text inside the SVG.

Outcome:

- Kept as the final clickability strategy.
- Required one more Safari-specific visual fix in the SVG.

## 6. Replace the problematic node's `foreignObject` text with native SVG `<text>`

Attempt/final visual fix:

- Removed the rendered `foreignObject` block for only the `/gmux Path Problem` node.
- Replaced it with native SVG `<text>` elements.

Why this worked:

- Native SVG text renders consistently across Chrome and Safari.
- It avoids Safari's problematic HTML/`foreignObject` layout behavior.
- The node still displays the intended title, subtitle, and short URL.

Outcome:

- Final visual fix.
- Verified in Safari after publishing.

## Browser-specific findings

### Chrome

Chrome was more forgiving:

- The iframe/object approaches were easier to make look acceptable.
- The image + overlay approach looked correct.

### Safari

Safari exposed the real compatibility issue:

- Safari rendered the draw.io-exported `foreignObject`/HTML title incorrectly.
- The title drifted away even when the page was no longer using iframe.
- The final fix was to avoid `foreignObject` for that node and use native SVG text.

## Cache-busting

Several stale-cache issues occurred during testing.

Cache-busters used over time included values like:

```text
?v=20260531-1245
?v=20260531-1255
?v=20260531-1304
?v=20260531-1311
```

Final value:

```text
?v=20260531-1311
```

Purpose:

- Force Obsidian Publish / browser / CDN to request the latest SVG after changes.

## What ultimately works

The reliable recipe is:

1. Use normal image embedding for visual fidelity:

```html
<img src="...scratchpad_map.drawio.svg?v=20260531-1311" />
```

2. Put clickable areas in page-level HTML overlays, not inside the SVG image:

```html
<a href="https://ktrx.short.gy/gmux-path" style="position:absolute;left:53.09%;top:0.30%;width:25.52%;height:9.59%"></a>
```

3. For any draw.io node whose text Safari renders badly, replace that node's rendered `foreignObject` text with native SVG `<text>`.

4. Use Short.io links for readable, direct redirects:

```text
https://ktrx.short.gy/gmux-path
```

5. Bump the SVG URL cache-buster whenever the SVG changes.

## What not to do next time

Avoid these as the default approach:

- Do not wrap draw.io visual `<g>` groups in `<a>` tags.
- Do not rely on iframe/object embedding if visual parity with the original SVG matters.
- Do not rely on SVG-internal links alone when the SVG is displayed as an image.
- Do not use TinyURL if direct navigation without an interstitial page is required.
- Do not assume Safari will render draw.io `foreignObject` text the same way Chrome does.

## URL UUID automation added after initial report

The linkification script now also detects references of this form:

```text
url:0d15eb21-4a3e-4127-9487-f969afa049df
```

It expands the UUID to the project referenced-note URL:

```text
https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/0d15eb21-4a3e-4127-9487-f969afa049df
```

Then, when a Short.io API key is available in `.env`, it creates/uses a Short.io link and replaces the marker with the short URL.

The first verified generated mapping is cached in:

```text
zimaboard--nfc_cards_migration/scripts/shortio_url_cache.json
```

Example mapping:

```text
url:0d15eb21-4a3e-4127-9487-f969afa049df
-> https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/0d15eb21-4a3e-4127-9487-f969afa049df
-> https://ktrx.short.gy/ref-0d15eb21
```

Validation command:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

## Recommended future workflow

For future `.drawio.svg` maps:

1. Export the SVG from draw.io as usual.
2. Run the linkification script if internal SVG links/metadata overlays are desired:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

3. For Obsidian Publish pages, prefer page-level overlays for important clickable nodes.
4. Test in both Chrome and Safari.
5. If Safari text drifts, replace only that node's rendered `foreignObject` text with native SVG text.
6. Publish both the SVG and the index page.
7. Verify raw published files and final page after cache-busting.

## Final verification performed

Verified after final publish:

- Published raw SVG contains native SVG title text for `/gmux Path Problem`.
- Published raw SVG no longer contains the old fallback/drifting text:

```text
The /gmux Path Problem...</text>
```

- Published index page contains:

```text
pi-clickable-drawio-map
?v=20260531-1311
https://ktrx.short.gy/gmux-path
```

- Safari screenshot showed the title in the correct node position.
- Short.io link redirects directly to the target Obsidian Publish note.
