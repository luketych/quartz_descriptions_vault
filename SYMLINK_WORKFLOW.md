# Quartz symlink workflow

This Quartz v5 site publishes project-description folders from `../obsidian_sync` via symlinks.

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

Open <http://localhost:8080>.

## Build once

```bash
cd quartz
npm run build
```

## Adding another project folder

From `descriptions_vault/quartz/content`:

```bash
ln -s ../../obsidian_sync/PROJECT_FOLDER PROJECT_FOLDER
```

Then add a link to `content/index.md`.

## Draw.io zoom controls

Quartz adds zoom controls to Draw.io SVG diagrams through a local component:

```text
quartz/quartz/components/DrawioZoom.tsx
quartz/quartz/components/scripts/drawio-zoom.inline.ts
```

Every `.drawio.svg`, inline Draw.io SVG, and `.pi-clickable-drawio-map` gets a floating viewport-level control panel with `+`, `−`, `Reset`, and arrow buttons. The arrow buttons and keyboard arrow keys pan the diagram by 25 units per click/key press. You can also use `+` / `−` to zoom, `0` or `Escape` to reset, `Shift` / `Ctrl` / `Cmd` + mouse wheel to zoom, trackpad/two-finger scroll to pan while zoomed, and drag to pan while zoomed. For `.pi-clickable-drawio-map`, the zoom uses layout scaling instead of `transform: scale(...)` so SVG text stays sharper and clickable overlays remain aligned.

## Draw.io linkification watcher

The Quartz watcher is separate from the Obsidian Publish scripts.

- Obsidian source automation lives under `../obsidian_sync/.../scripts/` and is not run by Quartz.
- Quartz automation lives under `quartz/scripts/` and patches only generated files in `quartz/public/`.

The Quartz patcher scans `.drawio.svg` files for `url:<uuid>` markers. It checks existing local Quartz routes first (the same routes served by `http://localhost:8080`), then checks `../shared/by_id/<uuid>`. If a shared folder/file exists, it symlinks it into:

```text
quartz/content/from_shared/by_id/<uuid>
```

For example:

```text
../shared/by_id/0d17eb21-4a4e-4227-9488-f965aaa049df/index.md
  -> quartz/content/from_shared/by_id/0d17eb21-4a4e-4227-9488-f965aaa049df/index.md
```

The Quartz patcher also rewrites generated public HTML/SVG URLs from Obsidian Publish or Short.io targets to local Quartz routes, such as:

```text
/zimaboard--nfc_cards_migration/markdown/referenced/<uuid>
/from_shared/by_id/<uuid>
/zimaboard--nfc_cards_migration/maps/human/scratchpad_map.drawio.svg
/from_shared/by_id/<uuid>/asset.png
```

It also injects transparent clickable overlays into generated `.drawio.svg` files and refreshes matching `.pi-clickable-drawio-map` overlays in generated HTML. If Quartz emits a plain SVG wikilink as an `<object data="...drawio.svg">`, the patcher converts it into a `.pi-clickable-drawio-map` image block using the correct public SVG path. Without the HTML overlay, links inside a Draw.io SVG rendered through `<img>` are visible text only, not clickable page links; with basename-only `<object>` embeds, the browser can also look in the wrong page-relative folder.

Commands:

```bash
cd quartz
npm run link:shared-by-id            # create needed shared/by_id symlinks
npm run patch:drawio-links           # patch current public output once
npm run watch:drawio-links:once      # patch once through the watcher entrypoint
npm run watch:drawio-links:start     # start background watcher
npm run watch:drawio-links:status    # check status
npm run watch:drawio-links:logs      # tail logs
npm run watch:drawio-links:stop      # stop background watcher
```

Run once at startup and then watch:

```bash
scripts/drawio-linkify-watch.sh start --run-on-start
```

## Safety notes

`quartz.config.yaml` has ignore rules for private/automation paths such as `.obsidian`, `.git`, `.pi`, `.entire`, `.env`, `scripts`, logs, backup files, and `.DS_Store`.

Quartz emits non-Markdown assets by default, so keep the ignore list conservative when adding new linked folders.

## Deployment note

Local builds follow symlinks. A remote CI build only works if the symlink targets also exist in the checkout. For GitHub Pages/CI, either:

1. materialize symlinks into real files before building, or
2. model each source project as a submodule/subtree, or
3. build locally and deploy the generated `public/` directory.
