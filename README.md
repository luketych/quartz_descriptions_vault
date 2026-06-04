# Descriptions Vault Quartz Site

This is a Quartz v5 site for publishing the project description folders from `../obsidian_sync`.

It is intentionally separate from the Obsidian-sync vault:

```text
descriptions_vault/
├── obsidian_sync/          # Obsidian vault + source project-description symlinks
└── quartz/                 # Quartz v5 site
    └── content/            # Quartz publishing tree
        ├── index.md
        ├── zimaboard--nfc_cards_migration -> ../../obsidian_sync/zimaboard--nfc_cards_migration
        ├── tech-radar -> ../../obsidian_sync/tech-radar
        ├── interesting_indexer -> ../../obsidian_sync/interesting_indexer
        ├── github--comiit_structure_enforcer -> ../../obsidian_sync/github--comiit_structure_enforcer
        └── Et----catboost_mother_ensemble_model_poc -> ../../obsidian_sync/Et----catboost_mother_ensemble_model_poc
```

## Local preview

```bash
cd quartz
npm run dev
```

For Draw.io link rewriting during local preview, keep the Quartz watcher running too:

```bash
npm run watch:drawio-links:start
```

Then open:

```text
http://localhost:8080
```

### Restart after changing Quartz settings

If you change Quartz config, layout, components, or other settings, restart the dev server from `quartz/`:

```bash
cd quartz
pkill -f "quartz build --serve"
npm run dev
```

For a clean restart of both Quartz and the Draw.io link/overlay watcher:

```bash
cd quartz
pkill -f "quartz build --serve"
npm run watch:drawio-links:stop
npm run dev
npm run watch:drawio-links:start
```

Check watcher status/logs with:

```bash
npm run watch:drawio-links:status
npm run watch:drawio-links:logs
```

## Build once

```bash
cd quartz
npm run build
```

The generated site is written to `quartz/public/`. The `build` script also runs `npm run patch:drawio-links` afterward so generated Draw.io links use Quartz-local URLs.

## Draw.io SVG zoom controls

Quartz registers a local `DrawioZoom` component that adds zoom controls to every Draw.io SVG diagram, including:

- `.drawio.svg` images
- `.pi-clickable-drawio-map` overlay maps
- inline Draw.io SVGs

Controls:

- floating `+` / `−` buttons zoom in and out from anywhere in the diagram
- `Reset` returns to 100% and clears panning
- arrow buttons pan the diagram by 25 units per click
- keyboard shortcuts: `+` / `−` zoom, arrow keys pan by 25 units, `0` or `Escape` resets
- `Shift` / `Ctrl` / `Cmd` + mouse wheel zooms over a diagram
- trackpad/two-finger scrolling pans the active diagram while zoomed
- drag to pan after zooming in

For `.pi-clickable-drawio-map` diagrams, zooming scales the actual SVG image/overlay layout box instead of using `transform: scale(...)`. This keeps Draw.io text/vector rendering sharper and keeps clickable overlay URLs aligned while zoomed.

The implementation lives in:

```text
quartz/quartz/components/DrawioZoom.tsx
quartz/quartz/components/scripts/drawio-zoom.inline.ts
quartz/quartz/styles/custom.scss
```

## Draw.io SVG link automation

There are two separate automation layers:

1. `../obsidian_sync/.../scripts/linkify_drawio_svg.js` belongs to the Obsidian Publish workflow. Quartz does **not** run or modify that source script.
2. `quartz/scripts/linkify-drawio-quartz.mjs` belongs to this Quartz site. It patches only generated Quartz output under `quartz/public/`.

The Quartz patcher also scans `.drawio.svg` files for `url:<uuid>` markers. For each id it:

1. checks existing local Quartz routes first (the same routes served by `http://localhost:8080`),
2. if no local route exists, checks `../shared/by_id/<uuid>`, and
3. if found, symlinks it into `quartz/content/from_shared/by_id/<uuid>`.

Example:

```text
../shared/by_id/0d17eb21-4a4e-4227-9488-f965aaa049df/index.md
  -> quartz/content/from_shared/by_id/0d17eb21-4a4e-4227-9488-f965aaa049df/index.md
```

Generated links then resolve as:

```text
/from_shared/by_id/0d17eb21-4a4e-4227-9488-f965aaa049df
```

The patcher also converts generated public HTML/SVG links from Obsidian/Short.io/shared-source style URLs to local Quartz URLs, for example:

```text
https://ktrx.short.gy/gmux-path
  -> /zimaboard--nfc_cards_migration/markdown/referenced/7f3a9c21-4e6d-4b82-91f7-c8d4e5a72b16

https://publish-01.obsidian.md/access/.../zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg?v=...
  -> /zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg

../../../shared/by_id/<uuid>/nfc-logo.png
  -> /from_shared/by_id/<uuid>/nfc-logo.png
```

For clickable/zoomable diagrams, the patcher now also injects transparent `pi-drawio-link` overlays into generated `.drawio.svg` files and regenerates matching `.pi-clickable-drawio-map` HTML overlays in `quartz/public/*.html`. If Quartz emits a plain SVG wikilink as an `<object data="...drawio.svg">`, the patcher converts it to a `.pi-clickable-drawio-map` image block that points at the correct public SVG path. This matters because a Draw.io SVG displayed as an `<img>` does not expose SVG-internal links to the page, and a basename-only `<object>` can resolve relative to the wrong page directory.

It does not write to `../obsidian_sync`.

### Link shared `by_id` pages before building

```bash
cd quartz
npm run link:shared-by-id
```

`npm run dev` and `npm run build` run this automatically before Quartz builds.

### Patch current Quartz output once

```bash
cd quartz
npm run patch:drawio-links
```

Equivalent watcher one-shot:

```bash
npm run watch:drawio-links:once
```

### Start the watcher in the background

```bash
cd quartz
npm run watch:drawio-links:start
```

Or run once immediately and then keep watching:

```bash
cd quartz
scripts/drawio-linkify-watch.sh start --run-on-start
```

### Check / stop / logs

```bash
npm run watch:drawio-links:status
npm run watch:drawio-links:logs
npm run watch:drawio-links:stop
```

Watcher state files are ignored by Git:

```text
.drawio-linkify-watch.pid
.drawio-linkify-watch.log
```

## Adding another project folder

From `descriptions_vault/quartz/content`:

```bash
ln -s ../../obsidian_sync/PROJECT_FOLDER PROJECT_FOLDER
```

Then add a link to `content/index.md`.

If the new project has Draw.io SVGs and uses Short.io aliases, add any project-specific alias mapping needed by `scripts/linkify-drawio-quartz.mjs`.

## Safety / ignore rules

`quartz.config.yaml` has conservative ignore rules for private or automation paths such as:

```text
.obsidian
.git
.pi
.entire
node_modules
scripts
.env
*.log
*.bkp
```

Quartz emits non-Markdown assets by default, so keep this ignore list conservative when adding new linked folders.

## Deployment note

Local builds follow symlinks. A remote CI build only works if the symlink targets also exist in the checkout.

For GitHub Pages or CI deployment, use one of these approaches:

1. materialize symlinks into real files before building,
2. model each source project as a submodule/subtree, or
3. build locally and deploy the generated `public/` directory.

## Upstream Quartz docs

Quartz documentation: <https://quartz.jzhao.xyz/>
