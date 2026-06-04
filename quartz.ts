import { componentRegistry } from "./quartz/components/registry"
import DrawioZoom from "./quartz/components/DrawioZoom"
import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"

componentRegistry.register("DrawioZoom", DrawioZoom, "local")

const config = await loadQuartzConfig()
export default config
export const layout = await loadQuartzLayout()
