const AD_UNIT_PATH = "/23419276833/hp_web_revive";
const GPT_SCRIPT_URL = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
const REQUEST_TIMEOUT_MS = 60000;

let gptLoadPromise = null;
let servicesEnabled = false;
let activeRequest = null;

function loadGooglePublisherTag() {
  if (window.googletag?.apiReady) return Promise.resolve(window.googletag);
  if (gptLoadPromise) return gptLoadPromise;

  gptLoadPromise = new Promise(resolve => {
    window.googletag = window.googletag || { cmd: [] };
    const existing = document.querySelector('script[data-colecionador-gpt="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.googletag), { once: true });
      existing.addEventListener("error", () => resolve(null), { once: true });
      if (window.googletag.apiReady) resolve(window.googletag);
      return;
    }
    const script = document.createElement("script");
    script.async = true;
    script.src = GPT_SCRIPT_URL;
    script.dataset.colecionadorGpt = "true";
    script.onload = () => resolve(window.googletag);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  }).then(api => {
    if (!api?.cmd) gptLoadPromise = null;
    return api;
  });
  return gptLoadPromise;
}

export function requestRewardedReviveAd() {
  if (activeRequest) return activeRequest;
  activeRequest = new Promise(async resolve => {
    let settled = false;
    let rewardGranted = false;
    let slot = null;
    let timeout = null;
    let pubads = null;
    const listeners = [];

    const finish = granted => {
      if (settled) return;
      settled = true;
      if (timeout) clearTimeout(timeout);
      if (pubads) {
        for (const [eventName, listener] of listeners) {
          pubads.removeEventListener(eventName, listener);
        }
      }
      if (slot && window.googletag?.apiReady) {
        window.googletag.cmd.push(() => window.googletag.destroySlots([slot]));
      }
      resolve(granted);
    };

    timeout = setTimeout(() => finish(rewardGranted), REQUEST_TIMEOUT_MS);
    try {
      const api = await loadGooglePublisherTag();
      if (!api || settled) return finish(false);
      api.cmd.push(() => {
        if (settled) return;
        try {
          pubads = api.pubads();
          if (!servicesEnabled) {
            pubads.enableSingleRequest();
            api.enableServices();
            servicesEnabled = true;
          }
          slot = api.defineOutOfPageSlot(AD_UNIT_PATH, api.enums.OutOfPageFormat.REWARDED);
          if (!slot) return finish(false);
          slot.addService(pubads);

          const listen = (name, callback) => {
            pubads.addEventListener(name, callback);
            listeners.push([name, callback]);
          };

          listen("rewardedSlotReady", event => {
            if (event.slot !== slot || settled) return;
            if (event.makeRewardedVisible() !== true) finish(false);
          });
          listen("rewardedSlotGranted", event => {
            if (event.slot === slot) rewardGranted = true;
          });
          listen("rewardedSlotClosed", event => {
            if (event.slot === slot) finish(rewardGranted);
          });
          listen("slotRenderEnded", event => {
            if (event.slot === slot && event.isEmpty) finish(false);
          });

          api.display(slot);
        } catch (error) {
          console.warn("[RewardedReviveAd] Não foi possível solicitar o anúncio.", error);
          finish(false);
        }
      });
    } catch (error) {
      console.warn("[RewardedReviveAd] Falha ao carregar o GPT.", error);
      finish(false);
    }
  }).finally(() => {
    activeRequest = null;
  });
  return activeRequest;
}
