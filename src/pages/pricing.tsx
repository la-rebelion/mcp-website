import React, { useEffect, useState, type ReactNode } from "react";
import Layout from "@theme/Layout";
import Head from "@docusaurus/Head";
import { CheckCircle } from "lucide-react";
import {
  addOns,
  enterpriseBundle,
  estimateRequests,
  hostedOverageBilling,
  LICENSE_LIMITS_URL,
  operationWeights,
  overagePerMillion,
  pricingFaqs,
  selfServePlans,
  soloIdentityOffer,
  services,
} from "@site/src/data/hapiPricing";
import { BOOKING_URL } from "@site/src/lib/booking";
import {
  type BillingEndpoints,
  useBillingEndpoints,
  useSelfServeCheckout,
} from "@site/src/lib/billing";
import { useNativeFormSink } from "@site/src/lib/hubspot";
import "@site/src/css/pricing.css";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: pricingFaqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const addOnKeys = new Set(addOns.map((addOn) => addOn.id));

type CheckoutProps = {
  endpoints: BillingEndpoints;
  selectedAddOns: ReadonlySet<string>;
  onToggleAddOn: (key: string) => void;
};

/**
 * HAPI Identity at the solo price on the free plans: a `solo` Checkout with only the Identity
 * add-on (the price is resolved by billing). Without self-service Checkout it is only described.
 */
function SoloIdentity({
  plan,
  checkout,
}: {
  plan: (typeof selfServePlans)[number];
  checkout?: CheckoutProps;
}) {
  const offer = soloIdentityOffer!;
  const label = `Add ${offer.name}: $${offer.price}/month`;
  const where =
    plan.deployment === "self-managed"
      ? "Download the license from the Billing Portal and import it into HAPI."
      : "Buying from your runMCP deploy wizard links your organization automatically.";
  if (!checkout)
    return (
      <p className="pricingFinePrint" data-testid={`solo-identity-${plan.id}`}>
        {label}, without a paid plan. {where}
      </p>
    );
  return (
    <form
      className="pricingCheckoutForm"
      method="post"
      action={checkout.endpoints.checkout}
      data-testid={`solo-identity-${plan.id}`}
    >
      <input type="hidden" name="plan" value="solo" />
      <input type="hidden" name="addon" value="identity" />
      <input type="submit" className="button button--lg pricingButtonSecondary" value={label} />
      <p className="pricingFinePrint">
        One per billing account, plus applicable tax. {where}
      </p>
    </form>
  );
}

