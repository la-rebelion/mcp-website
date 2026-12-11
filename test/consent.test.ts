import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { consentStorageKey, marketing, marketingHeadTags } from "../marketing.config";
import { applyStoredConsent, readConsent, saveConsent } from "../src/marketing/consent";

let storage: Map<string, string>;
let scripts: { src: string; async: boolean }[];
let reload: ReturnType<typeof mock>;
let gtag: ReturnType<typeof mock>;
const originalGlobals = new Map(
  ["navigator", "window", "document"].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]),
);

function setGlobal(key: string, value: object) {
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
}

beforeEach(() => {
  storage = new Map();
  scripts = [];
  reload = mock(() => {});
  gtag = mock(() => {});
  setGlobal("navigator", { globalPrivacyControl: false });
  setGlobal("window", {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
    location: { reload },
    gtag,
  });
  setGlobal("document", {
    createElement: () => ({ src: "", async: false }),
    head: { appendChild: (script: { src: string; async: boolean }) => scripts.push(script) },
  });
});

afterEach(() => {
  for (const [key, descriptor] of originalGlobals) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }
  mock.restore();
});

test("rejecting keeps Reddit unloaded; accepting loads it once and persists the choice", () => {
  saveConsent({ analytics: false, marketing: false });
  expect(scripts).toHaveLength(0);
  expect(gtag).toHaveBeenLastCalledWith("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  saveConsent({ analytics: true, marketing: true });
  applyStoredConsent();
  expect(scripts.map((script) => script.src)).toEqual(["https://www.redditstatic.com/ads/pixel.js"]);
  expect(window.rdt?.callQueue).toEqual([
    ["init", marketing.redditPixelId],
    ["track", "PageVisit"],
  ]);
  expect(readConsent()).toMatchObject({ analytics: true, marketing: true, version: 1 });
  expect(typeof readConsent()?.timestamp).toBe("string");
});

test("global privacy control overrides accepted and previously stored advertising", () => {
  storage.set(consentStorageKey, JSON.stringify({
    version: marketing.consentVersion, analytics: true, marketing: true, timestamp: "now",
  }));
  setGlobal("navigator", { globalPrivacyControl: true });
  applyStoredConsent();
  expect(scripts).toHaveLength(0);
  expect(saveConsent({ analytics: true, marketing: true }).marketing).toBe(false);
  expect(reload).toHaveBeenCalledTimes(1);
});

test("revoking a previously granted choice reloads without loading Reddit again", () => {
  saveConsent({ analytics: true, marketing: true });
  saveConsent({ analytics: false, marketing: false });
  expect(reload).toHaveBeenCalledTimes(1);
  expect(scripts).toHaveLength(1);
  expect(readConsent()?.marketing).toBe(false);
});

test("invalid or outdated consent cannot enable tracking", () => {
  storage.set(consentStorageKey, JSON.stringify({ version: marketing.consentVersion, analytics: true, marketing: "yes", timestamp: "now" }));
  expect(applyStoredConsent()).toBeNull();
  storage.set(consentStorageKey, JSON.stringify({ version: 0, analytics: true, marketing: true, timestamp: "now" }));
  expect(applyStoredConsent()).toBeNull();
  expect(scripts).toHaveLength(0);
});

test("consent defaults precede Google and HubSpot scripts", () => {
  const tags = marketingHeadTags(false);
  expect(tags[0].innerHTML).toContain("'consent','default'");
  expect(tags[1].attributes.src).toContain("gtag/js?id=");
  expect(tags[3].innerHTML).toContain("gtm.js");
  expect(tags[4].attributes.src).toContain("js.hs-scripts.com");
});
