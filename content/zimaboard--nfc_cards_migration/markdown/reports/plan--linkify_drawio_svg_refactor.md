---
id: 5ec9d64d-7f49-46f6-bcf2-dbf29b31d8b0
type: refactor-plan
status: proposed
tags:
  - drawio
  - svg
  - refactor
  - c4
  - uml
created_at: 2026-05-31T15:45:00-07:00
updated_at: 2026-05-31T15:45:00-07:00
---

# Plan: Split and simplify `linkify_drawio_svg.js`

## Goal

Refactor:

```text
zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js
```

from one large script into small modules with clear boundaries so it is easy to:

- test individual parts
- reason about the flow
- draw a UML component diagram
- draw a C4 context/container/component diagram
- safely add more URL marker formats later

Current script size:

```text
~1226 lines
~70 functions
```

## Current responsibilities in one file

The current script does all of these in one place:

1. CLI parsing
2. environment loading
3. filesystem walking
4. JSON cache loading/writing
5. Short.io API calls
6. UUID / `url:<uuid>` expansion
7. Draw.io rich-text artifact cleanup
8. embedded Draw.io metadata parsing
9. SVG group balancing and geometry detection
10. invisible SVG overlay injection
11. Markdown index overlay generation
12. cachebuster/frontmatter updates
13. orchestration and logging

That is too many responsibilities for one file.

## Proposed module layout

Create a small Node project under:

```text
zimaboard--nfc_cards_migration/scripts/linkify-drawio-svg/
```

Keep the existing CLI path as a thin wrapper:

```text
zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js
```

### Proposed files

```text
scripts/
├── linkify_drawio_svg.js                       # thin CLI wrapper; preserves existing command
├── shortio_url_cache.json                      # existing cache file
└── linkify-drawio-svg/
    ├── cli.js                                  # parse args, print usage
    ├── config.js                               # defaults/constants
    ├── main.js                                 # orchestration only
    ├── filesystem.js                           # walk files, read/write JSON, find .env
    ├── env.js                                  # parse .env and merge with process.env
    ├── process-svg-file.js                     # one-file pipeline
    ├── shortio/
    │   ├── client.js                           # Short.io API calls
    │   ├── cache.js                            # shortio_url_cache.json handling
    │   └── resolver.js                         # long URL -> short URL policy
    ├── refs/
    │   ├── uuid.js                             # uuid -> publish URL, slug policy
    │   ├── url-ref-resolver.js                 # url:<uuid> replacement
    │   ├── rich-text-artifacts.js              # Draw.io split-span / hidden artifact cleanup
    │   └── text-url-extractor.js               # first URL / first UUID extraction
    ├── drawio/
    │   ├── embedded-mxfile.js                  # parse content= embedded mxfile
    │   ├── rendered-data-refs.js               # parse rendered data-refs
    │   └── link-collector.js                   # merge all draw.io link sources
    ├── svg/
    │   ├── xml-utils.js                        # XML attr/entity helpers
    │   ├── tag-balance.js                      # balanced <g> span finding
    │   ├── geometry.js                         # bbox extraction from rect/ellipse/path/etc.
    │   ├── overlay-injector.js                 # rebuild internal pi-drawio-link overlays
    │   └── overlay-extractor.js                # read overlays back from SVG
    ├── index/
    │   ├── index-finder.js                     # find matching markdown index pages
    │   ├── html-overlay-builder.js             # SVG overlay -> HTML overlay
    │   └── frontmatter.js                      # updated_at/cachebuster helpers
    └── tests/
        ├── fixtures/
        │   ├── simple-url-ref.drawio.svg
        │   ├── split-url-prefix.drawio.svg
        │   ├── bare-uuid.drawio.svg
        │   └── existing-overlays.drawio.svg
        ├── refs.test.js
        ├── svg-overlays.test.js
        ├── index-overlays.test.js
        └── integration.test.js
```

## C4-friendly architecture

## C4 Level 1 — System Context

```text
User / Draw.io editor
  -> edits .drawio.svg with url:<uuid> markers
  -> runs Linkify Draw.io SVG CLI

Linkify Draw.io SVG CLI
  -> reads/writes local vault files
  -> calls Short.io API
  -> produces clickable SVG + Markdown index overlays

Obsidian Publish
  -> serves final clickable published page
```

External systems:

- Short.io API
- Obsidian Publish CDN/site
- local vault filesystem

## C4 Level 2 — Containers

```text
[CLI Wrapper]
  calls
[Orchestrator]
  coordinates
[SVG Processor]
[URL Resolver]
[Short.io Client]
[Index Overlay Updater]
[Filesystem Adapter]
```

Container responsibilities:

- **CLI Wrapper**: preserve command compatibility.
- **Orchestrator**: loop files, collect results, log/check/write.
- **SVG Processor**: transform one `.drawio.svg` string.
- **URL Resolver**: convert markers/bare UUIDs/artifacts into URLs.
- **Short.io Client**: create/reuse short links.
- **Index Overlay Updater**: rebuild HTML overlays in Markdown pages.
- **Filesystem Adapter**: IO, walking, JSON, `.env`.

