#!/usr/bin/env node
/*
 * Make links inside .drawio.svg files clickable by adding an invisible SVG
 * <a><rect/></a> overlay above the rendered cell/group, e.g.:
 *   <a class="pi-drawio-link" href="..." xlink:href="..." target="_blank">
 *     <rect opacity="0" pointer-events="all" .../>
 *   </a>
 *
 * The original draw.io visual SVG nodes are left untouched to avoid changing
 * foreignObject rendering/layout.
 *
 * Link sources supported:
 *   - draw.io embedded mxfile/UserObject link="..." attributes
 *   - draw.io embedded mxCell link="..." attributes
 *   - generated mxCell markdownRefs="path;path" attributes
 *   - rendered groups with data-refs="path;path" attributes
 *   - url:<uuid> references, e.g. url:0d15eb21-4a3e-4127-9487-f969afa049df
 *
 * Usage:
 *   node scripts/linkify_drawio_svg.js                 # dry run from project root
 *   node scripts/linkify_drawio_svg.js --write         # update files in place
 *   node scripts/linkify_drawio_svg.js --check         # exit non-zero if changes needed
 *   node scripts/linkify_drawio_svg.js path/to/root --write
 *
 * Optional URL handling:
 *   --base-url https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/
 *   --strip-md
 *   --uuid-url-base https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/
 *   --shortio --shortio-domain ktrx.short.gy
 */

const fs = require('fs');
const path = require('path');

const SCRIPT_DIR = __dirname;
const DEFAULT_ROOT = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_UUID_URL_BASE = 'https://publish.obsidian.md/ktr/zimaboard--nfc_cards_migration/markdown/referenced/';
const DEFAULT_SHORTIO_DOMAIN = 'ktrx.short.gy';
const DEFAULT_SHORTIO_CACHE = path.join(SCRIPT_DIR, 'shortio_url_cache.json');
const UUID_PATTERN_SOURCE = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const URL_REF_PATTERN = new RegExp(`\\burl:(${UUID_PATTERN_SOURCE})\\b`, 'gi');
const BARE_UUID_PATTERN = new RegExp(`\\b(${UUID_PATTERN_SOURCE})\\b`, 'i');

function parseArgs(argv) {
  const options = {
    root: DEFAULT_ROOT,
    write: false,
    check: false,
    baseUrl: '',
    stripMd: false,
    followSymlinks: false,
    resolveUrlRefs: true,
    uuidUrlBase: DEFAULT_UUID_URL_BASE,
    shortio: 'auto',
    shortioDomain: DEFAULT_SHORTIO_DOMAIN,
    shortioPathPrefix: 'ref-',
    shortioCache: DEFAULT_SHORTIO_CACHE,
    envFile: '',
    updateIndexOverlays: true,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--write' || arg === '-w') {
      options.write = true;
    } else if (arg === '--check') {
      options.check = true;
    } else if (arg === '--strip-md') {
      options.stripMd = true;
    } else if (arg === '--follow-symlinks') {
      options.followSymlinks = true;
    } else if (arg === '--resolve-url-refs') {
      options.resolveUrlRefs = true;
    } else if (arg === '--no-resolve-url-refs') {
      options.resolveUrlRefs = false;
    } else if (arg === '--shortio') {
      options.shortio = true;
    } else if (arg === '--no-shortio') {
      options.shortio = false;
    } else if (arg === '--update-index-overlays') {
      options.updateIndexOverlays = true;
    } else if (arg === '--no-update-index-overlays') {
      options.updateIndexOverlays = false;
    } else if (arg === '--base-url') {
      i += 1;
      if (i >= argv.length) usage('--base-url requires a value');
      options.baseUrl = argv[i];
    } else if (arg.startsWith('--base-url=')) {
      options.baseUrl = arg.slice('--base-url='.length);
    } else if (arg === '--uuid-url-base') {
      i += 1;
      if (i >= argv.length) usage('--uuid-url-base requires a value');
      options.uuidUrlBase = argv[i];
    } else if (arg.startsWith('--uuid-url-base=')) {
      options.uuidUrlBase = arg.slice('--uuid-url-base='.length);
    } else if (arg === '--shortio-domain') {
      i += 1;
      if (i >= argv.length) usage('--shortio-domain requires a value');
      options.shortioDomain = argv[i];
    } else if (arg.startsWith('--shortio-domain=')) {
      options.shortioDomain = arg.slice('--shortio-domain='.length);
    } else if (arg === '--shortio-path-prefix') {
      i += 1;
      if (i >= argv.length) usage('--shortio-path-prefix requires a value');
      options.shortioPathPrefix = argv[i];
    } else if (arg.startsWith('--shortio-path-prefix=')) {
      options.shortioPathPrefix = arg.slice('--shortio-path-prefix='.length);
    } else if (arg === '--shortio-cache') {
      i += 1;
      if (i >= argv.length) usage('--shortio-cache requires a value');
      options.shortioCache = path.resolve(argv[i]);
    } else if (arg.startsWith('--shortio-cache=')) {
      options.shortioCache = path.resolve(arg.slice('--shortio-cache='.length));
    } else if (arg === '--env-file') {
      i += 1;
      if (i >= argv.length) usage('--env-file requires a value');
      options.envFile = path.resolve(argv[i]);
    } else if (arg.startsWith('--env-file=')) {
      options.envFile = path.resolve(arg.slice('--env-file='.length));
    } else if (arg === '--help' || arg === '-h') {
      usage(null, 0);
    } else if (arg.startsWith('-')) {
      usage(`Unknown option: ${arg}`);
    } else {
      options.root = path.resolve(arg);
    }
  }

  if (options.write && options.check) {
    usage('Use --write or --check, not both');
  }

  if (options.baseUrl && !options.baseUrl.endsWith('/')) {
    options.baseUrl += '/';
  }

  if (options.uuidUrlBase && !options.uuidUrlBase.endsWith('/')) {
    options.uuidUrlBase += '/';
  }

  return options;
}

