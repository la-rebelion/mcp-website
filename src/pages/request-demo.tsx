import React, { type ReactNode } from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import { CheckCircle, Target, Clock, Wrench, MessageSquare, ShieldCheck, Lock } from 'lucide-react';
import '@site/src/css/forms-pages.css';
import { useNativeFormSink } from '@site/src/lib/hubspot';

const whatToExpect = [
  {
    icon: <Target size={22} strokeWidth={1.5} />,
    title: 'Personalized walkthrough',
    desc: 'A live demo tailored to your API stack and specific use case.',
  },
  {
    icon: <Clock size={22} strokeWidth={1.5} />,
    title: '30-minute session',
    desc: 'Focused on your key questions. No filler slides.',
  },
  {
    icon: <Wrench size={22} strokeWidth={1.5} />,
    title: 'Technical deep dive',
    desc: 'See HAPI MCP with your own OpenAPI specs — bring them if you have them.',
  },
  {
    icon: <MessageSquare size={22} strokeWidth={1.5} />,
    title: 'Open Q&A',
    desc: 'Ask anything: architecture, pricing, deployment, security, compliance.',
  },
];

const guarantees = [
  {
    icon: <ShieldCheck size={22} strokeWidth={1.5} />,
    title: 'No obligation',
    desc: 'The demo is free. No credit card. No strings attached.',
  },
  {
    icon: <Clock size={22} strokeWidth={1.5} />,
    title: 'We come prepared',
    desc: "We'll research your stack beforehand so the demo is directly relevant to you.",
  },
  {
    icon: <Lock size={22} strokeWidth={1.5} />,
    title: 'Your data is safe',
    desc: 'We never share your contact information. Period.',
  },
];

// @note: Native static <form> (no JS on submit) so the HubSpot tracking code collects it as a non-HubSpot form.
// The hidden iframe sink keeps the page in place. See: https://knowledge.hubspot.com/forms/use-non-hubspot-forms

export default function RequestDemo(): ReactNode {
  const { submitted, formProps, sink } = useNativeFormSink();

  return (
    <Layout
      title="Request a Demo"
      description="Explore HAPI MCP and runMCP with a walkthrough tailored to your APIs and deployment requirements.">
      <Head>
        <meta property="og:title" content="Request a HAPI MCP Demo" />
        <meta
          property="og:description"
          content="Get a personalized walkthrough of HAPI MCP and runMCP, from API contracts to deployment management."
        />
      </Head>
      <main>

      {/* Hero */}
      <section className="mcpHero mcpDemoHero">
        <div className="container">
          <span className="mcpSectionBadge">Live Demo</span>
          <h1 className="mcpHeroTitle">
            See HAPI MCP<br />
            <strong>In Action</strong>
          </h1>
          <p className="mcpHeroSubtitle">
            A personalized walkthrough of the HAPI Stack.<br />
            Explore the path from <strong>API contract to running MCP tools</strong>.
          </p>
        </div>
      </section>

      {/* Form + Sidebar */}
      <section className="mcpSection">
        <div className="container">
          <div className="mcpDemoLayout">

            {/* Form card */}
            <div className="mcpDemoFormCard">
              {submitted ? (
                <div className="mcpFormThanks">
                  <CheckCircle className="mcpFormThanksIcon" />
                  <h2>Demo Request Received!</h2>
                  <p>
                    Thanks for reaching out. A member of our team will contact you within one
                    business day to schedule your personalized demo.
                  </p>
                  <p className="mcpExitFooter">Check your inbox for a confirmation email.</p>
                </div>
              ) : (
                <>
                  <h2 className="mcpDemoFormTitle">Request Your Demo</h2>
                  <p className="mcpDemoFormSubtitle">We'll reach out within 1 business day.</p>

                  <form {...formProps} className="mcpRequestDemo">

                    <div className="mcpFormGrid" style={{ marginBottom: '0.6rem' }}>
                      <div>
                        <label htmlFor="rd-firstname" className="mcpLabel">First Name *</label>
                        <input
                          id="rd-firstname"
                          name="firstname"
                          type="text"
                          placeholder="First name"
                          required
                          className="mcpExitInput"
                        />
                      </div>
                      <div>
                        <label htmlFor="rd-lastname" className="mcpLabel">Last Name</label>
                        <input
                          id="rd-lastname"
                          name="lastname"
                          type="text"
                          placeholder="Last name"
                          className="mcpExitInput"
                        />
                      </div>
                    </div>

                    <label htmlFor="rd-email" className="mcpLabel">Work Email *</label>
                    <input
                      id="rd-email"
                      name="email"
                      type="email"
                      placeholder="you@company.com"
                      required
                      className="mcpExitInput"
                      style={{ marginBottom: '0.6rem' }}
                    />

                    <div className="mcpFormGrid" style={{ marginBottom: '0.6rem' }}>
                      <div>
                        <label htmlFor="rd-company" className="mcpLabel">Company</label>
                        <input
                          id="rd-company"
                          name="company"
                          type="text"
                          placeholder="Your company"
                          className="mcpExitInput"
                        />
                      </div>
                      <div>
                        <label htmlFor="rd-jobtitle" className="mcpLabel">Role / Title</label>
                        <input
                          id="rd-jobtitle"
                          name="jobtitle"
                          type="text"
                          placeholder="e.g., CTO, Lead Engineer"
                          className="mcpExitInput"
                        />
                      </div>
                    </div>

                    <label htmlFor="rd-phone" className="mcpLabel">Phone</label>
                    <input
                      id="rd-phone"
                      name="phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      className="mcpExitInput"
                      style={{ marginBottom: '0.6rem' }}
                    />

                    <label htmlFor="rd-message" className="mcpLabel">What would you like to see?</label>
                    <textarea
                      id="rd-message"
                      name="message"
                      placeholder="Describe your use case or any specific questions for the demo..."
                      className="mcpExitInput"
                      style={{ minHeight: 90, marginBottom: '0.75rem', resize: 'vertical' }}
                    />

                    <input
                      type="submit"
                      value="Request My Demo →"
                      className="mcpFormSubmit"
                    />
                  </form>

                  <p className="mcpExitFooter" style={{ marginTop: '1rem' }}>
                    We respect your privacy. Your info is used solely to schedule your demo.
                  </p>
                </>
              )}
            </div>

            {/* Sidebar */}
            <div>
              <p className="mcpDemoSidebarTitle">What to expect</p>
              <div className="mcpDemoExpectList">
                {whatToExpect.map((item, i) => (
                  <div key={i} className="mcpDemoExpect">
                    <div className="mcpDemoExpectIcon" aria-hidden>{item.icon}</div>
                    <div>
                      <div className="mcpDemoExpectTitle">{item.title}</div>
                      <div className="mcpDemoExpectDesc">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mcpDemoTrustBlock">
                <h4>Built around your requirements</h4>
                <p>
                  Bring your API specification and deployment questions. We’ll walk through
                  tool exposure, authentication, and the role of runMCP in managing your servers.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Guarantees */}
      <section className="mcpSection mcpSection--alt">
        <div className="container">
          <div className="mcpSectionHeader">
            <h2 className="mcpSectionTitle">Before we meet</h2>
            <p className="mcpSectionSubtitle">
              A focused conversation about your integration and deployment requirements.
            </p>
          </div>
          <div className="mcpDemoGuarantees">
            {guarantees.map((g, i) => (
              <div key={i} className="mcpDemoGuarantee">
                <div className="mcpDemoGuaranteeIcon" aria-hidden>{g.icon}</div>
                <h4>{g.title}</h4>
                <p>{g.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </main>
      {sink}
    </Layout>
  );
}
