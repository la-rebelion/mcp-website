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

// Paused while self-serve Checkout is replaced by booked calls (see the @todo in
// src/pages/account.tsx). Re-enable with the self-serve account flow.
test.skip("pricing keeps Checkout native and leaves non-Checkout paths distinct", async () => {
  const source = await Bun.file(
    new URL("../src/pages/pricing.tsx", import.meta.url),
  ).text();
  expect(source).toMatch(
    /method="post"\s+action=\{billingEndpoints\.checkout\}/,
  );
  expect(source).toContain(
    'type="hidden" name="plan" value={plan.checkoutPlan}',
  );
  expect(source).toContain('href="/pilot-accelerator"');
  expect(source).toContain('href="#production-conversation"');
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

// Paused while self-serve Checkout is replaced by booked calls (see the @todo in
// src/pages/account.tsx). Re-enable with the self-serve account flow.
test.skip("account UI uses native controls and keeps unfulfilled payments pending", async () => {
  const source = await Bun.file(
    new URL("../src/pages/account.tsx", import.meta.url),
  ).text();
  expect(source).toContain('credentials: "include"');
  expect(source).toContain("Activation is pending");
  expect(source).toMatch(
    /form\s+method="post"\s+action=\{billingEndpoints\.portal\}/,
  );
  expect(source).toContain('autoComplete="one-time-code"');
});

test("while self-serve is paused, paid plans and the account page book a call", async () => {
  const pricing = await Bun.file(new URL("../src/pages/pricing.tsx", import.meta.url)).text();
  const account = await Bun.file(new URL("../src/pages/account.tsx", import.meta.url)).text();
  expect(pricing).toContain("href={BOOKING_URL}");
  expect(pricing).toContain("Book a call to start {plan.name}");
  expect(account).toContain("href={BOOKING_URL}");
  expect(pricing).not.toContain("Start Pro trial");
});

test("the add-ons section says plugins can be changed later in the Billing Portal", async () => {
  const pricing = await Bun.file(new URL("../src/pages/pricing.tsx", import.meta.url)).text();
  expect(pricing).toContain('id="add-ons"');
  expect(pricing).toMatch(/Add or remove plugins later in the Billing Portal\./);
  expect(pricing).toMatch(/removals take effect at\s+the end of your billing period/);
});