function usage(error, code = 1) {
  const out = error ? console.error : console.log;
  if (error) out(error);
  out(`Usage: node scripts/linkify_drawio_svg.js [root] [--write|--check] [--base-url URL] [--strip-md]
       [--uuid-url-base URL] [--shortio|--no-shortio] [--shortio-domain DOMAIN]
       [--update-index-overlays|--no-update-index-overlays]

Finds .drawio.svg files and injects invisible SVG hyperlink overlays for linked cells.
Also resolves url:<uuid> markers to Obsidian Publish referenced-note URLs, can shorten them with Short.io,
and updates matching Markdown index-page HTML overlays.
Default mode is a dry run. The default root is the project directory.`);
  process.exit(code);
}

function walkDrawioSvgs(root, followSymlinks) {
  const results = [];
  const seenRealDirs = new Set();

  function walk(dir) {
    let realDir;
    try {
      realDir = fs.realpathSync(dir);
    } catch {
      return;
    }
    if (seenRealDirs.has(realDir)) return;
    seenRealDirs.add(realDir);

    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      console.warn(`warn: cannot read ${dir}: ${error.message}`);
      return;
    }

    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }

      if (entry.isSymbolicLink() && followSymlinks) {
        let stat;
        try {
          stat = fs.statSync(fullPath);
        } catch {
          continue;
        }
        if (stat.isDirectory()) walk(fullPath);
        else if (stat.isFile() && entry.name.endsWith('.drawio.svg')) results.push(fullPath);
        continue;
      }

      if (entry.isFile() && entry.name.endsWith('.drawio.svg')) {
        results.push(fullPath);
      }
    }
  }

  walk(root);
  return results.sort();
}

function decodeXmlEntities(value) {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const isHex = entity[1] && entity[1].toLowerCase() === 'x';
      const raw = isHex ? entity.slice(2) : entity.slice(1);
      const codePoint = parseInt(raw, isHex ? 16 : 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
    }

    switch (entity) {
      case 'amp': return '&';
      case 'lt': return '<';
      case 'gt': return '>';
      case 'quot': return '"';
      case 'apos': return "'";
      case 'nbsp': return ' ';
      default: return match;
    }
  });
}

