import { consentStorageKey, marketing } from "../../marketing.config";

export const OPEN_CONSENT_EVENT = `${marketing.prefix}:open-consent`;

export interface ConsentRecord {
  version: number;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    rdt?: ((...args: unknown[]) => void) & {
      callQueue?: unknown[][];
      sendEvent?: (...args: unknown[]) => void;
    };
  }
}

export function hasGlobalPrivacyControl(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean })
    .globalPrivacyControl === true;
}

export function readConsent(): ConsentRecord | null {
  try {
    const raw = window.localStorage.getItem(consentStorageKey);
    if (!raw) return null;
    const record = JSON.parse(raw) as ConsentRecord | null;
    if (
      !record ||
      record.version !== marketing.consentVersion ||
      typeof record.analytics !== "boolean" ||
      typeof record.marketing !== "boolean" ||
      typeof record.timestamp !== "string"
    ) return null;
    return record;
  } catch (error) {
    console.warn("Unable to read cookie preferences", error);
    return null;
  }
}

export function loadRedditPixel(): void {
  if (window.rdt || hasGlobalPrivacyControl()) return;
  const rdt: NonNullable<Window["rdt"]> = (...args) => {
    if (rdt.sendEvent) rdt.sendEvent(...args);
    else rdt.callQueue?.push(args);
  };
  rdt.callQueue = [];
  window.rdt = rdt;
  const script = document.createElement("script");
  script.src = "https://www.redditstatic.com/ads/pixel.js";
  script.async = true;
  document.head.appendChild(script);
  rdt("init", marketing.redditPixelId);
  rdt("track", "PageVisit");
}

export function applyStoredConsent(): ConsentRecord | null {
  const record = readConsent();
  if (record?.marketing && !hasGlobalPrivacyControl()) loadRedditPixel();
  return record;
}

export function saveConsent(choice: {
  analytics: boolean;
  marketing: boolean;
}): ConsentRecord {
  const previous = readConsent();
  const record: ConsentRecord = {
    version: marketing.consentVersion,
    analytics: choice.analytics,
    marketing: choice.marketing && !hasGlobalPrivacyControl(),
    timestamp: new Date().toISOString(),
  };
  window.localStorage.setItem(consentStorageKey, JSON.stringify(record));
  window.gtag?.("consent", "update", {
    analytics_storage: record.analytics ? "granted" : "denied",
    ad_storage: record.marketing ? "granted" : "denied",
    ad_user_data: record.marketing ? "granted" : "denied",
    ad_personalization: record.marketing ? "granted" : "denied",
  });
  if (
    (previous?.marketing && !record.marketing) ||
    (previous?.analytics && !record.analytics)
  ) {
    window.location.reload();
  } else if (record.marketing) {
    loadRedditPixel();
  }
  return record;
}
