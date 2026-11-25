import { CF_BEACON_TOKEN, GA_MEASUREMENT_ID } from "../config/site";
import { hasAnalyticsConsent, subscribeConsent } from "./consent";

let initialized = false;
let gaLoaded = false;
let cfLoaded = false;

function loadCloudflareWebAnalytics() {
  if (cfLoaded || !CF_BEACON_TOKEN || typeof document === "undefined") return;
  cfLoaded = true;
  const script = document.createElement("script");
  script.defer = true;
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_BEACON_TOKEN }));
  document.body.appendChild(script);
}

function loadGoogleAnalytics() {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined" || typeof document === "undefined") return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  if (gaLoaded) return;
  gaLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, {
    anonymize_ip: true,
    send_page_view: false,
    cookie_flags: "SameSite=None;Secure",
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.body.appendChild(script);
}

function disableGoogleAnalytics() {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined") return;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
}

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  // Cloudflare Web Analytics is cookieless and privacy-first.
  loadCloudflareWebAnalytics();

  if (hasAnalyticsConsent()) {
    loadGoogleAnalytics();
  } else {
    disableGoogleAnalytics();
  }

  subscribeConsent((record) => {
    if (record?.analytics) {
      loadGoogleAnalytics();
      trackPageView(window.location.pathname + window.location.search, document.title);
    } else {
      disableGoogleAnalytics();
    }
  });
}

export function trackPageView(pagePath, pageTitle) {
  if (!GA_MEASUREMENT_ID || !hasAnalyticsConsent() || typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", "page_view", {
    page_path: pagePath,
    page_title: pageTitle || document.title,
  });
}

export function trackEvent(eventName, params = {}) {
  if (!GA_MEASUREMENT_ID || !hasAnalyticsConsent() || typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", eventName, params);
}
