const AD_UNIT_PATH = "/23419276833/hp_web_revive";
const GPT_SCRIPT_URL = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
const SCRIPT_TIMEOUT_MS = 12000;
const REQUEST_TIMEOUT_MS = 60000;
const LOG_PREFIX = "[RewardedReviveAd]";

let gptLoadPromise = null;
let servicesEnabled = false;
let activeRequest = null;

function diagnosticId() {
  return globalThis.crypto?.randomUUID?.()
    || `revive-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function logDiagnostic(id, stage, details = {}, level = "info") {
  const logger = level === "error" ? console.error : level === "warn" ? console.warn : console.info;
  logger(LOG_PREFIX, { id, stage, adUnit: AD_UNIT_PATH, at: new Date().toISOString(), ...details });
}

function loadGooglePublisherTag() {
  if (window.googletag?.apiReady) return Promise.resolve(window.googletag);
  if (gptLoadPromise) return gptLoadPromise;

  gptLoadPromise = new Promise(resolve => {
    window.googletag = window.googletag || { cmd: [] };
    let settled = false;
    const script = document.querySelector('script[data-colecionador-gpt="true"]');
    let timeout;

    const finish = api => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(api);
    };

    timeout = setTimeout(() => finish(null), SCRIPT_TIMEOUT_MS);
    if (script) {
      script.addEventListener("load", () => finish(window.googletag), { once: true });
      script.addEventListener("error", () => finish(null), { once: true });
      if (window.googletag.apiReady || script.dataset.loaded === "true") finish(window.googletag);
      return;
    }

    const tag = document.createElement("script");
    tag.async = true;
    tag.src = GPT_SCRIPT_URL;
    tag.dataset.colecionadorGpt = "true";
    tag.onload = () => {
      tag.dataset.loaded = "true";
      finish(window.googletag);
    };
    tag.onerror = () => finish(null);
    document.head.appendChild(tag);
  }).then(api => {
    if (!api?.cmd) gptLoadPromise = null;
    return api;
  });
  return gptLoadPromise;
}

export function requestRewardedReviveAd() {
  if (activeRequest) return activeRequest;

  activeRequest = new Promise(async resolve => {
    const id = diagnosticId();
    const startedAt = performance.now();
    let settled = false;
    let rewardGranted = false;
    let displayed = false;
    let requestSent = false;
    let responseReceived = false;
    let renderEnded = false;
    let slot = null;
    let timeout = null;
    let pubads = null;
    const listeners = [];

    const snapshot = () => ({
      elapsedMs: Math.round(performance.now() - startedAt),
      requestSent,
      responseReceived,
      renderEnded,
      displayed,
      rewardGranted,
      online: navigator.onLine,
      visibility: document.visibilityState,
      viewport: { width: window.innerWidth, height: window.innerHeight }
    });

    const finish = (granted, reason, details = {}) => {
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
      logDiagnostic(id, "finished", { ...snapshot(), granted, reason, ...details }, granted ? "info" : "warn");
      resolve({ granted, reason, diagnosticId: id });
    };

    timeout = setTimeout(() => {
      let reason = "request_timeout";
      if (!requestSent) reason = "request_not_sent";
      else if (!responseReceived) reason = "response_timeout";
      else if (!renderEnded) reason = "render_timeout";
      else if (!displayed) reason = "rewarded_ready_timeout";
      finish(rewardGranted, rewardGranted ? "reward_granted_timeout" : reason);
    }, REQUEST_TIMEOUT_MS);

    logDiagnostic(id, "started", snapshot());

    try {
      const api = await loadGooglePublisherTag();
      if (!api) return finish(false, "gpt_script_load_failed");
      if (settled) return;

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
          if (!slot) return finish(false, "rewarded_format_unsupported");

          slot.addService(pubads);

          const listen = (name, callback) => {
            pubads.addEventListener(name, callback);
            listeners.push([name, callback]);
          };

          listen("slotRequested", event => {
            if (event.slot !== slot) return;
            requestSent = true;
            logDiagnostic(id, "slot_requested", snapshot());
          });

          listen("slotResponseReceived", event => {
            if (event.slot !== slot) return;
            responseReceived = true;
            logDiagnostic(id, "slot_response_received", {
              ...snapshot(),
              responseIdentifier: event.responseIdentifier || null,
              serviceName: event.serviceName || null
            });
          });

          listen("slotRenderEnded", event => {
            if (event.slot !== slot) return;
            renderEnded = true;
            const details = {
              ...snapshot(),
              isEmpty: Boolean(event.isEmpty),
              size: event.size || null,
              lineItemId: event.lineItemId || null,
              creativeId: event.creativeId || null,
              advertiserId: event.advertiserId || null,
              campaignId: event.campaignId || null,
              isBackfill: Boolean(event.isBackfill),
              responseIdentifier: event.responseIdentifier || null,
              serviceName: event.serviceName || null
            };
            logDiagnostic(id, "slot_render_ended", details, event.isEmpty ? "warn" : "info");
            if (event.isEmpty) finish(false, "no_fill", details);
          });

          listen("rewardedSlotReady", event => {
            if (event.slot !== slot || settled) return;
            logDiagnostic(id, "rewarded_slot_ready", snapshot());
            try {
              displayed = event.makeRewardedVisible() === true;
            } catch (error) {
              return finish(false, "rewarded_display_error", { error: error?.message || String(error) });
            }
            if (!displayed) finish(false, "rewarded_display_rejected");
          });

          listen("rewardedSlotGranted", event => {
            if (event.slot !== slot) return;
            rewardGranted = true;
            logDiagnostic(id, "rewarded_slot_granted", {
              ...snapshot(),
              rewardPayload: event.payload || null
            });
          });

          listen("rewardedSlotClosed", event => {
            if (event.slot === slot) finish(rewardGranted, rewardGranted ? "reward_granted" : "closed_without_reward");
          });

          api.display(slot);
        } catch (error) {
          finish(false, "gpt_request_error", { error: error?.message || String(error) });
        }
      });
    } catch (error) {
      finish(false, "gpt_initialization_error", { error: error?.message || String(error) });
    }
  }).finally(() => {
    activeRequest = null;
  });

  return activeRequest;
}
