// @ts-nocheck - browser-only inline script for Draw.io SVG pan/zoom controls
const DRAWIO_ZOOM_MIN = 0.25
const DRAWIO_ZOOM_MAX = 8
const DRAWIO_ZOOM_STEP = 0.25
const DRAWIO_PAN_STEP = 25
let activeDrawioZoomHost = null
let drawioZoomKeyboardReady = false

function clampDrawioZoom(value) {
  return Math.max(DRAWIO_ZOOM_MIN, Math.min(DRAWIO_ZOOM_MAX, value))
}

function isDrawioImage(img) {
  const value = `${img.currentSrc || ""} ${img.src || ""} ${img.getAttribute("src") || ""} ${img.alt || ""}`
  return /\.drawio\.svg(?:$|[?#\s])/i.test(value)
}

function isInlineDrawioSvg(svg) {
  return svg.matches?.("svg.drawio-svg") || /<mxfile|&lt;mxfile/i.test(svg.getAttribute("content") || "")
}

function setActiveDrawioZoomHost(host) {
  if (!host) return
  if (activeDrawioZoomHost === host) {
    host.__drawioZoomToolbar?.classList.add("is-active")
    return
  }

  activeDrawioZoomHost?.classList.remove("is-active")
  activeDrawioZoomHost?.__drawioZoomToolbar?.classList.remove("is-active")
  activeDrawioZoomHost = host
  activeDrawioZoomHost.classList.add("is-active")
  activeDrawioZoomHost.__drawioZoomToolbar?.classList.add("is-active")
}

function activeOrFirstDrawioZoomHost() {
  if (activeDrawioZoomHost && document.contains(activeDrawioZoomHost)) return activeDrawioZoomHost
  activeDrawioZoomHost = null
  return document.querySelector(".drawio-zoom-host")
}

function isTypingTarget(target) {
  const el = target instanceof Element ? target : null
  return Boolean(el?.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true']"))
}

function installDrawioZoomKeyboardShortcuts() {
  if (drawioZoomKeyboardReady) return
  drawioZoomKeyboardReady = true

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || isTypingTarget(event.target)) return
    const host = activeOrFirstDrawioZoomHost()
    const controls = host?.__drawioZoomControls
    if (!host || !controls) return

    let handled = true
    switch (event.key) {
      case "+":
      case "=":
        controls.zoomBy(DRAWIO_ZOOM_STEP)
        break
      case "-":
      case "_":
        controls.zoomBy(-DRAWIO_ZOOM_STEP)
        break
      case "0":
      case "Escape":
        controls.reset()
        break
      case "ArrowUp":
        controls.panBy(0, -DRAWIO_PAN_STEP)
        break
      case "ArrowDown":
        controls.panBy(0, DRAWIO_PAN_STEP)
        break
      case "ArrowLeft":
        controls.panBy(-DRAWIO_PAN_STEP, 0)
        break
      case "ArrowRight":
        controls.panBy(DRAWIO_PAN_STEP, 0)
        break
      default:
        handled = false
    }

    if (!handled) return
    event.preventDefault()
    event.stopPropagation()
    setActiveDrawioZoomHost(host)
  })
}

function wheelDeltaPixels(event, host) {
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? Math.max(host.clientHeight, 1) : 1
  return { x: event.deltaX * multiplier, y: event.deltaY * multiplier }
}

function makeDrawioZoomButton(label, title, onClick, extraClass = "") {
  const button = document.createElement("button")
  button.type = "button"
  button.className = `drawio-zoom-button${extraClass ? ` ${extraClass}` : ""}`
  button.textContent = label
  button.title = title
  button.setAttribute("aria-label", title)
  button.addEventListener("pointerdown", (event) => event.stopPropagation())
  button.addEventListener("click", (event) => {
    event.preventDefault()
    event.stopPropagation()
    onClick()
  })
  return button
}