function escapeXmlAttribute(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeAttribute(raw) {
  return decodeXmlEntities(raw || '').trim();
}

function firstSemicolonValue(value) {
  return String(value || '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)[0] || '';
}

function findEnvFile(options) {
  if (options.envFile) return fs.existsSync(options.envFile) ? options.envFile : '';

  const candidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(options.root, '.env'),
  ];

  let dir = path.resolve(options.root);
  for (let i = 0; i < 6; i += 1) {
    candidates.push(path.join(dir, '.env'));
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  return candidates.find((candidate, index) => candidates.indexOf(candidate) === index && fs.existsSync(candidate)) || '';
}

function loadEnvFile(file) {
  const values = {};
  if (!file) return values;
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return values;
  }

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([\s\S]*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[match[1]] = value;
  }
  return values;
}

function loadJsonFile(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJsonFile(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function createShortioCache(file) {
  const cache = loadJsonFile(file, { version: 1, links: {} });
  if (!cache || typeof cache !== 'object') return { version: 1, links: {} };
  if (!cache.links || typeof cache.links !== 'object') cache.links = {};
  return cache;
}

function uuidToPublishUrl(uuid, options) {
  return `${options.uuidUrlBase}${String(uuid).toLowerCase()}`;
}

function shortioPathForUuid(uuid, options) {
  return `${options.shortioPathPrefix}${String(uuid).slice(0, 8).toLowerCase()}`;
}

async function shortioFetch(endpoint, options, request = {}) {
  const response = await fetch(`https://api.short.io${endpoint}`, {
    method: request.method || 'GET',
    headers: {
      Authorization: options.shortioApiKey,
      'Content-Type': 'application/json',
    },
    body: request.body ? JSON.stringify(request.body) : undefined,
  });

  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!response.ok) {
    const message = typeof body === 'string' ? body : JSON.stringify(body);
    const error = new Error(`Short.io API ${response.status}: ${message}`);
    error.status = response.status;
    error.body = body;
    throw error;
  }

  return body;
}

async function getShortioLinkByPath(shortPath, options) {
  try {
    return await shortioFetch(`/links/expand?domain=${encodeURIComponent(options.shortioDomain)}&path=${encodeURIComponent(shortPath)}`, options);
  } catch (error) {
    if (error.status === 404) return null;
    if (error.status === 400 && /not\s*found/i.test(JSON.stringify(error.body || ''))) return null;
    throw error;
  }
}

async function createShortioLink(longUrl, uuid, options) {
  const desiredPath = shortioPathForUuid(uuid, options);
  const existing = await getShortioLinkByPath(desiredPath, options);
  if (existing?.originalURL === longUrl && (existing.secureShortURL || existing.shortURL)) {
    return existing;
  }

  const body = {
    domain: options.shortioDomain,
    originalURL: longUrl,
    path: existing ? undefined : desiredPath,
    title: `Referenced ${uuid}`,
    allowDuplicates: false,
  };

  return shortioFetch('/links', options, { method: 'POST', body });
}

async function resolveShortUrl(longUrl, uuid, options, shortioCache, stats) {
  const cached = shortioCache.links[longUrl];
  if (cached?.shortURL) return cached.shortURL;

  if (!options.shortio || !options.shortioApiKey) return longUrl;

  if (!options.write) {
    stats.shortioPending += 1;
    return longUrl;
  }

  const link = await createShortioLink(longUrl, uuid, options);
  const shortURL = link.secureShortURL || link.shortURL;
  if (!shortURL) throw new Error(`Short.io did not return a short URL for ${longUrl}`);

  shortioCache.links[longUrl] = {
    uuid,
    shortURL,
    path: link.path || '',
    id: link.id || link.idString || '',
    domain: options.shortioDomain,
    updatedAt: new Date().toISOString(),
  };
  stats.shortioCreated += 1;
  return shortURL;
}

async function resolveUrlRefs(text, options, shortioCache) {
  if (!options.resolveUrlRefs) {
    return { text, changed: false, resolved: 0, shortioCreated: 0, shortioPending: 0 };
  }

  const stats = { resolved: 0, shortioCreated: 0, shortioPending: 0 };
  const replacements = new Map();
  for (const match of text.matchAll(URL_REF_PATTERN)) {
    const token = match[0];
    const uuid = match[1].toLowerCase();
    if (replacements.has(token)) continue;
    const longUrl = uuidToPublishUrl(uuid, options);
    replacements.set(token, await resolveShortUrl(longUrl, uuid, options, shortioCache, stats));
  }

  if (!replacements.size) {
    return { text, changed: false, resolved: 0, shortioCreated: stats.shortioCreated, shortioPending: stats.shortioPending };
  }

  let updated = text;
  for (const [token, replacement] of replacements.entries()) {
    updated = updated.split(token).join(replacement);
    stats.resolved += 1;
  }

  return { text: updated, changed: updated !== text, ...stats };
}

function firstHttpUrlInText(value) {
  const text = decodeXmlEntities(String(value || ''));
  const match = text.match(/https?:\/\/[^\s"'<>]+/i);
  return match ? match[0].replace(/[),.;]+$/, '') : '';
}

function firstBareUuidInText(value) {
  const text = decodeXmlEntities(String(value || ''));
  const match = text.match(BARE_UUID_PATTERN);
  return match ? match[1].toLowerCase() : '';
}

function referencedMarkdownFileExists(uuid, options) {
  const file = path.join(options.root, 'markdown', 'referenced', `${uuid}.md`);
  return fs.existsSync(file);
}

function uuidFromPublishReferencedUrl(url, options) {
  const escapedBase = escapedRegExp(options.uuidUrlBase);
  const match = String(url || '').match(new RegExp(`^${escapedBase}([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:$|[?#])`, 'i'));
  return match ? match[1].toLowerCase() : '';
}

async function hrefFromEncodedHiddenGraph(encoded, options, shortioCache, stats) {
  let decoded = decodeXmlEntities(String(encoded || ''));
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    return '';
  }

  URL_REF_PATTERN.lastIndex = 0;
  const refMatch = URL_REF_PATTERN.exec(decoded);
  URL_REF_PATTERN.lastIndex = 0;
  if (refMatch) {
    const uuid = refMatch[1].toLowerCase();
    const longUrl = uuidToPublishUrl(uuid, options);
    return resolveShortUrl(longUrl, uuid, options, shortioCache, stats);
  }

  const httpUrl = firstHttpUrlInText(decoded);
  if (!httpUrl) return '';

  const uuid = uuidFromPublishReferencedUrl(httpUrl, options);
  if (uuid) return resolveShortUrl(httpUrl, uuid, options, shortioCache, stats);
  return httpUrl;
}

async function resolveVisibleBareUuidTextRefs(text, options, shortioCache) {
  const stats = { resolved: 0, shortioCreated: 0, shortioPending: 0 };
  const replacements = new Map();
  const pattern = new RegExp(`(>|&(?:amp;)?gt;)(${UUID_PATTERN_SOURCE})(<|&(?:amp;)?lt;)`, 'gi');
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const uuid = match[2].toLowerCase();
    if (!referencedMarkdownFileExists(uuid, options)) continue;
    const longUrl = uuidToPublishUrl(uuid, options);
    const href = await resolveShortUrl(longUrl, uuid, options, shortioCache, stats);
    replacements.set(match[0], `${match[1]}${escapeXmlAttribute(href)}${match[3]}`);
    stats.resolved += 1;
  }

  if (!replacements.size) return { text, changed: false, ...stats };
  let updated = text;
  for (const [token, replacement] of replacements.entries()) {
    updated = updated.split(token).join(replacement);
  }
  return { text: updated, changed: updated !== text, ...stats };
}

function removeUrlPrefixBeforeShortUrls(text) {
  const rawFontPrefix = /<font\b[^>]*>\s*<span\b[^>]*>\s*url:\s*<\/span>\s*<\/font>(?=<span\b[^>]*>https:\/\/[^<]*short\.gy\/)/gi;
  const rawSpanPrefix = /<span\b[^>]*>\s*url:\s*<\/span>(?=<span\b[^>]*>https:\/\/[^<]*short\.gy\/)/gi;
  const escapedFontPrefix = /&amp;lt;font\b(?:(?!&amp;gt;)[\s\S])*&amp;gt;\s*&amp;lt;span\b(?:(?!&amp;gt;)[\s\S])*&amp;gt;\s*url:\s*&amp;lt;\/span&amp;gt;\s*&amp;lt;\/font&amp;gt;(?=&amp;lt;span\b(?:(?!&amp;gt;)[\s\S])*&amp;gt;https:\/\/(?:(?!&amp;lt;\/span)[\s\S])*short\.gy\/)/gi;
  const escapedSpanPrefix = /&amp;lt;span\b(?:(?!&amp;gt;)[\s\S])*&amp;gt;\s*url:\s*&amp;lt;\/span&amp;gt;(?=&amp;lt;span\b(?:(?!&amp;gt;)[\s\S])*&amp;gt;https:\/\/(?:(?!&amp;lt;\/span)[\s\S])*short\.gy\/)/gi;
  let removed = 0;
  let updated = text;
  for (const pattern of [rawFontPrefix, rawSpanPrefix, escapedFontPrefix, escapedSpanPrefix]) {
    updated = updated.replace(pattern, () => {
      removed += 1;
      return '';
    });
  }
  return { text: updated, changed: updated !== text, resolved: removed, shortioCreated: 0, shortioPending: 0 };
}

async function resolveHiddenUrlArtifacts(text, options, shortioCache) {
  const stats = { resolved: 0, shortioCreated: 0, shortioPending: 0 };
  const replacements = [];
  const rawPattern = /(<span\b[^>]*>)url:<\/span><span\b[^>]*(?:font-size:\s*0px|color:\s*rgba\(0,\s*0,\s*0,\s*0\))[^>]*>(%3CmxGraphModel[\s\S]*?)<\/span>/gi;
  const escapedPattern = /(&amp;lt;span\b(?:(?!&amp;gt;)[\s\S])*&amp;gt;)url:&amp;lt;\/span&amp;gt;&amp;lt;span\b(?:(?!&amp;gt;)[\s\S])*?(?:font-size:\s*0px|color:\s*rgba\(0,\s*0,\s*0,\s*0\))(?:(?!&amp;gt;)[\s\S])*?&amp;gt;(%3CmxGraphModel[\s\S]*?)&amp;lt;\/span&amp;gt;/gi;
  const rawShortThenUuidPattern = new RegExp(`(<span\\b[^>]*>)https://[^<\\s"']*short\\.gy/[^<\\s"']*<\\/span><span\\b[^>]*>(${UUID_PATTERN_SOURCE})<\\/span>`, 'gi');
  const escapedShortThenUuidPattern = new RegExp(`(&amp;lt;span\\b(?:(?!&amp;gt;)[\\s\\S])*&amp;gt;)https://(?:(?!&amp;lt;\\/span)[\\s\\S])*?short\\.gy/(?:(?!&amp;lt;\\/span)[\\s\\S])*?&amp;lt;\\/span&amp;gt;&amp;lt;span\\b(?:(?!&amp;gt;)[\\s\\S])*&amp;gt;(${UUID_PATTERN_SOURCE})&amp;lt;\\/span&amp;gt;`, 'gi');

  for (const pattern of [rawPattern, escapedPattern]) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const href = await hrefFromEncodedHiddenGraph(match[2], options, shortioCache, stats);
      if (!href) continue;
      const isEscaped = pattern === escapedPattern;
      replacements.push({
        start: match.index,
        end: match.index + match[0].length,
        value: isEscaped
          ? `${match[1]}${escapeXmlAttribute(href)}&amp;lt;/span&amp;gt;`
          : `${match[1]}${escapeXmlAttribute(href)}</span>`,
      });
      stats.resolved += 1;
    }
  }

  for (const pattern of [rawShortThenUuidPattern, escapedShortThenUuidPattern]) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const uuid = match[2].toLowerCase();
      if (!referencedMarkdownFileExists(uuid, options)) continue;
      const longUrl = uuidToPublishUrl(uuid, options);
      const href = await resolveShortUrl(longUrl, uuid, options, shortioCache, stats);
      const isEscaped = pattern === escapedShortThenUuidPattern;
      replacements.push({
        start: match.index,
        end: match.index + match[0].length,
        value: isEscaped
          ? `${match[1]}${escapeXmlAttribute(href)}&amp;lt;/span&amp;gt;`
          : `${match[1]}${escapeXmlAttribute(href)}</span>`,
      });
      stats.resolved += 1;
    }
  }

  if (!replacements.length) return { text, changed: false, ...stats };
  replacements.sort((a, b) => b.start - a.start);
  let updated = text;
  for (const replacement of replacements) {
    updated = updated.slice(0, replacement.start) + replacement.value + updated.slice(replacement.end);
  }
  return { text: updated, changed: updated !== text, ...stats };
}

