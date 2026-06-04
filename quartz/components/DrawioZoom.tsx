import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore - inline browser script imported as text by Quartz/esbuild
import script from "./scripts/drawio-zoom.inline.ts"

const DrawioZoom = (() => {
  const DrawioZoomComponent: QuartzComponent = () => null
  DrawioZoomComponent.displayName = "DrawioZoom"
  DrawioZoomComponent.afterDOMLoaded = script
  return DrawioZoomComponent
}) satisfies QuartzComponentConstructor

export default DrawioZoom
