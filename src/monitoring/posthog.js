import posthog from 'posthog-js';

export function initErrorMonitoring() {
  const key = import.meta.env.VITE_POSTHOG_KEY;

  if (!key) {
    console.info('[Monitoring] PostHog não configurado.');
    return;
  }

  posthog.init(key, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
    defaults: '2026-08-30',
    autocapture: false,
    capture_pageview: false,
    disable_session_recording: true,
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false
    }
  });
}