function firstUrlRefInText(value, options) {
  URL_REF_PATTERN.lastIndex = 0;
  const match = URL_REF_PATTERN.exec(decodeXmlEntities(String(value || '')));
  URL_REF_PATTERN.lastIndex = 0;
  return match ? uuidToPublishUrl(match[1], options) : '';
}

function isExternalHref(href) {
  return /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href);
}

function encodeUrlPathPreservingSlashes(value) {
  return value
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
    .replace(/%23/g, '#');
}

function normalizeHref(rawHref, svgFile, options) {
  let href = firstSemicolonValue(decodeAttribute(rawHref));
  if (!href) return '';

  const urlRefHref = firstUrlRefInText(href, options);
  if (urlRefHref) return urlRefHref;

  if (options.stripMd) {
    href = href.replace(/\.md(?:#.*)?$/i, (match) => match.replace(/\.md/i, ''));
  }

  if (isExternalHref(href)) return href;

  // Treat project-root-style paths from markdownRefs/data-refs as paths relative
  // to the root we are scanning. Convert them to something clickable from the
  // SVG file's own directory, unless a publishing base URL is supplied.
  const rootRelative = href.replace(/^\.\//, '');

  if (options.baseUrl) {
    return options.baseUrl + encodeUrlPathPreservingSlashes(rootRelative);
  }

  const targetAbs = path.resolve(options.root, rootRelative);
  const fromDir = path.dirname(svgFile);
  let relative = path.relative(fromDir, targetAbs).split(path.sep).join('/');
  if (!relative.startsWith('.')) relative = `./${relative}`;
  return encodeUrlPathPreservingSlashes(relative);
}

function getSvgStartTag(text) {
  const match = text.match(/<svg\b[^>]*>/i);
  return match ? { tag: match[0], start: match.index, end: match.index + match[0].length } : null;
}

function getContentAttribute(text) {
  const svg = getSvgStartTag(text);
  if (!svg) return '';
  const match = svg.tag.match(/\scontent=(['"])([\s\S]*?)\1/i);
  return match ? decodeXmlEntities(match[2]) : '';
}

function attrsToMap(tag) {
  const attrs = new Map();
  const attrPattern = /([:\w.-]+)\s*=\s*(['"])([\s\S]*?)\2/g;
  let match;
  while ((match = attrPattern.exec(tag)) !== null) {
    attrs.set(match[1], decodeAttribute(match[3]));
  }
  return attrs;
}

function addLink(linkMap, cellId, href) {
  if (!cellId || !href) return;
  if (!linkMap.has(cellId)) linkMap.set(cellId, href);
}

function firstUrlInText(value, options) {
  const text = decodeXmlEntities(String(value || ''));
  const match = text.match(/https?:\/\/[^\s"'<>]+/i);
  if (match) return match[0].replace(/[),.;]+$/, '');
  const urlRef = firstUrlRefInText(text, options);
  if (urlRef) return urlRef;
  const uuid = firstBareUuidInText(text);
  return uuid && referencedMarkdownFileExists(uuid, options) ? uuidToPublishUrl(uuid, options) : '';
}

function collectLinksFromEmbeddedMxfile(text, svgFile, options) {
  const mxfile = getContentAttribute(text);
  const linkMap = new Map();
  if (!mxfile) return linkMap;

  // UserObject is how draw.io often stores a link around an mxCell.
  const userObjectPattern = /<UserObject\b[^>]*>/gi;
  let match;
  while ((match = userObjectPattern.exec(mxfile)) !== null) {
    const attrs = attrsToMap(match[0]);
    const id = attrs.get('id');
    const link = attrs.get('link') || attrs.get('href') || attrs.get('url') || firstUrlInText(attrs.get('label') || attrs.get('value'), options);
    addLink(linkMap, id, normalizeHref(link, svgFile, options));
  }

  const mxCellPattern = /<mxCell\b[^>]*>/gi;
  while ((match = mxCellPattern.exec(mxfile)) !== null) {
    const attrs = attrsToMap(match[0]);
    const id = attrs.get('id');
    const link = attrs.get('link') || attrs.get('href') || attrs.get('url') || attrs.get('markdownRefs') || firstUrlInText(attrs.get('value'), options);
    addLink(linkMap, id, normalizeHref(link, svgFile, options));
  }

  return linkMap;
}

function collectRenderedDataRefs(text, svgFile, options) {
  const linkMap = new Map();
  const groupPattern = /<g\b[^>]*(?:\bid|\bdata-cell-id)=['"][^'"]+['"][^>]*\bdata-refs=(['"])([\s\S]*?)\1[^>]*>/gi;
  let match;
  while ((match = groupPattern.exec(text)) !== null) {
    const tag = match[0];
    const attrs = attrsToMap(tag);
    const id = attrs.get('id') || attrs.get('data-cell-id');
    const refs = attrs.get('data-refs');
    addLink(linkMap, id, normalizeHref(refs, svgFile, options));
  }
  return linkMap;
}

function mergeMaps(...maps) {
  const merged = new Map();
  for (const map of maps) {
    for (const [key, value] of map.entries()) {
      if (!merged.has(key)) merged.set(key, value);
    }
  }
  return merged;
}

function parseTagName(text, index) {
  const match = text.slice(index).match(/^<\/?\s*([a-zA-Z][\w:.-]*)\b/);
  return match ? match[1].toLowerCase() : '';
}

function isClosingTagAt(text, index, tagName) {
  const slice = text.slice(index, index + tagName.length + 3).toLowerCase();
  return slice.startsWith(`</${tagName}`);
}

function isOpeningTagAt(text, index, tagName) {
  if (text[index] !== '<') return false;
  if (text[index + 1] === '/' || text[index + 1] === '!' || text[index + 1] === '?') return false;
  return parseTagName(text, index) === tagName;
}

function findTagEnd(text, index) {
  let quote = '';
  for (let i = index; i < text.length; i += 1) {
    const char = text[i];
    if (quote) {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '>') {
      return i;
    }
  }
  return -1;
}

function isSelfClosingTag(tagText) {
  return /\/\s*>$/.test(tagText);
}

function findBalancedElementEnd(text, startIndex, tagName) {
  let depth = 0;
  let cursor = startIndex;

  while (cursor < text.length) {
    const next = text.indexOf('<', cursor);
    if (next === -1) return -1;

    if (isOpeningTagAt(text, next, tagName)) {
      const tagEnd = findTagEnd(text, next);
      if (tagEnd === -1) return -1;
      const tagText = text.slice(next, tagEnd + 1);
      if (!isSelfClosingTag(tagText)) depth += 1;
      cursor = tagEnd + 1;
      continue;
    }

    if (isClosingTagAt(text, next, tagName)) {
      const tagEnd = findTagEnd(text, next);
      if (tagEnd === -1) return -1;
      depth -= 1;
      cursor = tagEnd + 1;
      if (depth === 0) return cursor;
      continue;
    }

    const tagEnd = findTagEnd(text, next);
    cursor = tagEnd === -1 ? text.length : tagEnd + 1;
  }

  return -1;
}

function findGroupSpansById(text) {
  const spans = new Map();
  const groupPattern = /<g\b[^>]*(?:\bid|\bdata-cell-id)=['"][^'"]+['"][^>]*>/gi;
  let match;

  while ((match = groupPattern.exec(text)) !== null) {
    const tag = match[0];
    const attrs = attrsToMap(tag);
    const id = attrs.get('id') || attrs.get('data-cell-id');
    if (!id || spans.has(id)) continue;

    const start = match.index;
    const end = findBalancedElementEnd(text, start, 'g');
    if (end === -1) continue;
    spans.set(id, { start, end, tag });
  }

  return spans;
}

function alreadyWrappedWithLink(text, span) {
  const before = text.slice(0, span.start);
  const lastAnchorOpen = before.search(/<a\b[^>]*(?:href|xlink:href)=/gi) === -1
    ? -1
    : Math.max(...Array.from(before.matchAll(/<a\b[^>]*(?:href|xlink:href)=/gi), (match) => match.index));
  const lastAnchorClose = before.toLowerCase().lastIndexOf('</a>');
  if (lastAnchorOpen > lastAnchorClose) return true;

  const afterOpen = text.slice(span.start, Math.min(text.length, span.start + 500));
  return /^<g\b[^>]*>\s*<a\b[^>]*(?:href|xlink:href)=/i.test(afterOpen);
}

function escapedRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function numberValue(value) {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : null;
}

function attrValue(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, 'i'));
  return match ? decodeAttribute(match[2]) : '';
}

function boxFromRect(tag) {
  const x = numberValue(attrValue(tag, 'x')) || 0;
  const y = numberValue(attrValue(tag, 'y')) || 0;
  const width = numberValue(attrValue(tag, 'width'));
  const height = numberValue(attrValue(tag, 'height'));
  return width && height ? { x, y, width, height } : null;
}

function boxFromEllipse(tag) {
  const cx = numberValue(attrValue(tag, 'cx'));
  const cy = numberValue(attrValue(tag, 'cy'));
  const rx = numberValue(attrValue(tag, 'rx'));
  const ry = numberValue(attrValue(tag, 'ry'));
  return cx !== null && cy !== null && rx && ry ? { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 } : null;
}

function boxFromPoints(points) {
  const values = String(points || '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];
  if (values.length < 4) return null;
  const xs = [];
  const ys = [];
  for (let index = 0; index + 1 < values.length; index += 2) {
    xs.push(values[index]);
    ys.push(values[index + 1]);
  }
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

function boxFromPath(tag) {
  return boxFromPoints(attrValue(tag, 'd'));
}

function unionBoxes(boxes) {
  if (!boxes.length) return null;
  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

function visualBoxForGroup(groupSvg) {
  const boxes = [];
  const tagPattern = /<(rect|ellipse|polygon|path)\b[^>]*>/gi;
  let match;
  while ((match = tagPattern.exec(groupSvg)) !== null) {
    const tagName = match[1].toLowerCase();
    const tag = match[0];
    let box = null;
    if (tagName === 'rect') box = boxFromRect(tag);
    else if (tagName === 'ellipse') box = boxFromEllipse(tag);
    else if (tagName === 'polygon') box = boxFromPoints(attrValue(tag, 'points'));
    else if (tagName === 'path') box = boxFromPath(tag);
    if (box && box.width > 1 && box.height > 1) boxes.push(box);
  }
  return unionBoxes(boxes);
}

function linkOverlay(id, href, box) {
  const escapedHref = escapeXmlAttribute(href);
  const escapedId = escapeXmlAttribute(id);
  const padding = 4;
  const x = Number.isFinite(box.x) ? box.x - padding : 0;
  const y = Number.isFinite(box.y) ? box.y - padding : 0;
  const width = Number.isFinite(box.width) ? box.width + padding * 2 : 1;
  const height = Number.isFinite(box.height) ? box.height + padding * 2 : 1;
  return `<a class="pi-drawio-link" data-cell-id="${escapedId}" href="${escapedHref}" xlink:href="${escapedHref}" target="_blank" rel="noopener noreferrer"><title>${escapedHref}</title><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#ffffff" opacity="0" pointer-events="all"/></a>`;
}

function ensureSvgXlinkNamespace(text) {
  const svg = getSvgStartTag(text);
  if (!svg || /\sxmlns:xlink\s*=/.test(svg.tag)) return text;
  const updatedTag = svg.tag.replace(/<svg\b/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  return text.slice(0, svg.start) + updatedTag + text.slice(svg.end);
}

function parseViewBox(viewBox) {
  const parts = String(viewBox || '').trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isFinite(part))) return null;
  return { x: parts[0], y: parts[1], width: parts[2], height: parts[3] };
}

function formatNumber(value, digits = 4) {
  return Number(value).toFixed(digits).replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}

function cachebusterTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

function localFrontmatterTimestamp(date = new Date()) {
  const pad = (value) => String(Math.abs(value)).padStart(2, '0');
  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const hours = Math.trunc(Math.abs(offsetMinutes) / 60);
  const minutes = Math.abs(offsetMinutes) % 60;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00${sign}${pad(hours)}:${pad(minutes)}`;
}

function linkLabelForHref(href) {
  const url = String(href || '');
  if (/gmux-path\/?$/i.test(url)) return 'Open The /gmux Path Problem';
  const refMatch = url.match(/\/ref-([0-9a-f]{8})(?:$|[/?#])/i);
  if (refMatch) return `Open referenced note ${refMatch[1].toLowerCase()}`;
  return `Open ${url}`;
}

function extractSvgLinkOverlays(text) {
  const svg = getSvgStartTag(text);
  if (!svg) return { view: null, overlays: [] };
  const view = parseViewBox(attrValue(svg.tag, 'viewBox'));
  if (!view) return { view: null, overlays: [] };

  const overlays = [];
  const anchorPattern = /<a\b[^>]*class=["'][^"']*pi-drawio-link[^"']*["'][^>]*>[\s\S]*?<\/a>/gi;
  let match;
  while ((match = anchorPattern.exec(text)) !== null) {
    const anchor = match[0];
    const anchorStart = anchor.match(/<a\b[^>]*>/i)?.[0] || '';
    const rect = anchor.match(/<rect\b[^>]*>/i)?.[0] || '';
    if (!anchorStart || !rect) continue;
    const href = attrValue(anchorStart, 'href') || attrValue(anchorStart, 'xlink:href');
    const x = numberValue(attrValue(rect, 'x'));
    const y = numberValue(attrValue(rect, 'y'));
    const width = numberValue(attrValue(rect, 'width'));
    const height = numberValue(attrValue(rect, 'height'));
    if (!href || x === null || y === null || width === null || height === null) continue;
    overlays.push({
      href,
      label: linkLabelForHref(href),
      left: ((x - view.x) / view.width) * 100,
      top: ((y - view.y) / view.height) * 100,
      width: (width / view.width) * 100,
      height: (height / view.height) * 100,
    });
  }

  return { view, overlays };
}

function walkMarkdownFiles(root) {
  const results = [];
  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (entry.isFile() && entry.name.endsWith('.md')) results.push(fullPath);
    }
  }
  walk(root);
  return results.sort();
}

function findMarkdownIndexFilesForSvg(svgFile, options) {
  const rel = path.relative(options.root, svgFile).split(path.sep).join('/');
  const basename = path.basename(svgFile);
  return walkMarkdownFiles(path.join(options.root, 'indexes')).filter((file) => {
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch {
      return false;
    }
    const block = text.match(/<div\b[^>]*class=["'][^"']*pi-clickable-drawio-map[^"']*["'][\s\S]*?<\/div>/i)?.[0] || '';
    return block.includes('pi-clickable-drawio-map') && (block.includes(rel) || block.includes(basename));
  });
}

function updateUpdatedAtFrontmatter(text, timestamp) {
  if (/^---\n[\s\S]*?\n---\n/.test(text) && /^---\n[\s\S]*?^updated_at:/m.test(text)) {
    return text.replace(/(^updated_at:\s*).+$/m, `$1${timestamp}`);
  }
  return text;
}

function buildIndexOverlayBlock(existingBlock, svgFile, svgText, svgChanged) {
  const { view, overlays } = extractSvgLinkOverlays(svgText);
  if (!view || overlays.length === 0) return null;

  const existingImg = existingBlock.match(/<img\b[^>]*>/i)?.[0] || '';
  const src = attrValue(existingImg, 'src');
  if (!src) return null;
  const alt = attrValue(existingImg, 'alt') || 'Draw.io SVG map';
  const baseSrc = src.replace(/\?v=[^"'\s]+/, '');
  const existingVersion = src.match(/\?v=([^"'\s]+)/)?.[1] || '';
  const version = svgChanged || !existingVersion ? cachebusterTimestamp() : existingVersion;
  const imgSrc = `${baseSrc}?v=${version}`;
  const aspectRatio = `${formatNumber(view.width, 3)}/${formatNumber(view.height, 3)}`;

  const lines = [
    `<div class="pi-clickable-drawio-map" style="position:relative;width:100%;aspect-ratio:${aspectRatio};line-height:0;background:transparent;">`,
    `  <img src="${escapeXmlAttribute(imgSrc)}" alt="${escapeXmlAttribute(alt)}" style="display:block;width:100%;height:100%;object-fit:contain;border:0;background:transparent;" />`,
  ];

  for (const overlay of overlays) {
    const href = escapeXmlAttribute(overlay.href);
    const label = escapeXmlAttribute(overlay.label);
    const style = [
      `position:absolute`,
      `left:${formatNumber(overlay.left)}%`,
      `top:${formatNumber(overlay.top)}%`,
      `width:${formatNumber(overlay.width)}%`,
      `height:${formatNumber(overlay.height)}%`,
      `display:block`,
      `background:transparent`,
    ].join(';');
    lines.push(`  <a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}" style="${style};"></a>`);
  }
  lines.push('</div>');
  return lines.join('\n');
}

function updateIndexOverlaysForSvg(svgFile, svgText, options, svgChanged) {
  if (!options.updateIndexOverlays) return [];
  const indexFiles = findMarkdownIndexFilesForSvg(svgFile, options);
  const results = [];

  for (const indexFile of indexFiles) {
    const original = fs.readFileSync(indexFile, 'utf8');
    const blockPattern = /<div\b[^>]*class=["'][^"']*pi-clickable-drawio-map[^"']*["'][\s\S]*?<\/div>/i;
    const match = original.match(blockPattern);
    if (!match) continue;
    const updatedBlock = buildIndexOverlayBlock(match[0], svgFile, svgText, svgChanged);
    if (!updatedBlock) continue;
    let updated = original.slice(0, match.index) + updatedBlock + original.slice(match.index + match[0].length);
    if (updated !== original) updated = updateUpdatedAtFrontmatter(updated, localFrontmatterTimestamp());
    results.push({ file: indexFile, text: updated, changed: updated !== original });
  }
  return results;
}

function stripExistingOverlaysForLinkedIds(text, links) {
  let updated = text;
  for (const id of links.keys()) {
    const escapedId = escapedRegExp(escapeXmlAttribute(id));
    const pattern = new RegExp(`<a\\b(?=[^>]*class=["'][^"']*pi-drawio-link[^"']*["'])(?=[^>]*data-cell-id=["']${escapedId}["'])[^>]*>[\\s\\S]*?<\\/a>`, 'gi');
    updated = updated.replace(pattern, '');
  }
  return updated;
}

function injectLinks(text, svgFile, options) {
  const embeddedLinks = collectLinksFromEmbeddedMxfile(text, svgFile, options);
  const renderedLinks = collectRenderedDataRefs(text, svgFile, options);
  const links = mergeMaps(renderedLinks, embeddedLinks);
  if (links.size === 0) {
    return { text, changed: false, injected: 0, candidates: 0 };
  }

  const workingText = stripExistingOverlaysForLinkedIds(text, links);
  const spans = findGroupSpansById(workingText);
  const replacements = [];
  const replacedSpans = new Set();

  for (const [id, href] of links.entries()) {
    const span = spans.get(id) || spans.get(`node-${id}`);
    if (!span || !href) continue;

    const spanKey = `${span.start}:${span.end}`;
    if (replacedSpans.has(spanKey)) continue;
    if (alreadyWrappedWithLink(workingText, span)) continue;

    const groupSvg = workingText.slice(span.start, span.end);
    const box = visualBoxForGroup(groupSvg);
    if (!box) continue;

    replacements.push({
      start: span.end,
      end: span.end,
      value: linkOverlay(id, href, box),
    });
    replacedSpans.add(spanKey);
  }

  if (replacements.length === 0) {
    return { text: workingText, changed: workingText !== text, injected: 0, candidates: links.size };
  }

  replacements.sort((a, b) => b.start - a.start);
  let updated = workingText;
  for (const replacement of replacements) {
    updated = updated.slice(0, replacement.start) + replacement.value + updated.slice(replacement.end);
  }
  updated = ensureSvgXlinkNamespace(updated);

  return { text: updated, changed: updated !== text, injected: replacements.length, candidates: links.size };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const env = { ...loadEnvFile(findEnvFile(options)), ...process.env };
  options.shortioApiKey = env.SHORTIO_API_KEY || env.SHORT_IO_API_KEY || env.SHORTIO_TOKEN || '';
  if (options.shortio === 'auto') options.shortio = Boolean(options.shortioApiKey);

  const shortioCache = createShortioCache(options.shortioCache);
  const cacheBefore = JSON.stringify(shortioCache);
  const files = walkDrawioSvgs(options.root, options.followSymlinks);
  let changedFiles = 0;
  let injectedTotal = 0;
  let resolvedTotal = 0;
  let shortioPendingTotal = 0;
  let changedIndexFiles = 0;

  if (files.length === 0) {
    console.log(`No .drawio.svg files found under ${options.root}`);
    return;
  }

  for (const file of files) {
    const original = fs.readFileSync(file, 'utf8');
    const urlRefs = await resolveUrlRefs(original, options, shortioCache);
    const hiddenUrlArtifacts = await resolveHiddenUrlArtifacts(urlRefs.text, options, shortioCache);
    const bareUuidTextRefs = await resolveVisibleBareUuidTextRefs(hiddenUrlArtifacts.text, options, shortioCache);
    const urlPrefixArtifacts = removeUrlPrefixBeforeShortUrls(bareUuidTextRefs.text);
    const result = injectLinks(urlPrefixArtifacts.text, file, options);
    const finalText = result.text;
    const rel = path.relative(options.root, file) || file;
    const changed = finalText !== original;
    const shortioCreated = urlRefs.shortioCreated + hiddenUrlArtifacts.shortioCreated + bareUuidTextRefs.shortioCreated + urlPrefixArtifacts.shortioCreated;
    const shortioPending = urlRefs.shortioPending + hiddenUrlArtifacts.shortioPending + bareUuidTextRefs.shortioPending + urlPrefixArtifacts.shortioPending;
    const details = [
      `${result.injected} link${result.injected === 1 ? '' : 's'}`,
      `${urlRefs.resolved} url-ref${urlRefs.resolved === 1 ? '' : 's'}`,
    ];
    if (hiddenUrlArtifacts.resolved) details.push(`${hiddenUrlArtifacts.resolved} hidden-url artifact${hiddenUrlArtifacts.resolved === 1 ? '' : 's'}`);
    if (bareUuidTextRefs.resolved) details.push(`${bareUuidTextRefs.resolved} bare-uuid text ref${bareUuidTextRefs.resolved === 1 ? '' : 's'}`);
    if (urlPrefixArtifacts.resolved) details.push(`${urlPrefixArtifacts.resolved} url-prefix artifact${urlPrefixArtifacts.resolved === 1 ? '' : 's'}`);
    if (shortioCreated) details.push(`${shortioCreated} short.io created`);
    if (shortioPending) details.push(`${shortioPending} short.io pending`);

    if (changed) {
      changedFiles += 1;
      injectedTotal += result.injected;
      resolvedTotal += urlRefs.resolved;
      shortioPendingTotal += shortioPending;
      if (options.write) {
        fs.writeFileSync(file, finalText, 'utf8');
        console.log(`updated ${rel} (${details.join(', ')})`);
      } else {
        console.log(`would update ${rel} (${details.join(', ')})`);
      }
    } else {
      console.log(`ok ${rel} (${result.candidates} candidate${result.candidates === 1 ? '' : 's'}, no changes)`);
    }

    const indexUpdates = updateIndexOverlaysForSvg(file, finalText, options, changed);
    for (const indexUpdate of indexUpdates) {
      if (!indexUpdate.changed) continue;
      changedIndexFiles += 1;
      const indexRel = path.relative(options.root, indexUpdate.file) || indexUpdate.file;
      if (options.write) {
        fs.writeFileSync(indexUpdate.file, indexUpdate.text, 'utf8');
        console.log(`updated ${indexRel} (index overlays)`);
      } else {
        console.log(`would update ${indexRel} (index overlays)`);
      }
    }
  }

  if (options.write && JSON.stringify(shortioCache) !== cacheBefore) {
    writeJsonFile(options.shortioCache, shortioCache);
    console.log(`updated ${path.relative(options.root, options.shortioCache) || options.shortioCache}`);
  }

  if (options.check && (changedFiles > 0 || changedIndexFiles > 0)) {
    const parts = [];
    if (injectedTotal) parts.push(`${injectedTotal} link${injectedTotal === 1 ? '' : 's'}`);
    if (resolvedTotal) parts.push(`${resolvedTotal} url-ref${resolvedTotal === 1 ? '' : 's'}`);
    if (changedIndexFiles) parts.push(`${changedIndexFiles} index overlay file${changedIndexFiles === 1 ? '' : 's'}`);
    if (shortioPendingTotal) parts.push(`${shortioPendingTotal} Short.io link${shortioPendingTotal === 1 ? '' : 's'} pending creation`);
    const totalChanged = changedFiles + changedIndexFiles;
    console.error(`${totalChanged} file${totalChanged === 1 ? '' : 's'} need updates (${parts.join(', ') || 'changes'}).`);
    process.exit(1);
  }

  if (!options.write && !options.check) {
    const totalChanged = changedFiles + changedIndexFiles;
    console.log(`Dry run only. Re-run with --write to update ${totalChanged} file${totalChanged === 1 ? '' : 's'}.`);
  }
}

main().catch((error) => {
  console.error(error?.stack || error?.message || String(error));
  process.exit(1);
});
