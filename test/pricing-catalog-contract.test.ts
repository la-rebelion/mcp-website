import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import {
  addOns,
  enterpriseBundle,
  estimateRequests,
  LICENSE_LIMITS_URL,
  pricingCatalog,
  pricingFaqs,
  selfServePlans,
} from "../src/data/hapiPricing";

const read = (path: string) => Bun.file(new URL(path, import.meta.url)).text();
const pluginNames = ["OAuth", "OAuth2", "A2A", "Capability Graph", "Identity", "Interoperability", "Intelligence", "plugin"];

test("the pinned catalog copy matches its pin (5.1)", async () => {
  const copy = await read("../src/data/pricing-catalog.json");
  const pin = JSON.parse(await read("../src/data/pricing-catalog.pin.json"));
  expect(createHash("sha256").update(copy).digest("hex")).toBe(pin.sha256);
  expect(pricingCatalog.revision).toBe(pin.revision);
});

test("plan cards equal the catalog and claim no plugin as included (5.1)", () => {
  const byId = Object.fromEntries(selfServePlans.map((plan) => [plan.id, plan]));
  expect(Object.keys(byId)).toEqual(["free-self-managed", "free-runmcp", "starter", "pro"]);
  expect(byId.starter).toMatchObject({ price: "$99", executions: "250,000 requests / month", checkoutPlan: "starter" });
  expect(byId.pro).toMatchObject({ price: "$399", executions: "5 million requests / month", checkoutPlan: "pro" });
  for (const id of ["starter", "pro"]) {
    const text = JSON.stringify(byId[id]);
    for (const name of pluginNames) expect(text).not.toContain(name);
  }
});

test("estimator weights tool 1, A2A 2, graph 3 and suggests a plan (5.2)", () => {
  expect(estimateRequests(100_000, 0, 0)).toEqual({ requestUnits: 100_000, suggestedPlan: "Starter" });
  expect(estimateRequests(100_000, 10, 10)).toEqual({ requestUnits: 130_000, suggestedPlan: "Starter" });
  expect(estimateRequests(1_000_000, 50, 50).requestUnits).toBe(2_500_000);
  expect(estimateRequests(1_000_000, 50, 50).suggestedPlan).toBe("Pro");
  expect(estimateRequests(10_000, 0, 0).suggestedPlan).toBe("runMCP Free");
  expect(estimateRequests(9_000_000, 0, 0).suggestedPlan).toBe("Enterprise");
  expect(estimateRequests(-5, 200, 200).requestUnits).toBe(0);
});

test("pricing page uses the request model, no API Units and no overage claim while disabled (5.2)", async () => {
  const page = await read("../src/pages/pricing.tsx");
  const all = page + JSON.stringify(pricingFaqs);
  expect(all).not.toContain("API Unit");
  expect(page).toContain("Unlimited users. Unlimited agents.");
  expect(page).toContain("<RequestEstimator />");
  expect(page).toContain("operationWeights.map");
  expect(page).toContain("addOns.map");
  expect(page).toContain("enterpriseBundle.name");
  expect(page).toContain('href="/services"');
  expect(pricingCatalog.requestUnit.hostedOverageBilling).toBe(false);
  expect(JSON.stringify(pricingFaqs)).not.toMatch(/billed at \$\d+ per million/);
  expect(addOns.map((addOn) => addOn.priceLabel)).toEqual(["$199 / month", "$299 / month", "$399 / month"]);
  expect(enterpriseBundle).toMatchObject({ price: 673, listPrice: 897, discountPercent: 25 });
});

test("services page is contact-only and links the pilot and Get My MCP (5.3)", async () => {
  const page = await read("../src/pages/services.tsx");
  expect(page).not.toMatch(/\$\d/);
  expect(page).toContain("Contact us");
  expect(page).toContain("#production-conversation");
  const hrefs = pricingCatalog.services.map((service) => (service as { href?: string }).href).filter(Boolean);
  expect(hrefs).toEqual(["/pilot-accelerator", "/get-my-mcp"]);
  for (const service of pricingCatalog.services) expect(service).not.toHaveProperty("price");
});

test("one pilot name and services links everywhere (5.4)", async () => {
  for (const file of ["pricing.tsx", "pilot-accelerator.tsx", "get-my-mcp.tsx", "services.tsx"]) {
    const text = await read(`../src/pages/${file}`);
    expect(text).not.toContain("Zero-Shadow Pilot");
    expect(text).not.toContain("Thin-Slice Pilot");
    expect(text).not.toContain("services menu");
  }
  expect(await read("../src/pages/pilot-accelerator.tsx")).toContain('href="/services"');
  expect(await read("../src/pages/get-my-mcp.tsx")).toContain('href="/services"');
});

test("self-managed Free links LICENSE section 11 and claims no unlimited agents (5.5)", async () => {
  const free = selfServePlans.find((plan) => plan.id === "free-self-managed")!;
  expect(free.licenseLimitsUrl).toBe(LICENSE_LIMITS_URL);
  expect(JSON.stringify(free)).not.toMatch(/unlimited/i);
  expect(JSON.stringify(pricingFaqs)).toContain("section 11");
  expect(await read("../src/pages/pricing.tsx")).toContain("plan.licenseLimitsUrl");
});
