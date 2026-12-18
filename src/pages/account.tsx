import React, { type ReactNode } from "react";
import Layout from "@theme/Layout";
import { useBillingEndpoints } from "@site/src/lib/billing";
import "@site/src/css/pricing.css";

// Self-service customers manage licenses and billing in the Billing Portal.
export default function Account(): ReactNode {
  const billingEndpoints = useBillingEndpoints();
  return (
    <Layout
      title="Your HAPI account"
      description="Access your HAPI production license and billing."
    >
      <main className="pricingPage accountPage">
        <section className="pricingHero">
          <div className="container pricingHeroInner">
            <p className="pricingKicker">HAPI account</p>
            <h1>Your license and billing live in the Billing Portal.</h1>
            <p>
              Sign in with the email you used at Checkout. You will get a
              one-time code by email; no password is needed.
            </p>
            <p>
              Just paid? Activation completes when Stripe confirms the payment,
              usually within a minute. The portal shows "Activation pending"
              until then, and you can download your license as soon as it is
              active.
            </p>
            <p data-testid="solo-builder-license">
              Bought HAPI Identity on Solo Builder? Download the license from
              the Billing Portal and run <code>hapi license import</code> on
              your HAPI server. It keeps the Solo Builder limits and adds
              per-user OAuth.
            </p>
            <a
              className="button button--primary button--lg"
              href={billingEndpoints.portalHome}
              data-testid="billing-portal-link"
            >
              Open the Billing Portal
            </a>
          </div>
        </section>
      </main>
    </Layout>
  );
}
