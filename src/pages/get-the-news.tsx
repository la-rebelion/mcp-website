import React, { type ReactNode } from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import { CheckCircle, Zap, Wrench, Bot, Mail } from 'lucide-react';
import '@site/src/css/forms-pages.css';
import { useNativeFormSink } from '@site/src/lib/hubspot';

const benefits = [
  {
    icon: <Zap size={22} strokeWidth={1.5} />,
    title: 'Early Access',
    desc: 'Be first to know about new HAPI Stack features, CLI updates, and beta releases.',
  },
  {
    icon: <Wrench size={22} strokeWidth={1.5} />,
    title: 'Developer Insights',
    desc: 'Deep dives into MCP architecture, OpenAPI patterns, and production best practices.',
  },
  {
    icon: <Bot size={22} strokeWidth={1.5} />,
    title: 'AI Tools Landscape',
    desc: 'Curated roundups on the MCP ecosystem, new clients, and AI tooling trends.',
  },
  {
    icon: <Mail size={22} strokeWidth={1.5} />,
    title: 'Exclusive Offers',
    desc: 'Special pricing, lifetime deals, and beta invites only for subscribers.',
  },
];

// @note: Native static <form> (no JS on submit) so the HubSpot tracking code collects it as a non-HubSpot form.
// The hidden iframe sink keeps the page in place. See: https://knowledge.hubspot.com/forms/use-non-hubspot-forms

export default function GetTheNews(): ReactNode {
  const { submitted, formProps, sink } = useNativeFormSink();

  return (
    <Layout
      title="Get the Newsletter"
      description="Stay updated with the latest HAPI Stack developments, MCP tooling news, and exclusive developer insights. No spam, ever.">
      <Head>
        <meta property="og:title" content="MCP.com.ai engineering updates" />
        <meta
          property="og:description"
          content="Get practical engineering articles, product updates, and implementation guides from MCP.com.ai."
        />
      </Head>
      <main>

      {/* Hero */}
      <section className="mcpHero mcpNewsHero">
        <div className="container">
          <span className="mcpSectionBadge">Newsletter</span>
          <h1 className="mcpHeroTitle">
            Engineering updates.<br />
            <strong>Direct to your inbox.</strong>
          </h1>
          <p className="mcpHeroSubtitle">
            Join developers building production-ready MCP integrations.<br />
            <strong>No fluff. No spam. Just signal.</strong>
          </p>
        </div>
      </section>

      {/* Form + Benefits */}
      <section className="mcpSection">
        <div className="container">
          <div className="mcpNewsLayout">

            {/* Form card */}
            <div className="mcpNewsFormCard">
              {submitted ? (
                <div className="mcpFormThanks">
                  <CheckCircle className="mcpFormThanksIcon" />
                  <h2>Subscription received</h2>
                  <p>
                    Thanks for subscribing. We'll send you the latest HAPI Stack news, insights, and
                    exclusive offers — straight to your inbox.
                  </p>
                  <p className="mcpExitFooter">Check your inbox for a confirmation email.</p>
                </div>
              ) : (
                <>
                  <h2 className="mcpNewsFormTitle">Get the Newsletter</h2>
                  <p className="mcpNewsFormSubtitle">One focused email per week. Unsubscribe anytime.</p>

                  <form {...formProps} className="mcpSubscribeToNews">
                    <div className="mcpFormGrid" style={{ marginBottom: '0.6rem' }}>
                      <div>
                        <label htmlFor="gtn-firstname" className="mcpLabel">First Name</label>
                        <input
                          id="gtn-firstname"
                          name="firstname"
                          type="text"
                          placeholder="Your first name"
                          className="mcpExitInput"
                        />
                      </div>
                      <div>
                        <label htmlFor="gtn-lastname" className="mcpLabel">Last Name</label>
                        <input
                          id="gtn-lastname"
                          name="lastname"
                          type="text"
                          placeholder="Your last name"
                          className="mcpExitInput"
                        />
                      </div>
                    </div>

                    <label htmlFor="gtn-email" className="mcpLabel">Email *</label>
                    <input
                      id="gtn-email"
                      name="email"
                      type="email"
                      placeholder="you@company.com"
                      required
                      className="mcpExitInput"
                      style={{ marginBottom: '0.75rem' }}
                    />

                    <input
                      type="submit"
                      value="Subscribe — It's Free →"
                      className="mcpFormSubmit"
                    />
                  </form>

                  <p className="mcpExitFooter" style={{ marginTop: '1rem' }}>
                    No spam, ever. Unsubscribe with one click. We respect your privacy.
                  </p>
                </>
              )}
            </div>

            {/* Benefits sidebar */}
            <div>
              <p className="mcpNewsBenefitsTitle">What you'll get</p>
              <div className="mcpNewsBenefitsList">
                {benefits.map((b, i) => (
                  <div key={i} className="mcpNewsBenefit">
                    <div className="mcpNewsBenefitIcon" aria-hidden>{b.icon}</div>
                    <div>
                      <div className="mcpNewsBenefitTitle">{b.title}</div>
                      <div className="mcpNewsBenefitDesc">{b.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      </main>
      {sink}
    </Layout>
  );
}
