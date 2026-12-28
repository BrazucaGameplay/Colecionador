const REQUEST_TIMEOUT_MS = 60000;
const LOG_PREFIX = "[PlaygamaRewardedReviveAd]";
let initializationPromise = null;
let activeRequest = null;

export async function initializePlaygama() {
  if (initializationPromise) return initializationPromise;
  initializationPromise = (async () => {
    if (!window.pgAds?.init) throw new Error("sdk_unavailable");
    await window.pgAds.init({ gameId: "harem-paradise" });
    return window.pgAds;
  })().catch(error => {
    initializationPromise = null;
    throw error;
  });
  return initializationPromise;
}

export function requestPlaygamaRewardedReviveAd() {
  if (activeRequest) return activeRequest;

  activeRequest = (async () => {
    const diagnosticId = globalThis.crypto?.randomUUID?.()
      || `playgama-revive-${Date.now().toString(36)}`;
    let banner;

    try {
      const ads = await initializePlaygama();
      banner = await ads.requestOutOfPageAd("rewarded");
    } catch (error) {
      const reason = error?.message === "sdk_unavailable" ? "sdk_unavailable"
        : initializationPromise ? "ad_request_failed" : "sdk_init_failed";
      console.warn(LOG_PREFIX, { diagnosticId, reason, error: error?.message || String(error) });
      return { granted: false, reason, diagnosticId };
    }

    return new Promise(resolve => {
      let settled = false;
      let rewarded = false;
      let timeout;

      const finish = (granted, reason) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        console.info(LOG_PREFIX, { diagnosticId, granted, reason });
        resolve({ granted, reason, diagnosticId });
      };

      timeout = setTimeout(() => finish(rewarded, rewarded ? "reward_granted_timeout" : "ad_timeout"), REQUEST_TIMEOUT_MS);

      banner.addEventListener("ready", () => {
        if (settled) return;
        try {
          banner.show();
        } catch (error) {
          finish(false, "ad_request_failed");
        }
      });
      banner.addEventListener("rewarded", () => {
        rewarded = true;
      });
      banner.addEventListener("empty", () => finish(false, "no_fill"));
      banner.addEventListener("closed", () => finish(rewarded, rewarded ? "reward_granted" : "closed_without_reward"));

      if (banner.state === "ready") {
        try {
          banner.show();
        } catch (error) {
          finish(false, "ad_request_failed");
        }
      } else if (banner.state === "empty") {
        finish(false, "no_fill");
      } else if (banner.state === "closed") {
        finish(false, "closed_without_reward");
      }
    });
  })().finally(() => {
    activeRequest = null;
  });

  return activeRequest;
}
