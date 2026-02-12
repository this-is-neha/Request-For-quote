
import { plugins } from "@wix/site-plugins";

export async function onSitePluginInit() {
  try {
   const  placementStatus = await plugins.getPlacementStatus();
    console.log("Placement status:", placementStatus);
  } catch (err) {
    console.error("Placement status error:", err);
  }
}

