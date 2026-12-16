import { expect, test } from "bun:test";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { selfServePlans } from "../src/data/hapiPricing";
import { createBillingEndpoints } from "../src/lib/billing-config";

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) =>
      entry.isDirectory()
        ? files(join(directory, entry.name))
        : [join(directory, entry.name)],
    ),
  );
  return nested.flat();
}

test("only Starter and Pro are eligible for self-service Checkout", () => {
  const checkoutPlans = selfServePlans.filter((plan) => plan.checkoutPlan);
  expect(checkoutPlans.map((plan) => plan.checkoutPlan)).toEqual([
    "starter",
    "pro",
  ]);
  expect(createBillingEndpoints("https://billing.mcp.com.ai").checkout).toBe(
    "https://billing.mcp.com.ai/api/checkout",
  );
  expect(createBillingEndpoints("http://localhost:8787").checkout).toBe(
    "http://localhost:8787/api/checkout",
  );
});

test("pricing keeps Checkout native and leaves non-Checkout paths distinct", async () => {
  const source = await Bun.file(
    new URL("../src/pages/pricing.tsx", import.meta.url),
  ).text();
  expect(source).toMatch(
    /method="post"\s+action=\{checkout\.endpoints\.checkout\}/,
  );
  expect(source).toContain(
    'type="hidden" name="plan" value={plan.checkoutPlan}',
  );
  expect(source).toMatch(/type="checkbox"\s+name="addon"\s+value=\{addOn\.id\}/);
  expect(source).toContain("Plus applicable tax.");
  expect(source).toContain('query.getAll("addon").filter((key) => addOnKeys.has(key))');
  expect(source).toContain('href="/pilot-accelerator"');
  expect(source).toContain('href="#production-conversation"');
});

test("the Checkout build setting is opt-in and read from customFields", async () => {
  const config = await Bun.file(new URL("../docusaurus.config.ts", import.meta.url)).text();
  const billing = await Bun.file(new URL("../src/lib/billing.ts", import.meta.url)).text();
  expect(config).toContain('process.env.HAPI_SELF_SERVE_CHECKOUT === "true"');
  expect(config).toMatch(/customFields:\s*\{[^}]*selfServeCheckout/);
  expect(billing).toContain("siteConfig.customFields?.selfServeCheckout === true");
  expect(createBillingEndpoints("https://billing.mcp.com.ai").portalHome).toBe(
    "https://billing.mcp.com.ai/",
  );
});

test("website source and any built output contain no Stripe secret or Price ID", async () => {
  const sourceFiles = [
    new URL("../src/data/hapiPricing.ts", import.meta.url),
    new URL("../src/pages/pricing.tsx", import.meta.url),
    new URL("../src/pages/account.tsx", import.meta.url),
    new URL("../src/pages/services.tsx", import.meta.url),
    new URL("../src/data/pricing-catalog.json", import.meta.url),
  ];
  const contents = await Promise.all(
    sourceFiles.map((file) => Bun.file(file).text()),
  );
  const buildDirectory = new URL("../build/", import.meta.url);
  if (
    await stat(buildDirectory.pathname)
      .then(() => true)
      .catch(() => false)
  ) {
    const output = await Promise.all(
      (await files(buildDirectory.pathname))
        .filter((file) => /\.(?:css|html|js)$/.test(file))
        .map((file) => Bun.file(file).text()),
    );
    contents.push(...output);
  }
  expect(contents.join("\n")).not.toMatch(
    /(?:sk_(?:test|live)_|whsec_|price_[A-Za-z0-9]+)/,
  );
});

test("account page sends customers to the Billing Portal, not to a booked call", async () => {
  const account = await Bun.file(new URL("../src/pages/account.tsx", import.meta.url)).text();
  expect(account).toContain("href={billingEndpoints.portalHome}");
  expect(account).toContain("Activation completes when Stripe confirms the payment");
  expect(account).not.toContain("BOOKING_URL");
  expect(account).not.toContain("@todo");
});

// Built-output contract, for whichever build is present. Run after
// `HAPI_SELF_SERVE_CHECKOUT=true bun run build` with the same variable set, or after a plain build without it.
const builtPricing = new URL("../build/pricing.html", import.meta.url);
const checkoutBuild = process.env.HAPI_SELF_SERVE_CHECKOUT === "true";

test("built pricing matches the Checkout build setting", async () => {
  const file = Bun.file(builtPricing);
  if (!(await file.exists())) return;
  const html = await file.text();
  const checkoutForms = html.match(/<form[^>]*action="[^"]*\/api\/checkout"[^>]*>/g) ?? [];
  if (checkoutBuild) {
    expect(checkoutForms).toHaveLength(2);
    expect(html).toContain('data-testid="checkout-starter"');
    expect(html).toContain('data-testid="checkout-pro"');
    expect(html).toContain('name="addon" value="identity"');
    expect(html).toContain("Plus applicable tax.");
    expect(html).toContain('data-testid="existing-customer"');
    expect(html).not.toContain("Book a call to start");
  } else {
    expect(checkoutForms).toHaveLength(0);
    expect(html).toContain("Book a call to start");
    expect(html).not.toContain('data-testid="existing-customer"');
  }
  // Enterprise and its bundle stay sales-led in both states.
  const enterprise = html.slice(html.indexOf("pricingEnterprise"), html.indexOf('id="add-ons"'));
  expect(enterprise).not.toContain("/api/checkout");
  expect(enterprise).toContain('href="#production-conversation"');
  const addOnsSection = html.slice(html.indexOf('id="add-ons"'), html.indexOf("pricingPilot"));
  expect(addOnsSection).not.toContain("<form");
});

test("the add-ons section says plugins can be changed later in the Billing Portal", async () => {
  const pricing = await Bun.file(new URL("../src/pages/pricing.tsx", import.meta.url)).text();
  expect(pricing).toContain('id="add-ons"');
  expect(pricing).toMatch(/Add or remove plugins later in the Billing Portal\./);
  expect(pricing).toMatch(/removals take effect at\s+the end of your billing period/);
});
