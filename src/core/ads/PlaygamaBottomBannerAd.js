import { initializePlaygama } from "./PlaygamaRewardedReviveAd.js";

const LOG_PREFIX = "[PlaygamaBottomBannerAd]";
let bannerPromise = null;

export function initializePlaygamaBottomBanner() {
  if (bannerPromise) return bannerPromise;

  const container = document.getElementById("playgama-bottom-banner");
  if (!container) return Promise.resolve(null);

  bannerPromise = (async () => {
    const ads = await initializePlaygama();
    container.hidden = false;
    const slot = await ads.requestPageAd({
      el: "playgama-bottom-banner",
      type: "banner_1",
      sizes: [[320, 50], "fluid"]
    });

    let hasRendered = false;
    const showContainer = () => {
      hasRendered = true;
      container.hidden = false;
    };

    slot.addEventListener("rendered", showContainer);
    slot.addEventListener("empty", () => {
      if (!hasRendered && slot.state === "empty") container.hidden = true;
    });

    if (slot.state === "showing") showContainer();
    else if (slot.state === "empty") container.hidden = true;
    else container.hidden = false;

    console.info(LOG_PREFIX, { placement: "banner_1", state: slot.state });
    return slot;
  })().catch(error => {
    container.hidden = true;
    console.warn(LOG_PREFIX, { reason: "banner_unavailable", error: error?.message || String(error) });
    return null;
  });

  return bannerPromise;
}
