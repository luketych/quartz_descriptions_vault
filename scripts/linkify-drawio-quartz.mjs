#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const QUARTZ_ROOT = path.resolve(SCRIPT_DIR, "..")
const DEFAULT_PUBLIC_DIR = path.join(QUARTZ_ROOT, "public")
const DEFAULT_CONTENT_DIR = path.join(QUARTZ_ROOT, "content")
const DEFAULT_SOURCE_DIR = path.resolve(QUARTZ_ROOT, "..", "obsidian_sync")
const DEFAULT_SHARED_BY_ID_DIR = path.resolve(QUARTZ_ROOT, "..", "shared", "by_id")
const DEFAULT_SHARED_CONTENT_DIR = path.join(DEFAULT_CONTENT_DIR, "from_shared", "by_id")

const UUID_SOURCE = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
const UUID_RE = new RegExp(`^${UUID_SOURCE}$`, "i")
const UUID_IN_TEXT_RE = new RegExp(`(${UUID_SOURCE})`, "ig")
const URL_REF_RE = new RegExp(`\\burl:(${UUID_SOURCE})\\b`, "gi")
const OBSIDIAN_PUBLISH_REF_RE = new RegExp(`https://publish\\.obsidian\\.md/ktr/([^\\s"'<>]+?/markdown/referenced/${UUID_SOURCE})(?=$|[\\s"'<>?#&])`, "gi")
const OBSIDIAN_ACCESS_ASSET_RE = /https:\/\/publish-\d+\.obsidian\.md\/access\/[^/]+\/([^\s"'<>?#&]+\.drawio\.svg)(?:\?v=[^\s"'<>&]+)?/gi
const SHORT_URL_RE = /https:\/\/ktrx\.short\.gy\/([A-Za-z0-9_-]+)(?=$|[\s"'<>?#&])/g
const SHARED_BY_ID_PATH_RE = new RegExp(`(?:(?:\\.\\./)+|/)?(?<!from_)shared/by_id/(${UUID_SOURCE})/([^\\s"'<>]+)`, "gi")
const TRUNCATED_URL_REF_TEXT_RE = /([>])url:([0-9a-f]{8})(?:[0-9a-f-]*)?\.\.\.(<\/text>)/gi
const MANGLED_FROM_SHARED_RE = /\/?from_\/from_shared\//g

function usage(code = 0) {
  console.log(`Usage: node scripts/linkify-drawio-quartz.mjs [options]

Quartz-only Draw.io helper. It:
  1. scans source/public .drawio.svg files for url:<uuid> markers,
  2. resolves uuid links against existing local Quartz routes first,
  3. if missing locally, checks shared/by_id/<uuid> and symlinks it into
     quartz/content/from_shared/by_id/<uuid>, and
  4. patches generated Quartz public HTML/SVG so links point at local Quartz pages/assets,
     not Obsidian Publish or Short.io URLs, and
  5. injects transparent Draw.io/HTML overlays so linked diagram cells are clickable.

This does not modify ../obsidian_sync.

Options:
  --public DIR          Quartz public output directory. Default: public
  --content DIR         Quartz content directory. Default: content
  --source DIR          Source Obsidian-sync directory to scan. Default: ../obsidian_sync
  --shared-by-id DIR    Shared by_id directory. Default: ../shared/by_id
  --shared-content DIR  Quartz symlink destination. Default: content/from_shared/by_id
  --link-shared-only    Only create missing shared/by_id symlinks, then exit
  --check               Exit non-zero if public output needs patching or symlinks are missing
  --write               Patch/symlink in place
  -h, --help            Show help
`)
  process.exit(code)
}

function parseArgs(argv) {
  const options = {
    publicDir: DEFAULT_PUBLIC_DIR,
    contentDir: DEFAULT_CONTENT_DIR,
    sourceDir: DEFAULT_SOURCE_DIR,
    sharedByIdDir: DEFAULT_SHARED_BY_ID_DIR,
    sharedContentDir: DEFAULT_SHARED_CONTENT_DIR,
    linkSharedOnly: false,
    write: false,
    check: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === "--public") options.publicDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--public=")) options.publicDir = path.resolve(arg.slice("--public=".length))
    else if (arg === "--content") options.contentDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--content=")) options.contentDir = path.resolve(arg.slice("--content=".length))
    else if (arg === "--source") options.sourceDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--source=")) options.sourceDir = path.resolve(arg.slice("--source=".length))
    else if (arg === "--shared-by-id") options.sharedByIdDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--shared-by-id=")) options.sharedByIdDir = path.resolve(arg.slice("--shared-by-id=".length))
    else if (arg === "--shared-content") options.sharedContentDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--shared-content=")) options.sharedContentDir = path.resolve(arg.slice("--shared-content=".length))
    else if (arg === "--link-shared-only") options.linkSharedOnly = true
    else if (arg === "--write") options.write = true
    else if (arg === "--check") options.check = true
    else if (arg === "-h" || arg === "--help") usage(0)
    else {
      console.error(`Unknown option: ${arg}`)
      usage(1)
    }
  }

  if (options.write && options.check) throw new Error("Use --write or --check, not both")
  return options
}

function toPosix(value) {
  return value.split(path.sep).join("/")
}

function stripMdOrIndex(rel) {
  return rel
    .replace(/\.md$/i, "")
    .replace(/\.html$/i, "")
    .replace(/\/index$/i, "")
}

function routeFromContentFile(contentDir, file) {
  const rel = stripMdOrIndex(toPosix(path.relative(contentDir, file)))
  return rel ? `/${rel}` : "/"
}

function routeFromPublicHtml(publicDir, file) {
  const rel = stripMdOrIndex(toPosix(path.relative(publicDir, file)))
  return rel ? `/${rel}` : "/"
}

function walk(root, onFile, ignored = new Set([".git", "node_modules", ".obsidian", ".pi", ".entire"])) {
  if (!fs.existsSync(root)) return
  const seen = new Set()
  function visit(dir) {
    let real
    try { real = fs.realpathSync(dir) } catch { return }
    if (seen.has(real)) return
    seen.add(real)

    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      if (ignored.has(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) visit(full)
      else if (entry.isSymbolicLink()) {
        try {
          const st = fs.statSync(full)
          if (st.isDirectory()) visit(full)
          else if (st.isFile()) onFile(full)
        } catch {}
      } else if (entry.isFile()) onFile(full)
    }
  }
  visit(root)
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")) } catch { return null }
}

function decodeXmlEntities(value) {
  return String(value || "").replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === "#") {
      const isHex = entity[1]?.toLowerCase() === "x"
      const raw = isHex ? entity.slice(2) : entity.slice(1)
      const codePoint = Number.parseInt(raw, isHex ? 16 : 10)
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match
    }

    switch (entity) {
      case "amp": return "&"
      case "lt": return "<"
      case "gt": return ">"
      case "quot": return '"'
      case "apos": return "'"
      case "nbsp": return " "
      default: return match
    }
  })
}