function PlanCard({
  plan,
  checkout,
}: {
  plan: (typeof selfServePlans)[number];
  /** Present only when the build enables self-service Checkout. */
  checkout?: CheckoutProps;
}) {
  return (
    <article className="pricingPlan">
      <header>
        <h3>{plan.name}</h3>
        <p className="pricingPlanPrice">{plan.price}</p>
        <p className="pricingPlanPeriod">{plan.period}</p>
      </header>
      <p className="pricingPlanCapacity">
        {plan.executions}
        <br />
        <span>{plan.throughput}</span>
      </p>
      <p>{plan.audience}</p>
      <ul>
        {plan.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      {plan.licenseLimitsUrl && (
        <p className="pricingFinePrint">
          Production use is bounded by{" "}
          <a href={plan.licenseLimitsUrl}>section 11 of the HAPI LICENSE</a>.
        </p>
      )}
      {plan.soloIdentity && soloIdentityOffer && (
        <SoloIdentity plan={plan} checkout={checkout} />
      )}
      {plan.deployment === "self-managed" ? (
        <a
          className="button button--lg pricingButtonSecondary"
          href="https://hapi.mcp.com.ai"
        >
          Use HAPI free
        </a>
      ) : plan.checkoutPlan && checkout ? (
        <form
          className="pricingCheckoutForm"
          method="post"
          action={checkout.endpoints.checkout}
          data-testid={`checkout-${plan.checkoutPlan}`}
        >
          <input type="hidden" name="plan" value={plan.checkoutPlan} />
          <fieldset className="pricingCheckoutAddOns">
            <legend>Add plugins (optional)</legend>
            {addOns.map((addOn) => (
              <label key={addOn.id}>
                <input
                  type="checkbox"
                  name="addon"
                  value={addOn.id}
                  checked={checkout.selectedAddOns.has(addOn.id)}
                  onChange={() => checkout.onToggleAddOn(addOn.id)}
                />
                {addOn.name} <span>{addOn.priceLabel}</span>
              </label>
            ))}
          </fieldset>
          <input
            type="submit"
            className="button button--lg button--primary"
            value={`Choose ${plan.name}`}
          />
          <p className="pricingFinePrint">Plus applicable tax.</p>
        </form>
      ) : plan.checkoutPlan ? (
        <a
          className="button button--lg button--primary"
          href={BOOKING_URL}
        >
          Book a call to start {plan.name}
        </a>
      ) : (
        <a
          className="button button--lg pricingButtonSecondary"
          href="https://run.mcp.com.ai"
        >
          Run one MCP free
        </a>
      )}
    </article>
  );
}

function RequestEstimator(): ReactNode {
  const [operations, setOperations] = useState(500_000);
  const [a2aShare, setA2aShare] = useState(10);
  const [graphShare, setGraphShare] = useState(10);
  const estimate = estimateRequests(operations, a2aShare, graphShare);

  return (
    <details className="requestEstimator">
      <summary className="button button--lg pricingButtonSecondary">
        Estimate your monthly requests
      </summary>
      <div className="requestEstimatorBody">
        <p>
          Count billable operations only. Discovery and protocol traffic are
          free. This is indicative; Enterprise agreements confirm volume.
        </p>
        <div className="requestEstimatorFields">
          <label>
            Operations per month
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={operations}
              onChange={(event) => setOperations(Number(event.target.value))}
            />
          </label>
          <label>
            % through A2A
            <input
              type="number"
              min="0"
              max="100"
              inputMode="numeric"
              value={a2aShare}
              onChange={(event) => setA2aShare(Number(event.target.value))}
            />
          </label>
          <label>
            % Capability Graph
            <input
              type="number"
              min="0"
              max="100"
              inputMode="numeric"
              value={graphShare}
              onChange={(event) => setGraphShare(Number(event.target.value))}
            />
          </label>
        </div>
        <output className="requestEstimatorResult" aria-live="polite">
          <strong>{estimate.requestUnits.toLocaleString()} requests / month</strong>
          <span>Suggested plan: {estimate.suggestedPlan}</span>
        </output>
      </div>
    </details>
  );
}

const interestOptions = [
  "Starter",
  "Pro",
  "Plugin add-ons",
  "Enterprise",
  "Enterprise Bundle",
  ...services.map((service) => service.name),
];

export default function Pricing(): ReactNode {
  const { submitted: productionConversationReceived, formProps, sink } =
    useNativeFormSink();
  const [interest, setInterest] = useState("");
  const billingEndpoints = useBillingEndpoints();
  const selfServeCheckout = useSelfServeCheckout();
  const [selectedAddOns, setSelectedAddOns] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  // Services and add-on links preselect their topic: /pricing?interest=<name>.
  // Add-on links preselect a plugin for Checkout: /pricing?addon=<key> (unknown keys are ignored).
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const requested = query.get("interest");
    if (requested && interestOptions.includes(requested)) setInterest(requested);
    const preselected = query.getAll("addon").filter((key) => addOnKeys.has(key));
    if (preselected.length > 0) setSelectedAddOns(new Set(preselected));
  }, []);
  const checkout: CheckoutProps | undefined = selfServeCheckout
    ? {
        endpoints: billingEndpoints,
        selectedAddOns,
        onToggleAddOn: (key) =>
          setSelectedAddOns((current) => {
            const next = new Set(current);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
          }),
      }
    : undefined;

  return (
    <Layout
      title="HAPI MCP pricing"
      description="Unlimited users, agents, and MCP servers. Pay for capabilities and weighted requests."
    >
      <Head>
        <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>
      </Head>
      <main className="pricingPage">
        <section className="pricingHero">
          <div className="container pricingHeroInner">
            <p className="pricingKicker">HAPI MCP pricing</p>
            <h1>
              Keep your API estate AI-ready.
              <br />
              <strong>Do not create another software estate.</strong>
            </h1>
            <p>
              AI can generate MCP code. It does not remove the work of securing,
              deploying, testing, updating, and retiring every generated server.
              HAPI keeps your existing API contract at the center.
            </p>
            <a
              className="button button--primary button--lg"
              href="#production-conversation"
            >
              Talk about production capacity
            </a>
          </div>
        </section>

        <section className="pricingSection">
          <div className="container pricingDecision">
            <div>
              <p className="pricingKicker">The commercial model</p>
              <h2>
                Unlimited users. Unlimited agents. Pay for capabilities and
                requests.
              </h2>
            </div>
            <div className="pricingPaths">
              <article>
                <h3>Self-managed is free</h3>
                <p>
                  Run HAPI yourself at no cost. Engine caps throttle bursts, and
                  production use is bounded by{" "}
                  <a href={LICENSE_LIMITS_URL}>section 11 of the HAPI LICENSE</a>.
                </p>
              </article>
              <article>
                <h3>runMCP removes the operations</h3>
                <p>
                  Paid plans run on runMCP: no manual deployments or
                  monitoring, unlimited users, agents, and MCP servers, priced by
                  weighted requests.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="pricingSection pricingSectionMuted">
          <div className="container">
            <div className="pricingSectionHeading">
              <p className="pricingKicker">Production paths</p>
              <h2>
                Start without registration. Choose capacity when you are ready.
              </h2>
              <p>
                Not sure which plan is right for you? Start with the{" "}
                <a href="/pilot-accelerator">Pilot Accelerator</a>, a focused
                14-day proof before committing to a recurring plan.
              </p>
            </div>
            <div className="pricingPlans">
              {selfServePlans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} checkout={checkout} />
              ))}
            </div>
            {checkout?.selectedAddOns.has("identity") && soloIdentityOffer && (
              <p className="pricingFinePrint" data-testid="solo-identity-hint">
                No paid plan? On Solo Builder or Solo Runner, add{" "}
                {soloIdentityOffer.name} alone for {soloIdentityOffer.priceLabel}{" "}
                from its card above.
              </p>
            )}
            {checkout && (
              <p className="pricingFinePrint" data-testid="existing-customer">
                Already a customer? Change your plan or plugins in the{" "}
                <a href={billingEndpoints.portalHome}>Billing Portal</a> instead
                of buying again.
              </p>
            )}
            <table className="pricingWeights">
              <caption>Each billable operation counts as weighted requests</caption>
              <thead>
                <tr>
                  <th scope="col">Operation</th>
                  <th scope="col">Counts as</th>
                </tr>
              </thead>
              <tbody>
                {operationWeights.map((row) => (
                  <tr key={row.type}>
                    <td>{row.label}</td>
                    <td>
                      {row.weight} request{row.weight === 1 ? "" : "s"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="pricingFinePrint">
              Discovery and protocol traffic are free; tool calls made with a
              valid OAuth token count only their own weight.{" "}
              {hostedOverageBilling
                ? `Usage beyond an allowance is billed at $${overagePerMillion} per million requests.`
                : "When an allowance is used up, upgrade or talk to us about Enterprise volume."}
            </p>
          </div>
        </section>

        <section className="pricingSection">
          <div className="container pricingComparison">
            <div>
              <p className="pricingKicker">The ownership question</p>
              <h2>Generation is cheap. Ownership is not.</h2>
              <p>
                Open source and AI-generated code can reduce acquisition cost.
                They do not remove lifecycle ownership.
              </p>
            </div>
            <div className="pricingComparisonRows">
              <div>
                <h3>Build and own another MCP estate</h3>
                <ul>
                  <li>Implement and validate adapters</li>
                  <li>Operate deployment, dependencies, and upgrades</li>
                  <li>Keep API and MCP behavior synchronized</li>
                </ul>
              </div>
              <div>
                <h3>Keep APIs MCP-ready with HAPI</h3>
                <ul>
                  <li>Expose the API contract you already operate</li>
                  <li>Apply a consistent MCP runtime model</li>
                  <li>Scale the estate without pricing by tool count</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="pricingSection pricingEnterprise">
          <div className="container pricingEnterpriseInner">
            <div>
              <p className="pricingKicker">Enterprise</p>
              <h2>Grow with HAPI without paying per seat.</h2>
              <p>
                Enterprise runs self-managed, air-gapped, or hosted, with
                contracted request volume and negotiated bursts. It grows with
                five dimensions:
              </p>
              <ul className="pricingDimensions pricingRequestModel">
                <li>
                  <strong>Platform</strong>The HAPI runtime, enterprise licensing,
                  and maintenance.
                </li>
                <li>
                  <strong>Capabilities</strong>The plugins you license: Identity,
                  Interoperability, Intelligence.
                </li>
                <li>
                  <strong>Consumption</strong>Weighted requests from one shared
                  allowance, with volume discounts.
                </li>
                <li>
                  <strong>Managed services</strong>Hosting, operations, support
                  tiers, and SLAs.
                </li>
                <li>
                  <strong>Professional services</strong>Onboarding, integrations,
                  and training, outside the subscription.
                </li>
              </ul>
              <RequestEstimator />
            </div>
            <a
              className="button button--primary button--lg"
              href="#production-conversation"
            >
              Discuss Enterprise
            </a>
          </div>
        </section>

        <section className="pricingSection" id="add-ons">
          <div className="container">
            <div className="pricingSectionHeading">
              <p className="pricingKicker">Capability plugins</p>
              <h2>Add the capabilities you need, on any paid plan.</h2>
              <p>
                Plugins are never bundled into a tier. Their operations draw from
                the same request allowance at their weight.
              </p>
              <p>
                Add or remove plugins later in the Billing Portal. Additions
                apply right away with a prorated charge; removals take effect at
                the end of your billing period.
              </p>
            </div>
            <div className="pricingAddOns">
              {addOns.map((addOn) => (
                <article key={addOn.id}>
                  <h3>{addOn.name}</h3>
                  <p className="pricingPlanPeriod">{addOn.plugin} plugin</p>
                  <p className="pricingPlanPrice">{addOn.priceLabel}</p>
                  <p>{addOn.summary}</p>
                </article>
              ))}
              <article className="pricingBundle">
                <h3>{enterpriseBundle.name}</h3>
                <p className="pricingPlanPeriod">All three plugins, Enterprise</p>
                <p className="pricingPlanPrice">
                  ${enterpriseBundle.price} / month
                </p>
                <p>
                  {enterpriseBundle.discountPercent}% off the $
                  {enterpriseBundle.listPrice} list price, with contracted
                  request volume.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="pricingSection pricingPilot">
          <div className="container">
            <div className="pricingSectionHeading">
              <p className="pricingKicker">Services</p>
              <h2>We help you get there, then keep it running.</h2>
              <p>
                Managed services, support, SLAs, and professional services are
                scoped with you.{" "}
                <a href="/services">See all services</a>.
              </p>
            </div>
            <div className="pricingServices">
              {services.map((service) => (
                <article key={service.id}>
                  <p className="pricingPlanPeriod">{service.group}</p>
                  <h3>{service.name}</h3>
                  <p>{service.summary}</p>
                  <a
                    className="button button--lg pricingButtonSecondary"
                    href={service.href ?? `/pricing?interest=${encodeURIComponent(service.name)}#production-conversation`}
                  >
                    {service.href ? `Explore ${service.name}` : "Contact us"}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="pricingSection" id="production-conversation">
          <div className="container pricingFormLayout">
            <div>
              <p className="pricingKicker">Production capacity conversation</p>
              <h2>Tell us what you are keeping AI-ready.</h2>
              <p>
                We use this to recommend the right plan, add-ons, services, or
                Enterprise approach.
              </p>
            </div>
            {productionConversationReceived ? (
              <div className="pricingFormThanks" role="status">
                <CheckCircle aria-hidden />
                <h3>Thank you. Your request is on its way.</h3>
                <p>
                  We will review your production context and follow up with the
                  right next step.
                </p>
                <a
                  className="button button--lg pricingButtonSecondary"
                  href={BOOKING_URL}
                >
                  Book a call
                </a>
              </div>
            ) : (
              <form className="pricingForm" {...formProps}>
                <div className="pricingFormGrid">
                  <label>
                    Name
                    <input name="firstname" required autoComplete="name" />
                  </label>
                  <label>
                    Work email
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                    />
                  </label>
                </div>
                <div className="pricingFormGrid">
                  <label>
                    Company
                    <input name="company" autoComplete="organization" />
                  </label>
                  <label>
                    What are you considering?
                    <select
                      name="plan_interest"
                      required
                      value={interest}
                      onChange={(event) => setInterest(event.target.value)}
                    >
                      <option value="" disabled>
                        Select one
                      </option>
                      {interestOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="pricingFormGrid">
                  <label>
                    Production API estate
                    <select name="api_estate" required defaultValue="">
                      <option value="" disabled>
                        Select range
                      </option>
                      <option>One API</option>
                      <option>2–10 APIs</option>
                      <option>11–100 APIs</option>
                      <option>More than 100 APIs</option>
                    </select>
                  </label>
                  <label>
                    Deployment preference
                    <select name="deployment" required defaultValue="">
                      <option value="" disabled>
                        Select one
                      </option>
                      <option>Cloud</option>
                      <option>Private cloud</option>
                      <option>On-premises or air-gapped</option>
                      <option>Not sure yet</option>
                    </select>
                  </label>
                </div>
                <label>
                  What are you trying to enable?
                  <textarea
                    name="message"
                    rows={4}
                    placeholder="API estate, capacity, security, or migration context"
                  />
                </label>
                <input
                  type="submit"
                  className="button button--primary button--lg"
                  value="Start the conversation"
                />
              </form>
            )}
          </div>
        </section>

        <section className="pricingSection pricingSectionMuted">
          <div className="container pricingFaq">
            <p className="pricingKicker">Pricing details</p>
            <h2>Questions buyers ask</h2>
            {pricingFaqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      {sink}
    </Layout>
  );
}