## C4 Level 3 — Components

Within `SVG Processor`:

```text
URL Artifact Resolver
  -> Draw.io Link Collector
  -> SVG Overlay Injector
  -> SVG Overlay Extractor
```

Within `Index Overlay Updater`:

```text
Index Finder
  -> HTML Overlay Builder
  -> Frontmatter/Cachebuster Updater
```

Within `URL Resolver`:

```text
UUID Mapper
  -> Short.io Resolver
  -> Cache Store
```

## UML-friendly class/module diagram

Represent each module as a class-like component:

```text
Cli
Config
FileSystem
ShortioClient
ShortioCache
ShortUrlResolver
UuidReferenceResolver
DrawioLinkCollector
SvgOverlayInjector
SvgOverlayExtractor
IndexOverlayUpdater
ProcessSvgFilePipeline
```

Main dependencies:

```text
Cli -> Main
Main -> FileSystem
Main -> ProcessSvgFilePipeline
Main -> IndexOverlayUpdater
ProcessSvgFilePipeline -> UuidReferenceResolver
ProcessSvgFilePipeline -> DrawioLinkCollector
ProcessSvgFilePipeline -> SvgOverlayInjector
UuidReferenceResolver -> ShortUrlResolver
ShortUrlResolver -> ShortioClient
ShortUrlResolver -> ShortioCache
IndexOverlayUpdater -> SvgOverlayExtractor
IndexOverlayUpdater -> FileSystem
```

## Target data flow

```text
.drawio.svg file
  -> resolve url:<uuid> markers
  -> resolve Draw.io rich-text artifacts
  -> resolve bare UUID text refs
  -> collect link candidates from embedded mxfile + rendered data-refs
  -> remove old internal overlays
  -> inject fresh internal SVG overlays
  -> extract final internal SVG overlays
  -> update matching Markdown index HTML overlays
  -> write changed files
```

## Public interfaces to preserve

Existing commands must keep working:

```bash
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --write
node zimaboard--nfc_cards_migration/scripts/linkify_drawio_svg.js --check
```

Existing options should keep working:

```text
--write
--check
--base-url
--strip-md
--follow-symlinks
--resolve-url-refs / --no-resolve-url-refs
--shortio / --no-shortio
--shortio-domain
--shortio-path-prefix
--shortio-cache
--env-file
--update-index-overlays / --no-update-index-overlays
```

## Proposed refactor phases

## Phase 0 — Safety net first

Before moving code, create fixture-based tests using Node's built-in test runner.

Test command:

```bash
node --test zimaboard--nfc_cards_migration/scripts/linkify-drawio-svg/tests/*.test.js
```

Minimum golden tests:

1. `url:<uuid>` becomes Short.io URL.
2. Draw.io split `url:` + hidden graph artifact collapses correctly.
3. bare UUID text becomes Short.io URL.
4. existing overlays are removed and rebuilt.
5. index Markdown overlays are regenerated from SVG overlays.
6. `--check` fails when changes are needed.
7. `--write` is idempotent.

## Phase 1 — Extract pure utilities

Move low-risk pure functions first:

```text
xml-utils.js
filesystem.js
config.js
```

Functions to move:

- `decodeXmlEntities`
- `escapeXmlAttribute`
- `decodeAttribute`
- `attrsToMap`
- `attrValue`
- `numberValue`
- `loadJsonFile`
- `writeJsonFile`
- `walkDrawioSvgs`
- `walkMarkdownFiles`

Risk: low.

## Phase 2 — Extract Short.io and cache

Move:

```text
shortio/client.js
shortio/cache.js
shortio/resolver.js
```

Functions to move:

- `shortioFetch`
- `getShortioLinkByPath`
- `createShortioLink`
- `createShortioCache`
- `resolveShortUrl`
- `shortioPathForUuid`

Risk: medium because this hits an external API.

Mitigation:

- mock `fetch` in tests
- test cache hit path without API
- test dry-run behavior does not call API

## Phase 3 — Extract URL reference normalization

Move:

```text
refs/uuid.js
refs/url-ref-resolver.js
refs/rich-text-artifacts.js
refs/text-url-extractor.js
```

Functions to move:

- `uuidToPublishUrl`
- `resolveUrlRefs`
- `firstUrlRefInText`
- `firstHttpUrlInText`
- `firstBareUuidInText`
- `referencedMarkdownFileExists`
- `uuidFromPublishReferencedUrl`
- `hrefFromEncodedHiddenGraph`
- `resolveVisibleBareUuidTextRefs`
- `removeUrlPrefixBeforeShortUrls`
- `resolveHiddenUrlArtifacts`

Risk: high because Draw.io rich-text artifacts are fragile.

Mitigation:

- fixture tests for every weird artifact already encountered
- no behavior changes during extraction

## Phase 4 — Extract Draw.io link collection

Move:

```text
drawio/embedded-mxfile.js
drawio/rendered-data-refs.js
drawio/link-collector.js
```

Functions to move:

- `getSvgStartTag`
- `getContentAttribute`
- `addLink`
- `firstUrlInText`
- `collectLinksFromEmbeddedMxfile`
- `collectRenderedDataRefs`
- `mergeMaps`
- `normalizeHref`

Risk: medium.

## Phase 5 — Extract SVG geometry and overlay injection

Move:

```text
svg/tag-balance.js
svg/geometry.js
svg/overlay-injector.js
svg/overlay-extractor.js
```

Functions to move:

- tag parsing/balancing helpers
- `findGroupSpansById`
- `visualBoxForGroup`
- geometry helpers
- `linkOverlay`
- `ensureSvgXlinkNamespace`
- `stripExistingOverlaysForLinkedIds`
- `injectLinks`
- `extractSvgLinkOverlays`

Risk: medium-high because this controls click targets.

Mitigation:

- compare generated `<a class="pi-drawio-link">` output before/after
- test idempotency

## Phase 6 — Extract Markdown index overlay generation

Move:

```text
index/index-finder.js
index/html-overlay-builder.js
index/frontmatter.js
```

Functions to move:

- `parseViewBox`
- `formatNumber`
- `cachebusterTimestamp`
- `localFrontmatterTimestamp`
- `linkLabelForHref`
- `findMarkdownIndexFilesForSvg`
- `updateUpdatedAtFrontmatter`
- `buildIndexOverlayBlock`
- `updateIndexOverlaysForSvg`

Risk: medium.

## Phase 7 — Create explicit pipeline object

Create:

```text
process-svg-file.js
```

It should expose one high-level function:

```js
async function processSvgFile({ file, options, shortioCache }) {
  return {
    file,
    text,
    changed,
    stats,
    indexUpdates
  };
}
```

This makes sequence diagrams easy.

## Phase 8 — Simplify `main.js`

Final `main.js` should only:

1. parse args
2. load env/cache
3. discover files
4. call `processSvgFile`
5. write changed files/cache
6. print summary
7. set exit code

Target size:

```text
main.js: 80-140 lines
linkify_drawio_svg.js wrapper: 5-15 lines
```

## Key simplification opportunities

### 1. Replace broad regex names with named artifact transforms

Instead of burying regexes inside one huge script, isolate them:

```text
resolveSplitUrlPrefixArtifact()
resolveHiddenGraphArtifact()
resolveBareUuidArtifact()
removeUrlPrefixBeforeShortUrl()
```

Each should have a fixture.

### 2. Make transformation stats typed/consistent

Create a shared stats shape:

```js
{
  changed: boolean,
  counts: {
    urlRefs: number,
    hiddenArtifacts: number,
    bareUuidRefs: number,
    urlPrefixArtifacts: number,
    injectedLinks: number,
    indexOverlays: number,
    shortioCreated: number,
    shortioPending: number
  }
}
```

### 3. Separate pure transforms from side effects

Pure:

- string in -> string out
- SVG text -> overlay model
- overlay model -> HTML block

Side effects:

- file read/write
- Short.io fetch
- cache write

### 4. Make index overlay generation data-driven

Use an intermediate model:

```js
{
  href,
  label,
  rectPercent: { left, top, width, height }
}
```

Then HTML generation becomes simple and testable.

## Acceptance criteria

Refactor is done when:

1. Existing CLI commands still work.
2. `--write` is idempotent.
3. `--check` passes after `--write`.
4. Short.io cache behavior is unchanged.
5. Published SVG still contains no `url:` artifacts.
6. Markdown index overlays are regenerated automatically.
7. Unit tests cover the artifact cases we already hit.
8. The top-level system can be drawn as C4 Context, Container, and Component diagrams with no ambiguity.

## Suggested C4 diagrams to draw

### C4 Context

Actors/systems:

- User
- Draw.io editor
- Linkify Draw.io SVG CLI
- Short.io API
- Obsidian Publish
- Vault filesystem

### C4 Container

Containers:

- CLI Wrapper
- Orchestrator
- SVG Processor
- URL Resolver
- Short.io Client
- Index Overlay Updater
- File System Adapter

### C4 Component

Inside SVG Processor:

- URL artifact resolver
- Draw.io link collector
- SVG group locator
- geometry calculator
- overlay injector
- overlay extractor

Inside Index Overlay Updater:

- index finder
- frontmatter updater
- overlay HTML builder

## Suggested UML diagrams to draw

### Component diagram

Use the module list as components and dependency arrows from `Main` outward.

### Sequence diagram

Flow:

```text
User -> CLI -> Main -> FileSystem -> ProcessSvgFile
ProcessSvgFile -> UrlReferenceResolver
UrlReferenceResolver -> ShortUrlResolver -> ShortioClient
ProcessSvgFile -> DrawioLinkCollector
ProcessSvgFile -> SvgOverlayInjector
Main -> IndexOverlayUpdater -> SvgOverlayExtractor
Main -> FileSystem writes changed files
```

### Activity diagram

Flow:

```text
Start
  -> discover SVGs
  -> for each SVG
    -> normalize URL refs
    -> collect links
    -> rebuild SVG overlays
    -> update index overlays
    -> write changed files if --write
  -> write cache if changed
  -> exit 0 or 1 for --check
```