function escapeXmlAttribute(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function decodeAttribute(raw) {
  return decodeXmlEntities(raw || "").trim()
}

function attrsToMap(tag) {
  const attrs = new Map()
  const attrPattern = /([:\w.-]+)\s*=\s*(['"])([\s\S]*?)\2/g
  let match
  while ((match = attrPattern.exec(tag)) !== null) attrs.set(match[1], decodeAttribute(match[3]))
  return attrs
}

function attrValue(tag, name) {
  const match = String(tag || "").match(new RegExp(`${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i"))
  return match ? decodeAttribute(match[2]) : ""
}

function getSvgStartTag(text) {
  const match = String(text || "").match(/<svg\b[^>]*>/i)
  return match ? { tag: match[0], start: match.index, end: match.index + match[0].length } : null
}

function getContentAttribute(text) {
  const svg = getSvgStartTag(text)
  if (!svg) return ""
  const match = svg.tag.match(/\scontent=(['"])([\s\S]*?)\1/i)
  return match ? decodeXmlEntities(match[2]) : ""
}

function projectSlugFromSourcePath(file) {
  const scriptsDir = path.dirname(file)
  return path.basename(path.dirname(scriptsDir))
}

function addUuidRoute(routes, uuid, href) {
  const lower = String(uuid || "").toLowerCase()
  if (!UUID_RE.test(lower) || !href) return
  if (!routes.uuidToHref.has(lower)) routes.uuidToHref.set(lower, href)
  routes.prefixToUuid.set(lower.slice(0, 8), lower)
}

function addUuidRoutesFromSlug(routes, slug) {
  for (const match of slug.matchAll(UUID_IN_TEXT_RE)) {
    addUuidRoute(routes, match[1], `/${slug}`)
  }
}

function discoverLocalRoutes(options) {
  const routes = { uuidToHref: new Map(), prefixToUuid: new Map() }

  // Localhost/public first: contentIndex represents what the local Quartz server knows about.
  const contentIndex = readJson(path.join(options.publicDir, "static", "contentIndex.json"))
  if (contentIndex && typeof contentIndex === "object") {
    for (const slug of Object.keys(contentIndex)) addUuidRoutesFromSlug(routes, slug)
  }

  walk(options.publicDir, (file) => {
    if (!file.endsWith(".html")) return
    const route = routeFromPublicHtml(options.publicDir, file)
    addUuidRoutesFromSlug(routes, route.replace(/^\//, ""))
  })

  walk(options.contentDir, (file) => {
    if (!file.endsWith(".md")) return
    const route = routeFromContentFile(options.contentDir, file)
    addUuidRoutesFromSlug(routes, route.replace(/^\//, ""))
  })

  return routes
}

function discoverUrlRefsInDrawio(options) {
  const refs = new Set()
  const scanRoot = (root) => walk(root, (file) => {
    if (!file.endsWith(".drawio.svg")) return
    let text = ""
    try { text = fs.readFileSync(file, "utf8") } catch { return }
    for (const match of text.matchAll(URL_REF_RE)) refs.add(match[1].toLowerCase())
  })

  scanRoot(options.sourceDir)
  scanRoot(options.contentDir)
  scanRoot(options.publicDir)
  return refs
}

function sharedSourceForUuid(options, uuid) {
  const dir = path.join(options.sharedByIdDir, uuid)
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return { source: dir, kind: "dir" }

  const file = path.join(options.sharedByIdDir, `${uuid}.md`)
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return { source: file, kind: "file" }

  return null
}

function sharedHrefForUuid(uuid) {
  return `/from_shared/by_id/${uuid}`
}

function sharedDestForUuid(options, uuid, kind) {
  return kind === "file"
    ? path.join(options.sharedContentDir, `${uuid}.md`)
    : path.join(options.sharedContentDir, uuid)
}

function relativeSymlinkTarget(fromLinkPath, toTarget) {
  let rel = path.relative(path.dirname(fromLinkPath), toTarget)
  if (!rel.startsWith(".")) rel = `./${rel}`
  return rel
}

function ensureSharedSymlinks(options, routes, urlRefs) {
  const results = { created: 0, existing: 0, missing: 0, conflicts: 0, ids: [] }

  for (const uuid of [...urlRefs].sort()) {
    // Check local Quartz/localhost routes first. If the id already has a local page,
    // do not add a shared symlink for it.
    if (routes.uuidToHref.has(uuid)) continue

    const shared = sharedSourceForUuid(options, uuid)
    if (!shared) {
      results.missing += 1
      continue
    }

    const dest = sharedDestForUuid(options, uuid, shared.kind)
    const href = sharedHrefForUuid(uuid)
    addUuidRoute(routes, uuid, href)
    results.ids.push(uuid)

    if (fs.existsSync(dest)) {
      results.existing += 1
      continue
    }

    if (options.write) {
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.symlinkSync(relativeSymlinkTarget(dest, shared.source), dest, shared.kind === "dir" ? "dir" : "file")
      console.log(`symlinked ${toPosix(path.relative(QUARTZ_ROOT, dest))} -> ${toPosix(path.relative(path.dirname(dest), shared.source))}`)
    }
    results.created += 1
  }

  return results
}

function discoverShortLinksFromCaches(sourceDir, routes) {
  const shortPathToHref = new Map()

  walk(sourceDir, (file) => {
    if (!file.endsWith("/scripts/shortio_url_cache.json")) return
    const cache = readJson(file)
    if (!cache?.links || typeof cache.links !== "object") return
    const project = projectSlugFromSourcePath(file)

    for (const entry of Object.values(cache.links)) {
      const uuid = String(entry?.uuid || "").toLowerCase()
      const shortURL = String(entry?.shortURL || "")
      if (!UUID_RE.test(uuid) || !shortURL) continue
      let shortPath = ""
      try { shortPath = new URL(shortURL).pathname.replace(/^\/+|\/+$/g, "") } catch { continue }
      const href = routes.uuidToHref.get(uuid) || `/${project}/markdown/referenced/${uuid}`
      shortPathToHref.set(shortPath.toLowerCase(), href)
    }
  })

  // Project-specific manually-created short link used by the Zimaboard map.
  const gmuxUuid = "7f3a9c21-4e6d-4b82-91f7-c8d4e5a72b16"
  if (routes.uuidToHref.has(gmuxUuid)) shortPathToHref.set("gmux-path", routes.uuidToHref.get(gmuxUuid))

  return shortPathToHref
}

function localHrefForShortPath(shortPath, routes, shortPathToHref) {
  const key = String(shortPath || "").replace(/^\/+|\/+$/g, "").toLowerCase()
  if (shortPathToHref.has(key)) return shortPathToHref.get(key)
  if (key.startsWith("ref-")) {
    const uuid = routes.prefixToUuid.get(key.slice(4))
    if (uuid) return routes.uuidToHref.get(uuid)
  }
  return ""
}

function hrefForUrlRef(uuid, routes) {
  const lower = String(uuid || "").toLowerCase()
  return routes.uuidToHref.get(lower) || ""
}

function patchText(text, routes, shortPathToHref) {
  let replacements = 0
  let updated = text

  updated = updated.replace(MANGLED_FROM_SHARED_RE, (match) => {
    replacements += 1
    return match.startsWith("/") ? "/from_shared/" : "from_shared/"
  })

  updated = updated.replace(OBSIDIAN_PUBLISH_REF_RE, (_match, publishPath) => {
    replacements += 1
    return `/${publishPath}`
  })

  updated = updated.replace(OBSIDIAN_ACCESS_ASSET_RE, (_match, assetPath) => {
    replacements += 1
    return `/${assetPath}`
  })

  updated = updated.replace(SHORT_URL_RE, (match, shortPath) => {
    const local = localHrefForShortPath(shortPath, routes, shortPathToHref)
    if (!local) return match
    replacements += 1
    return local
  })

  updated = updated.replace(URL_REF_RE, (match, uuid) => {
    const local = hrefForUrlRef(uuid, routes)
    if (!local) return match
    replacements += 1
    return local
  })

  updated = updated.replace(TRUNCATED_URL_REF_TEXT_RE, (match, open, prefix, close) => {
    const uuid = routes.prefixToUuid.get(String(prefix).toLowerCase())
    if (!uuid) return match
    const local = routes.uuidToHref.get(uuid)
    if (!local) return match
    replacements += 1
    return `${open}${local}${close}`
  })

  updated = updated.replace(SHARED_BY_ID_PATH_RE, (_match, uuid, rest) => {
    replacements += 1
    return `/from_shared/by_id/${String(uuid).toLowerCase()}/${rest}`
  })

  return { text: updated, changed: updated !== text, replacements }
}

function hrefFromCandidate(value, routes, shortPathToHref) {
  const text = decodeXmlEntities(String(value || ""))
  if (!text.trim()) return ""

  const urlRef = new RegExp(`\\burl:(${UUID_SOURCE})\\b`, "i").exec(text)
  if (urlRef) return hrefForUrlRef(urlRef[1], routes)

  const short = /https:\/\/ktrx\.short\.gy\/([A-Za-z0-9_-]+)(?=$|[\s"'<>?#&])/i.exec(text)
  if (short) return localHrefForShortPath(short[1], routes, shortPathToHref) || short[0]

  const publishRef = new RegExp(`https://publish\\.obsidian\\.md/ktr/([^\\s"'<>]+?/markdown/referenced/${UUID_SOURCE})(?=$|[\\s"'<>?#&])`, "i").exec(text)
  if (publishRef) return `/${publishRef[1]}`

  const sharedPath = new RegExp(`(?:^|[\\s"'<>])(?:(?:\\.\\./)+|/)?shared/by_id/(${UUID_SOURCE})/([^\\s"'<>]+)`, "i").exec(text)
  if (sharedPath) return `/from_shared/by_id/${sharedPath[1].toLowerCase()}/${sharedPath[2]}`

  const absoluteUuidPath = new RegExp(`(?:^|[\\s"'<>])(/[^\\s"'<>]*${UUID_SOURCE}[^\\s"'<>]*)`, "i").exec(text)
  if (absoluteUuidPath) return absoluteUuidPath[1].replace(MANGLED_FROM_SHARED_RE, "/from_shared/")

  const http = /https?:\/\/[^\s"'<>]+/i.exec(text)
  return http ? http[0].replace(/[),.;]+$/, "") : ""
}

function addDrawioLink(linkMap, cellId, href) {
  if (!cellId || !href) return
  if (!linkMap.has(cellId)) linkMap.set(cellId, href)
}

function mergeLinkMaps(...maps) {
  const merged = new Map()
  for (const map of maps) {
    for (const [key, value] of map.entries()) {
      if (!merged.has(key)) merged.set(key, value)
    }
  }
  return merged
}

function collectLinksFromEmbeddedMxfile(text, routes, shortPathToHref) {
  const mxfile = getContentAttribute(text)
  const linkMap = new Map()
  if (!mxfile) return linkMap

  function collectFromTag(tag, valueFields) {
    const attrs = attrsToMap(tag)
    const id = attrs.get("id")
    if (!id) return

    for (const field of valueFields) {
      const href = hrefFromCandidate(attrs.get(field), routes, shortPathToHref)
      if (href) {
        addDrawioLink(linkMap, id, href)
        return
      }
    }
  }

  for (const match of mxfile.matchAll(/<UserObject\b[^>]*>/gi)) {
    collectFromTag(match[0], ["link", "href", "url", "markdownRefs", "label", "value"])
  }

  for (const match of mxfile.matchAll(/<mxCell\b[^>]*>/gi)) {
    collectFromTag(match[0], ["link", "href", "url", "markdownRefs", "value"])
  }

  return linkMap
}

function parseTagName(text, index) {
  const match = text.slice(index).match(/^<\/?\s*([a-zA-Z][\w:.-]*)\b/)
  return match ? match[1].toLowerCase() : ""
}

function isOpeningTagAt(text, index, tagName) {
  if (text[index] !== "<") return false
  if (text[index + 1] === "/" || text[index + 1] === "!" || text[index + 1] === "?") return false
  return parseTagName(text, index) === tagName
}

function isClosingTagAt(text, index, tagName) {
  return text.slice(index, index + tagName.length + 3).toLowerCase().startsWith(`</${tagName}`)
}

function findTagEnd(text, index) {
  let quote = ""
  for (let i = index; i < text.length; i += 1) {
    const char = text[i]
    if (quote) {
      if (char === quote) quote = ""
    } else if (char === '"' || char === "'") quote = char
    else if (char === ">") return i
  }
  return -1
}

function isSelfClosingTag(tagText) {
  return /\/\s*>$/.test(tagText)
}

function findBalancedElementEnd(text, startIndex, tagName) {
  let depth = 0
  let cursor = startIndex

  while (cursor < text.length) {
    const next = text.indexOf("<", cursor)
    if (next === -1) return -1

    if (isOpeningTagAt(text, next, tagName)) {
      const tagEnd = findTagEnd(text, next)
      if (tagEnd === -1) return -1
      if (!isSelfClosingTag(text.slice(next, tagEnd + 1))) depth += 1
      cursor = tagEnd + 1
      continue
    }

    if (isClosingTagAt(text, next, tagName)) {
      const tagEnd = findTagEnd(text, next)
      if (tagEnd === -1) return -1
      depth -= 1
      cursor = tagEnd + 1
      if (depth === 0) return cursor
      continue
    }

    const tagEnd = findTagEnd(text, next)
    cursor = tagEnd === -1 ? text.length : tagEnd + 1
  }

  return -1
}

function findGroupSpansById(text) {
  const spans = new Map()
  const groupPattern = /<g\b[^>]*(?:\bid|\bdata-cell-id)=['"][^'"]+['"][^>]*>/gi
  let match

  while ((match = groupPattern.exec(text)) !== null) {
    const tag = match[0]
    const attrs = attrsToMap(tag)
    const id = attrs.get("id") || attrs.get("data-cell-id")
    if (!id || spans.has(id)) continue

    const end = findBalancedElementEnd(text, match.index, "g")
    if (end === -1) continue
    spans.set(id, { start: match.index, end, tag })
  }

  return spans
}

function collectLinksFromRenderedGroups(text, routes, shortPathToHref) {
  const linkMap = new Map()
  for (const [id, span] of findGroupSpansById(text).entries()) {
    const href = hrefFromCandidate(text.slice(span.start, span.end), routes, shortPathToHref)
    addDrawioLink(linkMap, id, href)
  }
  return linkMap
}

function numberValue(value) {
  const number = Number.parseFloat(value)
  return Number.isFinite(number) ? number : null
}

function boxFromRect(tag) {
  const x = numberValue(attrValue(tag, "x")) || 0
  const y = numberValue(attrValue(tag, "y")) || 0
  const width = numberValue(attrValue(tag, "width"))
  const height = numberValue(attrValue(tag, "height"))
  return width && height ? { x, y, width, height } : null
}

function boxFromEllipse(tag) {
  const cx = numberValue(attrValue(tag, "cx"))
  const cy = numberValue(attrValue(tag, "cy"))
  const rx = numberValue(attrValue(tag, "rx"))
  const ry = numberValue(attrValue(tag, "ry"))
  return cx !== null && cy !== null && rx && ry ? { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 } : null
}

function boxFromPoints(points) {
  const values = String(points || "").match(/-?\d+(?:\.\d+)?/g)?.map(Number) || []
  if (values.length < 4) return null
  const xs = []
  const ys = []
  for (let index = 0; index + 1 < values.length; index += 2) {
    xs.push(values[index])
    ys.push(values[index + 1])
  }
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  }
}

function boxFromPath(tag) {
  return boxFromPoints(attrValue(tag, "d"))
}

function unionBoxes(boxes) {
  if (!boxes.length) return null
  const left = Math.min(...boxes.map((box) => box.x))
  const top = Math.min(...boxes.map((box) => box.y))
  const right = Math.max(...boxes.map((box) => box.x + box.width))
  const bottom = Math.max(...boxes.map((box) => box.y + box.height))
  return { x: left, y: top, width: right - left, height: bottom - top }
}

function visualBoxForGroup(groupSvg) {
  const boxes = []
  const tagPattern = /<(rect|ellipse|polygon|path)\b[^>]*>/gi
  let match
  while ((match = tagPattern.exec(groupSvg)) !== null) {
    const tagName = match[1].toLowerCase()
    const tag = match[0]
    let box = null
    if (tagName === "rect") box = boxFromRect(tag)
    else if (tagName === "ellipse") box = boxFromEllipse(tag)
    else if (tagName === "polygon") box = boxFromPoints(attrValue(tag, "points"))
    else if (tagName === "path") box = boxFromPath(tag)
    if (box && box.width > 1 && box.height > 1) boxes.push(box)
  }
  return unionBoxes(boxes)
}

function stripExistingDrawioOverlaysForLinkedIds(text, links) {
  let updated = text
  for (const id of links.keys()) {
    const escapedId = String(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const pattern = new RegExp(`<a\\b(?=[^>]*class=["'][^"']*pi-drawio-link[^"']*["'])(?=[^>]*data-cell-id=["']${escapedId}["'])[^>]*>[\\s\\S]*?<\\/a>`, "gi")
    updated = updated.replace(pattern, "")
  }
  return updated
}

function linkOverlay(id, href, box) {
  const padding = 4
  const x = Number.isFinite(box.x) ? box.x - padding : 0
  const y = Number.isFinite(box.y) ? box.y - padding : 0
  const width = Number.isFinite(box.width) ? box.width + padding * 2 : 1
  const height = Number.isFinite(box.height) ? box.height + padding * 2 : 1
  const escapedId = escapeXmlAttribute(id)
  const escapedHref = escapeXmlAttribute(href)
  return `<a class="pi-drawio-link" data-cell-id="${escapedId}" href="${escapedHref}" xlink:href="${escapedHref}" target="_blank" rel="noopener noreferrer"><title>${escapedHref}</title><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#ffffff" opacity="0" pointer-events="all"/></a>`
}

function ensureSvgXlinkNamespace(text) {
  const svg = getSvgStartTag(text)
  if (!svg || /\sxmlns:xlink\s*=/.test(svg.tag)) return text
  const updatedTag = svg.tag.replace(/<svg\b/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"')
  return text.slice(0, svg.start) + updatedTag + text.slice(svg.end)
}

function parseViewBox(viewBox) {
  const parts = String(viewBox || "").trim().split(/[\s,]+/).map(Number)
  if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part))) return null
  return { x: parts[0], y: parts[1], width: parts[2], height: parts[3] }
}

function formatNumber(value, digits = 4) {
  return Number(value).toFixed(digits).replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1")
}

function linkLabelForHref(href) {
  const url = String(href || "")
  if (/gmux-path\/?$/i.test(url) || /7f3a9c21-4e6d-4b82-91f7-c8d4e5a72b16/i.test(url)) return "Open The /gmux Path Problem"
  const refMatch = url.match(new RegExp(`(${UUID_SOURCE})`, "i"))
  if (refMatch) return `Open ${refMatch[1].toLowerCase()}`
  return `Open ${url}`
}

function extractSvgLinkOverlays(text) {
  const svg = getSvgStartTag(text)
  if (!svg) return { view: null, overlays: [] }
  const view = parseViewBox(attrValue(svg.tag, "viewBox"))
  if (!view) return { view: null, overlays: [] }

  const overlays = []
  const anchorPattern = /<a\b[^>]*class=["'][^"']*pi-drawio-link[^"']*["'][^>]*>[\s\S]*?<\/a>/gi
  let match
  while ((match = anchorPattern.exec(text)) !== null) {
    const anchor = match[0]
    const anchorStart = anchor.match(/<a\b[^>]*>/i)?.[0] || ""
    const rect = anchor.match(/<rect\b[^>]*>/i)?.[0] || ""
    if (!anchorStart || !rect) continue
    const href = attrValue(anchorStart, "href") || attrValue(anchorStart, "xlink:href")
    const x = numberValue(attrValue(rect, "x"))
    const y = numberValue(attrValue(rect, "y"))
    const width = numberValue(attrValue(rect, "width"))
    const height = numberValue(attrValue(rect, "height"))
    if (!href || x === null || y === null || width === null || height === null) continue
    overlays.push({
      cellId: attrValue(anchorStart, "data-cell-id"),
      href,
      label: linkLabelForHref(href),
      left: ((x - view.x) / view.width) * 100,
      top: ((y - view.y) / view.height) * 100,
      width: (width / view.width) * 100,
      height: (height / view.height) * 100,
    })
  }

  return { view, overlays }
}

function patchDrawioSvgLinks(originalText, patchedText, routes, shortPathToHref) {
  const links = mergeLinkMaps(
    collectLinksFromEmbeddedMxfile(originalText, routes, shortPathToHref),
    collectLinksFromEmbeddedMxfile(patchedText, routes, shortPathToHref),
  )
  if (links.size === 0) return { text: patchedText, changed: false, replacements: 0 }

  const workingText = stripExistingDrawioOverlaysForLinkedIds(patchedText, links)
  const spans = findGroupSpansById(workingText)
  const replacements = []
  const replacedSpans = new Set()

  for (const [id, href] of links.entries()) {
    const span = spans.get(id) || spans.get(`node-${id}`)
    if (!span || !href) continue
    const spanKey = `${span.start}:${span.end}`
    if (replacedSpans.has(spanKey)) continue

    const groupSvg = workingText.slice(span.start, span.end)
    const box = visualBoxForGroup(groupSvg)
    if (!box) continue

    replacements.push({ start: span.end, value: linkOverlay(id, href, box) })
    replacedSpans.add(spanKey)
  }

  if (replacements.length === 0) {
    return { text: workingText, changed: workingText !== patchedText, replacements: 0 }
  }

  replacements.sort((a, b) => b.start - a.start)
  let updated = workingText
  for (const replacement of replacements) {
    updated = updated.slice(0, replacement.start) + replacement.value + updated.slice(replacement.start)
  }
  updated = ensureSvgXlinkNamespace(updated)
  return { text: updated, changed: updated !== patchedText, replacements: replacements.length }
}

function findPublicDrawioByBasename(publicDir, htmlFile, basename) {
  const matches = []
  walk(publicDir, (file) => {
    if (path.basename(file) === basename) matches.push(file)
  })
  if (matches.length === 0) return ""
  if (matches.length === 1) return matches[0]

  const htmlRel = toPosix(path.relative(publicDir, htmlFile))
  const project = htmlRel.split("/")[0]
  const inProject = matches.filter((file) => toPosix(path.relative(publicDir, file)).startsWith(`${project}/`))
  return (inProject[0] || matches[0]) ?? ""
}

function publicFileForDrawioSrc(publicDir, htmlFile, src) {
  let clean = String(src || "").split(/[?#]/)[0]
  if (!clean) return ""
  if (/^https?:\/\//i.test(clean)) {
    try { clean = new URL(clean).pathname } catch { return "" }
  }
  try { clean = decodeURIComponent(clean) } catch {}

  const candidate = clean.startsWith("/")
    ? path.join(publicDir, clean.replace(/^\/+/, ""))
    : path.resolve(path.dirname(htmlFile), clean)
  if (fs.existsSync(candidate)) return candidate

  const basename = path.basename(clean)
  if (/\.drawio\.svg$/i.test(basename)) return findPublicDrawioByBasename(publicDir, htmlFile, basename) || candidate
  return candidate
}

function publicHrefForFile(publicDir, file) {
  return `/${toPosix(path.relative(publicDir, file))}`
}

function drawioMapBlock(className, imgTag, svgText) {
  const { view, overlays } = extractSvgLinkOverlays(svgText)
  if (!view || !imgTag) return ""

  const aspectRatio = `${formatNumber(view.width, 3)}/${formatNumber(view.height, 3)}`
  const lines = [
    `<div class="${escapeXmlAttribute(className || "pi-clickable-drawio-map")}" style="position:relative;width:100%;aspect-ratio:${aspectRatio};line-height:0;background:transparent;">`,
    `  ${imgTag}`,
  ]

  for (const overlay of overlays) {
    const href = escapeXmlAttribute(overlay.href)
    const label = escapeXmlAttribute(overlay.label)
    const cellId = overlay.cellId ? ` data-cell-id="${escapeXmlAttribute(overlay.cellId)}"` : ""
    const style = [
      "position:absolute",
      `left:${formatNumber(overlay.left)}%`,
      `top:${formatNumber(overlay.top)}%`,
      `width:${formatNumber(overlay.width)}%`,
      `height:${formatNumber(overlay.height)}%`,
      "display:block",
      "background:transparent",
    ].join(";")
    lines.push(`  <a class="pi-drawio-overlay-link"${cellId} href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}" style="${style};"></a>`)
  }

  lines.push("</div>")
  return lines.join("\n")
}

function buildHtmlOverlayBlock(existingBlock, svgText) {
  const outerTag = existingBlock.match(/<div\b[^>]*>/i)?.[0] || ""
  const existingImg = existingBlock.match(/<img\b[^>]*\/?>/i)?.[0] || ""
  const className = attrValue(outerTag, "class") || "pi-clickable-drawio-map"
  return drawioMapBlock(className, existingImg, svgText)
}

function imgTagForDrawioObject(objectTag, svgHref) {
  const alt = attrValue(objectTag, "aria-label") || path.basename(svgHref)
  return `<img src="${escapeXmlAttribute(svgHref)}" alt="${escapeXmlAttribute(alt)}" style="display:block;width:100%;height:100%;object-fit:contain;border:0;background:transparent;"/>`
}

function patchHtmlDrawioObjects(text, htmlFile, publicDir, svgTextByFile) {
  let replacements = 0

  function replaceObjectBlock(block) {
    const objectTag = block.match(/<object\b[^>]*>/i)?.[0] || ""
    const src = attrValue(objectTag, "data")
    if (!/\.drawio\.svg(?:$|[?#])/i.test(src)) return block

    const svgFile = publicFileForDrawioSrc(publicDir, htmlFile, src)
    if (!svgFile || !fs.existsSync(svgFile)) return block

    const svgText = svgTextByFile.get(svgFile) || fs.readFileSync(svgFile, "utf8")
    const nextBlock = drawioMapBlock(
      "pi-clickable-drawio-map",
      imgTagForDrawioObject(objectTag, publicHrefForFile(publicDir, svgFile)),
      svgText,
    )
    if (!nextBlock || nextBlock === block) return block
    replacements += 1
    return nextBlock
  }

  let updated = text.replace(/<p>\s*<object\b[^>]*data=["'][^"']*\.drawio\.svg(?:[?#][^"']*)?["'][\s\S]*?<\/object>\s*<\/p>/gi, replaceObjectBlock)
  updated = updated.replace(/<object\b[^>]*data=["'][^"']*\.drawio\.svg(?:[?#][^"']*)?["'][\s\S]*?<\/object>/gi, replaceObjectBlock)

  return { text: updated, changed: updated !== text, replacements }
}

function patchHtmlDrawioMaps(text, htmlFile, publicDir, svgTextByFile) {
  let replacements = 0
  const blockPattern = /<div\b[^>]*class=["'][^"']*pi-clickable-drawio-map[^"']*["'][^>]*>[\s\S]*?<\/div>/gi
  const updated = text.replace(blockPattern, (block) => {
    const img = block.match(/<img\b[^>]*\/?>/i)?.[0] || ""
    const src = attrValue(img, "src")
    const svgFile = publicFileForDrawioSrc(publicDir, htmlFile, src)
    if (!svgFile) return block

    const svgText = svgTextByFile.get(svgFile) || (fs.existsSync(svgFile) ? fs.readFileSync(svgFile, "utf8") : "")
    const nextBlock = svgText ? buildHtmlOverlayBlock(block, svgText) : ""
    if (!nextBlock || nextBlock === block) return block
    replacements += 1
    return nextBlock
  })

  return { text: updated, changed: updated !== text, replacements }
}

function targetFiles(publicDir) {
  const files = []
  walk(publicDir, (file) => {
    if (file.endsWith(".html") || file.endsWith(".drawio.svg")) files.push(file)
  })
  return files.sort()
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  const routes = discoverLocalRoutes(options)
  const urlRefs = discoverUrlRefsInDrawio(options)
  const shared = ensureSharedSymlinks(options, routes, urlRefs)

  if (options.linkSharedOnly) {
    if (options.check && (shared.created > 0 || shared.missing > 0 || shared.conflicts > 0)) {
      console.error(`${shared.created} shared by_id symlink${shared.created === 1 ? "" : "s"} need creation; ${shared.missing} referenced id${shared.missing === 1 ? "" : "s"} missing from shared/by_id.`)
      process.exit(1)
    }
    if (shared.created === 0 && shared.missing === 0) console.log("ok shared by_id symlinks are current")
    return
  }

  const shortPathToHref = discoverShortLinksFromCaches(options.sourceDir, routes)
  const files = targetFiles(options.publicDir)
  const svgFiles = files.filter((file) => file.endsWith(".drawio.svg"))
  const htmlFiles = files.filter((file) => file.endsWith(".html"))
  const svgTextByFile = new Map()
  let changedFiles = 0
  let replacements = 0

  function recordChange(file, text, count, noun = "URL") {
    changedFiles += 1
    replacements += count
    const rel = toPosix(path.relative(options.publicDir, file))
    if (options.write) {
      fs.writeFileSync(file, text, "utf8")
      console.log(`updated ${rel} (${count} ${noun}${count === 1 ? "" : "s"})`)
    } else {
      console.log(`would update ${rel} (${count} ${noun}${count === 1 ? "" : "s"})`)
    }
  }

  for (const file of svgFiles) {
    const original = fs.readFileSync(file, "utf8")
    const urlResult = patchText(original, routes, shortPathToHref)
    const linkResult = patchDrawioSvgLinks(original, urlResult.text, routes, shortPathToHref)
    const finalText = linkResult.text
    svgTextByFile.set(file, finalText)

    if (finalText === original) continue
    recordChange(file, finalText, urlResult.replacements + linkResult.replacements, "Draw.io link")
  }

  for (const file of htmlFiles) {
    const original = fs.readFileSync(file, "utf8")
    const urlResult = patchText(original, routes, shortPathToHref)
    const objectResult = patchHtmlDrawioObjects(urlResult.text, file, options.publicDir, svgTextByFile)
    const mapResult = patchHtmlDrawioMaps(objectResult.text, file, options.publicDir, svgTextByFile)
    const finalText = mapResult.text

    if (finalText === original) continue
    recordChange(file, finalText, urlResult.replacements + objectResult.replacements + mapResult.replacements, "Draw.io link")
  }

  const needsSymlink = shared.created > 0 && !options.write
  if (options.check && (changedFiles > 0 || shared.created > 0 || shared.missing > 0 || shared.conflicts > 0)) {
    console.error(`${changedFiles} public file${changedFiles === 1 ? "" : "s"} need Quartz Draw.io patching (${replacements} link/update${replacements === 1 ? "" : "s"}); ${shared.created} shared symlink${shared.created === 1 ? "" : "s"} need creation; ${shared.missing} shared id${shared.missing === 1 ? "" : "s"} missing.`)
    process.exit(1)
  }

  if (changedFiles === 0 && !needsSymlink && shared.missing === 0) console.log("ok public output already has Quartz-local Draw.io URLs and overlays")
  else if (!options.write && !options.check) console.log(`Dry run only. Re-run with --write to patch ${changedFiles} file${changedFiles === 1 ? "" : "s"} and create ${shared.created} shared symlink${shared.created === 1 ? "" : "s"}.`)
}

try {
  main()
} catch (error) {
  console.error(error.stack || error.message)
  process.exit(1)
}
