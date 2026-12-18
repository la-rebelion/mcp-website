/**
 * Typed view of the shared pricing catalog. `pricing-catalog.json` is a pinned copy
 * written by `bun run pricing:sync` in hapi-ee; never edit it here.
 */
import catalog from "./pricing-catalog.json";

export type CheckoutPlanKey = "starter" | "pro";

export const pricingCatalog = catalog;
export const LICENSE_LIMITS_URL =
  "https://github.com/mcp-com-ai/hapimcp/blob/main/LICENSE";

export type SelfServePlan = {
  id: string;
  name: string;
  price: string;
  period: string;
  executions: string;
  throughput: string;
  audience: string;
  features: string[];
  deployment: string;
  checkoutPlan?: CheckoutPlanKey;
  licenseLimitsUrl?: string;
  /** Free plans: HAPI Identity can be bought alone at the solo price (`plan=solo`). */
  soloIdentity?: boolean;
};

const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;
const requests = (count: number) =>
  count >= 1_000_000 && count % 1_000_000 === 0
    ? `${count / 1_000_000} million`
    : count.toLocaleString("en-US");

/** Solo Builder (self-managed), Solo Runner (runMCP), Starter and Pro, in catalog order. */
export const selfServePlans: SelfServePlan[] = catalog.plans
  .filter((plan) => plan.price !== undefined)
  .map((plan) => ({
    id: plan.id,
    name: plan.name,
    price: usd(plan.price!),
    period:
      plan.price === 0
        ? plan.deployment === "self-managed"
          ? "self-managed, no account"
          : "one MCP, one person"
        : "per month on runMCP",
    executions: `${requests(plan.monthlyRequests!)} requests / month`,
    throughput: `${plan.perMinute} per minute`,
    audience: plan.summary,
    features: plan.features,
    deployment: plan.deployment,
    ...(plan.checkout ? { checkoutPlan: plan.id as CheckoutPlanKey } : {}),
    ...("licenseLimitsUrl" in plan && plan.licenseLimitsUrl
      ? { licenseLimitsUrl: plan.licenseLimitsUrl }
      : {}),
    ...(plan.price === 0 ? { soloIdentity: true } : {}),
  }));

export const enterprisePlan = catalog.plans.find((plan) => plan.id === "enterprise")!;

export const operationWeights = Object.entries(catalog.operationWeights).map(
  ([type, { weight, label }]) => ({ type, weight, label }),
);

export const addOns = catalog.addOns.map((addOn) => ({
  ...addOn,
  priceLabel: `${usd(addOn.price)} / month`,
}));

/** HAPI Identity at the solo price: bought alone by Solo Builder and Solo Runner, one per account. */
const identityAddOn = catalog.addOns.find((addOn) => addOn.id === "identity") as
  | ((typeof catalog.addOns)[number] & { solo?: { price: number } })
  | undefined;
export const soloIdentityOffer = identityAddOn?.solo
  ? { name: identityAddOn.name, price: identityAddOn.solo.price, priceLabel: `${usd(identityAddOn.solo.price)} / month` }
  : null;

export const enterpriseBundle = {
  ...catalog.enterpriseBundle,
  listPrice: catalog.addOns.reduce((sum, addOn) => sum + addOn.price, 0),
};

export const services = catalog.services;
export const overagePerMillion = catalog.requestUnit.overagePerMillion;
export const hostedOverageBilling = catalog.requestUnit.hostedOverageBilling;

export type RequestEstimate = {
  requestUnits: number;
  suggestedPlan: string;
};

/**
 * Weighted request units for a month: plain tool calls count 1, A2A operations 2,
 * Capability Graph operations 3. Shares are percentages of all operations.
 */
export function estimateRequests(
  monthlyOperations: number,
  a2aSharePercent: number,
  graphSharePercent: number,
): RequestEstimate {
  const operations = Math.max(0, Math.floor(monthlyOperations || 0));
  const a2a = Math.min(100, Math.max(0, a2aSharePercent || 0));
  const graph = Math.min(100 - a2a, Math.max(0, graphSharePercent || 0));
  const weight = (type: string) =>
    catalog.operationWeights[type as keyof typeof catalog.operationWeights].weight;
  const tool = 100 - a2a - graph;
  const requestUnits = Math.ceil(
    (operations * (tool * weight("tool") + a2a * weight("a2a") + graph * weight("graph"))) / 100,
  );
  const fit = catalog.plans.find(
    (plan) => plan.monthlyRequests !== undefined && plan.deployment !== "self-managed" && plan.monthlyRequests >= requestUnits,
  );
  return { requestUnits, suggestedPlan: fit?.name ?? enterprisePlan.name };
}

const overageAnswer = hostedOverageBilling
  ? `Usage beyond a plan's allowance on runMCP is billed at ${usd(overagePerMillion)} per million requests.`
  : "When a plan's allowance is used up, HAPI pauses further billable operations until the next month. Upgrade, or talk to us about Enterprise volume; there are no surprise usage bills.";

export const pricingFaqs = [
  {
    question: "What counts as a request?",
    answer:
      "A completed billable operation. A standard tool call counts 1 request, an A2A operation 2, an OAuth sign-in or token refresh 2, and a Capability Graph operation 3. Initialization, discovery, tool listing, health checks, prompts, and resource reads are free.",
  },
  {
    question: "Do you charge per user, agent, MCP server, or tool?",
    answer:
      "No. Paid plans include unlimited users, agents, and MCP servers. You pay for capabilities and requests, so tool design stays an architecture decision, not an invoice decision.",
  },
  {
    question: "What does Solo Builder (self-managed, free) cover?",
    answer:
      "Running HAPI yourself at no cost, with engine caps that throttle bursts. Production use is bounded by section 11 (Production and Commercial Use Limitations) of the HAPI LICENSE, for example organizations above 25 employees or more than 10 active agents need a commercial license.",
  },
  {
    question: "How do plugin add-ons work?",
    answer: `Identity, Interoperability, and Intelligence can be added to any paid plan at list price. Their operations draw from the same request allowance at their weight. The Enterprise Bundle includes all three at ${catalog.enterpriseBundle.discountPercent}% off.${soloIdentityOffer ? ` Solo Builder and Solo Runner can add ${soloIdentityOffer.name} alone for ${usd(soloIdentityOffer.price)} a month, one per billing account.` : ""}`,
  },
  {
    question: "What happens when capacity is reached?",
    answer: overageAnswer,
  },
  {
    question: "Can I use HAPI without creating an account?",
    answer:
      "Yes. Solo Builder runs HAPI yourself through npm/Bun, native binaries, and Docker with no account. Solo Runner runs one MCP at a time on runMCP, for one person, without operating anything yourself.",
  },
];
