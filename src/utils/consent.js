const STORAGE_KEY = "lumen_cookie_consent";
const CONSENT_VERSION = 1;
const CHANGE_EVENT = "lumen:consent-change";
const OPEN_EVENT = "lumen:open-cookie-banner";

export function getConsent() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== CONSENT_VERSION || typeof parsed.analytics !== "boolean") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent() {
  return getConsent()?.analytics === true;
}

export function saveConsent({ analytics }) {
  if (typeof window === "undefined") return null;
  const record = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota / private mode failures
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: record }));
  return record;
}

export function openCookieBanner() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

export function subscribeConsent(listener) {
  if (typeof window === "undefined") return () => {};
  const onChange = (event) => listener(event.detail ?? getConsent());
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) listener(getConsent());
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function subscribeOpenBanner(listener) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}