function setupDrawioZoomHost(host, content) {
  if (!host || !content || host.dataset.drawioZoomReady === "true") return
  host.dataset.drawioZoomReady = "true"
  host.classList.add("drawio-zoom-host")
  content.classList.add("drawio-zoom-content")
  if (!host.hasAttribute("tabindex")) host.tabIndex = 0
  installDrawioZoomKeyboardShortcuts()

  // For clickable Draw.io maps, scale by changing the actual content box size
  // instead of using transform: scale(...). That keeps SVG text/vector rendering
  // sharp and keeps the transparent HTML link overlays in the same coordinate
  // system as the image. Plain standalone images/SVGs still use transform-scale
  // as a fallback because their viewport size is not fixed by an aspect-ratio box.
  const useLayoutScale = host.classList.contains("pi-clickable-drawio-map")

  const state = {
    scale: 1,
    x: 0,
    y: 0,
    dragging: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    startX: 0,
    startY: 0,
  }

  const toolbar = document.createElement("div")
  toolbar.className = "drawio-zoom-toolbar"
  toolbar.setAttribute("role", "group")
  toolbar.setAttribute("aria-label", "Draw.io diagram zoom and pan controls")
  toolbar.__drawioZoomHost = host
  host.__drawioZoomToolbar = toolbar

  const zoomRow = document.createElement("div")
  zoomRow.className = "drawio-zoom-row"

  const status = document.createElement("span")
  status.className = "drawio-zoom-status"
  status.setAttribute("aria-live", "polite")

  function apply() {
    state.scale = clampDrawioZoom(state.scale)
    if (Math.abs(state.scale - 1) < 0.001) {
      state.scale = 1
      state.x = 0
      state.y = 0
    }

    if (useLayoutScale) {
      content.style.width = `${state.scale * 100}%`
      content.style.height = `${state.scale * 100}%`
      content.style.transform = `translate(${state.x}px, ${state.y}px)`
    } else {
      content.style.width = ""
      content.style.height = ""
      content.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`
    }

    content.style.transformOrigin = "0 0"
    host.classList.toggle("is-zoomed", state.scale !== 1 || state.x !== 0 || state.y !== 0)
    status.textContent = `${Math.round(state.scale * 100)}%`
  }

  function zoomBy(delta) {
    setActiveDrawioZoomHost(host)
    state.scale = clampDrawioZoom(state.scale + delta)
    apply()
  }

  function panBy(dx, dy) {
    setActiveDrawioZoomHost(host)
    if (state.scale === 1) return
    state.x += dx
    state.y += dy
    apply()
  }

  function reset() {
    setActiveDrawioZoomHost(host)
    state.scale = 1
    state.x = 0
    state.y = 0
    apply()
  }

  host.__drawioZoomControls = { zoomBy, panBy, reset, state }

  zoomRow.append(
    makeDrawioZoomButton("−", "Zoom out (-)", () => zoomBy(-DRAWIO_ZOOM_STEP)),
    status,
    makeDrawioZoomButton("+", "Zoom in (+)", () => zoomBy(DRAWIO_ZOOM_STEP)),
    makeDrawioZoomButton("Reset", "Reset zoom and pan (0 or Escape)", reset, "drawio-zoom-reset"),
  )

  const panGrid = document.createElement("div")
  panGrid.className = "drawio-pan-grid"
  const spacerA = document.createElement("span")
  spacerA.className = "drawio-pan-spacer"
  const spacerB = document.createElement("span")
  spacerB.className = "drawio-pan-spacer"
  const spacerC = document.createElement("span")
  spacerC.className = "drawio-pan-spacer"
  const spacerD = document.createElement("span")
  spacerD.className = "drawio-pan-spacer"

  panGrid.append(
    spacerA,
    makeDrawioZoomButton("↑", `Pan diagram up ${DRAWIO_PAN_STEP} units (ArrowUp)`, () => panBy(0, -DRAWIO_PAN_STEP), "drawio-pan-button"),
    spacerB,
    makeDrawioZoomButton("←", `Pan diagram left ${DRAWIO_PAN_STEP} units (ArrowLeft)`, () => panBy(-DRAWIO_PAN_STEP, 0), "drawio-pan-button"),
    makeDrawioZoomButton("↓", `Pan diagram down ${DRAWIO_PAN_STEP} units (ArrowDown)`, () => panBy(0, DRAWIO_PAN_STEP), "drawio-pan-button"),
    makeDrawioZoomButton("→", `Pan diagram right ${DRAWIO_PAN_STEP} units (ArrowRight)`, () => panBy(DRAWIO_PAN_STEP, 0), "drawio-pan-button"),
    spacerC,
    spacerD,
  )

  const hint = document.createElement("div")
  hint.className = "drawio-zoom-hint"
  hint.textContent = "+/− zoom · arrows pan · trackpad pans while zoomed"

  toolbar.append(zoomRow, panGrid, hint)
  document.body.appendChild(toolbar)

  for (const eventName of ["pointerenter", "pointerdown", "focusin"]) {
    host.addEventListener(eventName, () => setActiveDrawioZoomHost(host))
  }

  host.addEventListener(
    "wheel",
    (event) => {
      setActiveDrawioZoomHost(host)

      // Trackpad pinch on macOS/Chrome appears as ctrl+wheel; Shift/Cmd/Ctrl +
      // wheel are also supported explicitly for zooming.
      if (event.shiftKey || event.ctrlKey || event.metaKey) {
        event.preventDefault()
        const direction = event.deltaY > 0 ? -1 : 1
        zoomBy(direction * DRAWIO_ZOOM_STEP)
        return
      }

      // Once zoomed in, a normal two-finger trackpad scroll pans the diagram
      // instead of scrolling the page away from the active map.
      if (state.scale !== 1) {
        event.preventDefault()
        const delta = wheelDeltaPixels(event, host)
        panBy(-delta.x, -delta.y)
      }
    },
    { passive: false },
  )

  content.addEventListener("pointerdown", (event) => {
    setActiveDrawioZoomHost(host)
    if (event.button !== 0 || state.scale === 1) return
    if (event.target instanceof Element && event.target.closest("a[href]")) return
    state.dragging = true
    state.moved = false
    state.startClientX = event.clientX
    state.startClientY = event.clientY
    state.startX = state.x
    state.startY = state.y
    host.classList.add("is-dragging")
    content.setPointerCapture?.(event.pointerId)
  })

  content.addEventListener("pointermove", (event) => {
    if (!state.dragging) return
    const dx = event.clientX - state.startClientX
    const dy = event.clientY - state.startClientY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.moved = true
    state.x = state.startX + dx
    state.y = state.startY + dy
    apply()
  })

  function stopDragging(event) {
    if (!state.dragging) return
    state.dragging = false
    host.classList.remove("is-dragging")
    content.releasePointerCapture?.(event.pointerId)
  }

  content.addEventListener("pointerup", stopDragging)
  content.addEventListener("pointercancel", stopDragging)

  host.addEventListener(
    "click",
    (event) => {
      if (!state.moved) return
      event.preventDefault()
      event.stopPropagation()
      state.moved = false
    },
    true,
  )

  apply()
  if (!activeDrawioZoomHost) setActiveDrawioZoomHost(host)
}

function wrapDrawioImage(img) {
  if (img.closest(".drawio-zoom-host")) return
  const host = document.createElement("div")
  host.className = "drawio-zoom-img-host"
  const content = document.createElement("div")
  img.parentNode.insertBefore(host, img)
  host.appendChild(content)
  content.appendChild(img)
  setupDrawioZoomHost(host, content)
}

function wrapInlineDrawioSvg(svg) {
  if (svg.closest(".drawio-zoom-host")) return
  const host = document.createElement("div")
  host.className = "drawio-zoom-img-host"
  const content = document.createElement("div")
  svg.parentNode.insertBefore(host, svg)
  host.appendChild(content)
  content.appendChild(svg)
  setupDrawioZoomHost(host, content)
}

function setupClickableMap(map) {
  if (map.dataset.drawioZoomReady === "true") return
  let content = map.querySelector(":scope > .drawio-zoom-content")
  if (!content) {
    content = document.createElement("div")
    content.className = "drawio-zoom-content"
    while (map.firstChild) content.appendChild(map.firstChild)
    map.appendChild(content)
  }
  setupDrawioZoomHost(map, content)
}

function cleanupDrawioZoomToolbars() {
  document.querySelectorAll(".drawio-zoom-toolbar").forEach((toolbar) => {
    const host = toolbar.__drawioZoomHost
    if (host && document.contains(host)) return
    toolbar.remove()
  })

  if (activeDrawioZoomHost && !document.contains(activeDrawioZoomHost)) activeDrawioZoomHost = null
}

function setupDrawioZoom() {
  cleanupDrawioZoomToolbars()

  document.querySelectorAll(".pi-clickable-drawio-map").forEach(setupClickableMap)

  document.querySelectorAll("img").forEach((img) => {
    if (!isDrawioImage(img)) return
    if (img.closest(".pi-clickable-drawio-map")) return
    wrapDrawioImage(img)
  })

  document.querySelectorAll("svg").forEach((svg) => {
    if (!isInlineDrawioSvg(svg)) return
    if (svg.closest(".drawio-zoom-host")) return
    wrapInlineDrawioSvg(svg)
  })
}

document.addEventListener("nav", setupDrawioZoom)
setupDrawioZoom()
