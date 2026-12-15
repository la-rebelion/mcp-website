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
};

const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;
const requests = (count: number) =>
  count >= 1_000_000 && count % 1_000_000 === 0
    ? `${count / 1_000_000} million`
    : count.toLocaleString("en-US");

/** Free (self-managed), runMCP Free, Starter and Pro, in catalog order. */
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
          : "one MCP at a time"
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
  }));

export const enterprisePlan = catalog.plans.find((plan) => plan.id === "enterprise")!;

export const operationWeights = Object.entries(catalog.operationWeights).map(
  ([type, { weight, label }]) => ({ type, weight, label }),
);

export const addOns = catalog.addOns.map((addOn) => ({
  ...addOn,
  priceLabel: `${usd(addOn.price)} / month`,
}));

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
      "A completed billable operation. A standard tool call counts 1 request, an A2A operation 2, and a Capability Graph operation 3. Initialization, discovery, tool listing, health checks, prompts, and resource reads are free, and routine OAuth authentication is included.",
  },
  {
    question: "Do you charge per user, agent, MCP server, or tool?",
    answer:
      "No. Paid plans include unlimited users, agents, and MCP servers. You pay for capabilities and requests, so tool design stays an architecture decision, not an invoice decision.",
  },
  {
    question: "What does the self-managed Free plan cover?",
    answer:
      "Running HAPI yourself at no cost, with engine caps that throttle bursts. Production use is bounded by section 11 (Production and Commercial Use Limitations) of the HAPI LICENSE, for example organizations above 25 employees or more than 10 active agents need a commercial license.",
  },
  {
    question: "How do plugin add-ons work?",
    answer: `Identity, Interoperability, and Intelligence can be added to any paid plan at list price. Their operations draw from the same request allowance at their weight. The Enterprise Bundle includes all three at ${catalog.enterpriseBundle.discountPercent}% off.`,
  },
  {
    question: "What happens when capacity is reached?",
    answer: overageAnswer,
  },
  {
    question: "Can I use HAPI without creating an account?",
    answer:
      "Yes. Self-managed Free HAPI runs through npm/Bun, native binaries, and Docker with no account. runMCP Free runs one MCP at a time without operating anything yourself.",
  },
];
