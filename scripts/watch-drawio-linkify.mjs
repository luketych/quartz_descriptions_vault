#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const QUARTZ_ROOT = path.resolve(SCRIPT_DIR, "..")
const DEFAULT_PUBLIC_DIR = path.join(QUARTZ_ROOT, "public")
const DEFAULT_SOURCE_DIR = path.resolve(QUARTZ_ROOT, "..", "obsidian_sync")
const PATCHER = path.join(SCRIPT_DIR, "linkify-drawio-quartz.mjs")
const DEFAULT_INTERVAL_MS = 2_000
const DEFAULT_DEBOUNCE_MS = 1_500

const ignoredNames = new Set([".git", ".obsidian", ".pi", ".entire", "node_modules", ".quartz", ".quartz-cache"])

function usage(code = 0) {
  console.log(`Usage: node scripts/watch-drawio-linkify.mjs [options]

Quartz-only watcher. It watches source Draw.io SVGs and Quartz public output,
then patches Quartz public HTML/SVG URLs/overlays so Draw.io links point at
local Quartz pages/assets and clickable diagram cells stay clickable.
It does not modify ../obsidian_sync.

Options:
  --source DIR       Source directory to watch. Default: ../obsidian_sync
  --public DIR       Quartz public output directory. Default: public
  --interval MS      Poll interval. Default: ${DEFAULT_INTERVAL_MS}
  --debounce MS      Debounce before patching. Default: ${DEFAULT_DEBOUNCE_MS}
  --run-on-start     Patch current public output once before watching
  --once             Patch current public output once and exit
  -h, --help         Show help
`)
  process.exit(code)
}

function parseArgs(argv) {
  const options = {
    sourceDir: DEFAULT_SOURCE_DIR,
    publicDir: DEFAULT_PUBLIC_DIR,
    intervalMs: DEFAULT_INTERVAL_MS,
    debounceMs: DEFAULT_DEBOUNCE_MS,
    runOnStart: false,
    once: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === "--source") options.sourceDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--source=")) options.sourceDir = path.resolve(arg.slice("--source=".length))
    else if (arg === "--public") options.publicDir = path.resolve(argv[++i] ?? "")
    else if (arg.startsWith("--public=")) options.publicDir = path.resolve(arg.slice("--public=".length))
    else if (arg === "--interval") options.intervalMs = Number(argv[++i])
    else if (arg.startsWith("--interval=")) options.intervalMs = Number(arg.slice("--interval=".length))
    else if (arg === "--debounce") options.debounceMs = Number(argv[++i])
    else if (arg.startsWith("--debounce=")) options.debounceMs = Number(arg.slice("--debounce=".length))
    else if (arg === "--run-on-start") options.runOnStart = true
    else if (arg === "--once") options.once = true
    else if (arg === "-h" || arg === "--help") usage(0)
    else {
      console.error(`Unknown option: ${arg}`)
      usage(1)
    }
  }

  if (!Number.isFinite(options.intervalMs) || options.intervalMs < 250) throw new Error("--interval must be >= 250")
  if (!Number.isFinite(options.debounceMs) || options.debounceMs < 0) throw new Error("--debounce must be >= 0")
  return options
}

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`)
}

function safeStat(file) {
  try { return fs.statSync(file) } catch { return null }
}

function safeRealpath(file) {
  try { return fs.realpathSync(file) } catch { return "" }
}

function walk(root, onFile) {
  if (!fs.existsSync(root)) return
  const seen = new Set()
  function visit(dir) {
    const real = safeRealpath(dir)
    if (!real || seen.has(real)) return
    seen.add(real)

    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      if (ignoredNames.has(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) visit(full)
      else if (entry.isSymbolicLink()) {
        const st = safeStat(full)
        if (!st) continue
        if (st.isDirectory()) visit(full)
        else if (st.isFile()) onFile(full)
      } else if (entry.isFile()) onFile(full)
    }
  }
  visit(root)
}

function snapshot(options) {
  const result = new Map()
  const add = (file) => {
    const st = safeStat(file)
    const real = safeRealpath(file) || file
    if (!st?.isFile()) return
    result.set(real, `${st.mtimeMs}:${st.size}`)
  }

  walk(options.sourceDir, (file) => {
    if (file.endsWith(".drawio.svg")) add(file)
  })
  walk(options.publicDir, (file) => {
    if (file.endsWith(".drawio.svg") || file.endsWith(".html")) add(file)
  })
  return result
}

function changed(prev, next) {
  if (prev.size !== next.size) return true
  for (const [file, sig] of next) if (prev.get(file) !== sig) return true
  return false
}

function runPatch(options, reason) {
  return new Promise((resolve) => {
    log(`Patching Quartz public Draw.io URLs (${reason})`)
    const child = spawn(process.execPath, [PATCHER, "--write", "--public", options.publicDir, "--source", options.sourceDir], {
      cwd: QUARTZ_ROOT,
      stdio: ["ignore", "pipe", "pipe"],
    })
    child.stdout.on("data", (chunk) => process.stdout.write(chunk))
    child.stderr.on("data", (chunk) => process.stderr.write(chunk))
    child.on("close", (code) => {
      log(code === 0 ? "Patch complete" : `Patch failed with exit ${code}`)
      resolve(code)
    })
    child.on("error", (error) => {
      console.error(error.stack || error.message)
      resolve(1)
    })
  })
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  log(`Source watch: ${options.sourceDir}`)
  log(`Public patch: ${options.publicDir}`)

  if (options.once || options.runOnStart) {
    const code = await runPatch(options, options.once ? "once" : "startup")
    if (options.once) process.exit(code)
  }

  let prev = snapshot(options)
  let timer = null
  let running = false

  const schedule = (reason) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(async () => {
      timer = null
      if (running) return schedule("queued")
      running = true
      await runPatch(options, reason)
      prev = snapshot(options)
      running = false
    }, options.debounceMs)
  }

  log(`Tracking ${prev.size} files`)
  setInterval(() => {
    const next = snapshot(options)
    if (!changed(prev, next)) return
    prev = next
    schedule("detected change")
  }, options.intervalMs)
}

main().catch((error) => {
  console.error(error.stack || error.message)
  process.exit(1)
})
