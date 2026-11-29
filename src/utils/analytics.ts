declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (typeof gaId === 'string' && /^G-[A-Z0-9]+$/i.test(gaId.trim())) {
    const cleanGaId = gaId.trim();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', cleanGaId);

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanGaId)}`;
    document.head.appendChild(script);
  }

  const pixelId = import.meta.env.VITE_META_PIXEL_ID;
  if (typeof pixelId === 'string' && /^\d{8,20}$/.test(pixelId.trim())) {
    const cleanPixelId = pixelId.trim();
    const fbqFn = function (...args: unknown[]) {
      if (Array.isArray((fbqFn as unknown as { queue?: unknown[] }).queue)) {
        (fbqFn as unknown as { queue: unknown[] }).queue.push(args);
      }
    } as ((...args: unknown[]) => void) & {
      queue: unknown[];
      loaded: boolean;
      version: string;
    };
    fbqFn.queue = [];
    fbqFn.loaded = true;
    fbqFn.version = '2.0';
    window.fbq = fbqFn;
    window._fbq = fbqFn;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);

    window.fbq('init', cleanPixelId);
    window.fbq('track', 'PageView');
  }
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
  if (typeof window.fbq === 'function') {
    if (eventName === 'lead_submitted' || eventName === 'consultation_booked') {
      window.fbq('track', 'Lead', params || {});
    } else {
      window.fbq('trackCustom', eventName, params || {});
    }
  }
}
