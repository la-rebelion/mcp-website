import React, { type ReactNode } from "react";
import Layout from "@theme/Layout";
import { services } from "@site/src/data/hapiPricing";
import "@site/src/css/pricing.css";

const groups = [...new Set(services.map((service) => service.group))];

const groupIntro: Record<string, string> = {
  "Managed Services & Support":
    "Recurring services that keep HAPI running for you: hosting on runMCP, operations, support tiers, and response-time commitments.",
  "Professional Services":
    "One-time or retainer engagements that get you to production faster, outside the subscription.",
};

/** Every offer here is scoped with the customer: contact only, no public price. */
function contactHref(name: string): string {
  return `/pricing?interest=${encodeURIComponent(name)}#production-conversation`;
}

export default function Services(): ReactNode {
  return (
    <Layout
      title="HAPI MCP services"
      description="Managed services, support, SLAs, and professional services for HAPI MCP and runMCP."
    >
      <main className="pricingPage">
        <section className="pricingHero">
          <div className="container pricingHeroInner">
            <p className="pricingKicker">Services</p>
            <h1>
              Get to production with us.
              <br />
              <strong>Keep running with us.</strong>
            </h1>
            <p>
              HAPI and runMCP remove most of the work of owning MCP servers. For
              what is left, such as integrations, enablement, operations and
              guaranteed support, our team works with yours.
            </p>
            <a
              className="button button--primary button--lg"
              href={contactHref("Enterprise")}
            >
              Contact us
            </a>
          </div>
        </section>

        {groups.map((group) => (
          <section className="pricingSection" key={group}>
            <div className="container">
              <div className="pricingSectionHeading">
                <p className="pricingKicker">{group}</p>
                <h2>{group}</h2>
                <p>{groupIntro[group]}</p>
              </div>
              <div className="pricingServices">
                {services
                  .filter((service) => service.group === group)
                  .map((service) => (
                    <article key={service.id}>
                      <h3>{service.name}</h3>
                      <p>{service.summary}</p>
                      {service.href && (
                        <p>
                          <a href={service.href}>Learn about {service.name}</a>
                        </p>
                      )}
                      <a
                        className="button button--lg pricingButtonSecondary"
                        href={contactHref(service.name)}
                      >
                        Contact us
                      </a>
                    </article>
                  ))}
              </div>
            </div>
          </section>
        ))}
      </main>
    </Layout>
  );
}
