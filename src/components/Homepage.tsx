import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import type { Props as BlogListProps } from '@theme/BlogListPage';
import { ArrowRight, Check, Copy, FileCode2, Layers3, Network, Server, ShieldCheck, Terminal } from 'lucide-react';
import styles from './Homepage.module.css';

const installCommand = 'curl -fsSL https://get.mcp.com.ai/hapi.sh | bash';

function InstallCommand() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(installCommand);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }
  return (
    <div className={styles.install}>
      <span className={styles.installLabel}>Start with the HAPI CLI</span>
      <div className={styles.command}>
        <code><span aria-hidden="true">$ </span>{installCommand}</code>
        <button type="button" onClick={copyCommand} aria-label="Copy HAPI install command" title="Copy install command">
          {status === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
        </button>
      </div>
      <span className={styles.copyStatus} role="status">
        {status === 'copied' ? 'Install command copied.' : status === 'error' ? 'Select the command to copy it manually.' : 'HAPI CLI · macOS & Linux'}
      </span>
    </div>
  );
}

function Architecture() {
  return (
    <div className={styles.architecture} role="img" aria-label="Architecture: AI clients connect to HAPI MCP, which calls your existing APIs. runMCP manages MCP deployments separately from tool traffic.">
      <div className={styles.diagramHeader}><span className={styles.statusDot} /> API TO MCP ARCHITECTURE <span>MCP</span></div>
      <div className={styles.diagramBody} aria-hidden="true">
        <div className={styles.controlPlane}>
          <Network size={21} />
          <div><strong>runMCP</strong><span>Deploy & manage</span></div>
          <span className={styles.smallLabel}>CONTROL PLANE</span>
        </div>
        <div className={styles.managementLine}><span>deployment management</span></div>
        <div className={styles.runtime}><Server size={23} /><div><strong>HAPI MCP</strong><span>Your API contract, exposed as tools</span></div><span className={styles.runtimeTag}>RUNTIME</span></div>
        <div className={styles.trafficLine}><span>tool calls</span><span>API requests</span></div>
        <div className={styles.endpoints}>
          <div><Terminal size={20} /><strong>AI clients</strong><span>MCP-compatible agents</span></div>
          <div><Layers3 size={20} /><strong>Your APIs</strong><span>Existing business logic</span></div>
        </div>
      </div>
      <div className={styles.diagramFooter}><ShieldCheck size={16} aria-hidden="true" /> Tool traffic stays between clients and runtimes.</div>
    </div>
  );
}

const capabilities = [
  { icon: FileCode2, title: 'Start with your API contract', text: 'Use an OpenAPI specification to define the operations available to AI clients. Keep business logic in the services you already maintain.' },
  { icon: Network, title: 'Manage the deployment lifecycle', text: 'Use runMCP to organize MCP servers, publish tools, and manage deployments from a dedicated control plane.' },
  { icon: ShieldCheck, title: 'Keep boundaries explicit', text: 'Choose which operations to expose and configure access for your environment. Your API remains responsible for its authorization and business rules.' },
];

export default function Homepage({ items }: { items: BlogListProps['items'] }) {
  const runMcpMark = useBaseUrl('/img/brand/runmcp-mark.svg');
  const { collectAnchor } = useBrokenLinks();
  ['platform', 'products', 'how-it-works', 'insights'].forEach(collectAnchor);
  return (
    <main className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <p className={styles.eyebrow}>MCP.COM.AI <span>/</span> DEVELOPER INFRASTRUCTURE</p>
            <h1 id="home-title">Your APIs.<br />Ready for <span>AI.</span><br />Under your control.</h1>
            <p className={styles.heroLead}>Connect your existing APIs to AI clients with Model Context Protocol. Build with HAPI MCP. Deploy and manage with runMCP.</p>
            <div className={styles.actions}>
              <Link className="button button--primary" href="https://run.mcp.com.ai">Explore runMCP <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link className={`button ${styles.secondary}`} href="https://docs.mcp.com.ai">Read the docs</Link>
            </div>
            <InstallCommand />
          </div>
          <Architecture />
        </div>
      </section>

      <div className={styles.familyBar}>
        <div className="container">
          <span>Developer infrastructure from <a href="https://rebelion.la">La Rebelion Labs <ArrowRight size={14} aria-hidden="true" /></a></span>
          <span>OpenAPI contracts <span className={styles.separator}>/</span> MCP tools <span className={styles.separator}>/</span> Your infrastructure</span>
        </div>
      </div>

      <nav className={styles.sectionNav} aria-label="Homepage sections">
        <div className="container">
          <a href="#platform">Platform</a><a href="#products">Products</a><a href="#how-it-works">How it works</a><a href="#insights">Insights</a>
          <Link to="/request-demo">Talk to our team <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
      </nav>

      <section id="platform" className={styles.section} aria-labelledby="platform-title">
        <div className="container">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>BUILT AROUND YOUR APIS</p><h2 id="platform-title">Extend your stack.<br />Keep what works.</h2></div>
            <p>Bring your API contracts, services, and deployment requirements. Add an MCP interface without moving your business logic into the agent.</p>
          </div>
          <div className={styles.capabilities}>
            {capabilities.map(({ icon: Icon, title, text }) => (
              <div key={title} className={styles.capability}>
                <Icon size={25} strokeWidth={1.5} aria-hidden="true" /><h3>{title}</h3><p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="products" className={`${styles.section} ${styles.productSection}`} aria-labelledby="products-title">
        <div className="container">
          <p className={styles.eyebrow}>THE MCP.COM.AI PRODUCT FAMILY</p>
          <h2 id="products-title">From API contract to running tools.</h2>
          <div className={styles.products}>
            <div className={styles.productCard}>
              <div className={styles.productLabel}><Server size={25} aria-hidden="true" /><span>API TOOLS</span></div>
              <h3>HAPI MCP</h3><p>Turn your OpenAPI specifications into tools that MCP-compatible clients can discover and call.</p>
              <ul><li>Build on existing API contracts</li><li>Connect compatible AI clients</li><li>Work from the CLI or your own infrastructure</li></ul>
              <Link href="https://hapi.mcp.com.ai">Explore HAPI MCP <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className={`${styles.productCard} ${styles.runMcp}`}>
              <div className={styles.productLabel}><img src={runMcpMark} width="36" height="36" alt="" /><span>DEPLOYMENT CONTROL PLANE</span></div>
              <h3><span>run</span>MCP</h3><p>A solution by MCP.com.ai for deploying and managing MCP servers from one place.</p>
              <ul><li>Organize servers and published tools</li><li>Manage deployments and endpoints</li><li>Keep management separate from tool traffic</li></ul>
              <Link href="https://run.mcp.com.ai">Explore runMCP <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
          <p className={styles.productNote}>Need a terminal interface? <a href="https://qbot.mcp.com.ai">Explore QBot <ArrowRight size={14} aria-hidden="true" /></a></p>
        </div>
      </section>

      <section id="how-it-works" className={styles.section} aria-labelledby="workflow-title">
        <div className="container">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>A PRACTICAL PATH TO MCP</p><h2 id="workflow-title">Define. Connect. Operate.</h2></div>
            <Link href="https://docs.mcp.com.ai">Read the implementation guide <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <ol className={styles.steps}>
            <li><span>01</span><h3>Define your tools</h3><p>Start with an OpenAPI specification. Review the operations and data you want to make available.</p></li>
            <li><span>02</span><h3>Connect a client</h3><p>Run HAPI MCP, configure authentication, and test the tools with your MCP-compatible client.</p></li>
            <li><span>03</span><h3>Manage deployments</h3><p>Bring your servers into runMCP to manage their deployment lifecycle as your requirements grow.</p></li>
          </ol>
        </div>
      </section>

      <section id="insights" className={`${styles.section} ${styles.insights}`} aria-labelledby="insights-title">
        <div className="container">
          <div className={styles.sectionHeading}>
            <div><p className={styles.eyebrow}>FROM THE ENGINEERING TEAM</p><h2 id="insights-title">Notes from the field.</h2></div>
            <Link to="/archive">All insights <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className={styles.articles}>
            {items.map(({ content: Content }) => {
              const { metadata } = Content;
              return (
                <article key={metadata.permalink}>
                  <time dateTime={metadata.date}>{new Date(metadata.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time>
                  <h3><Link to={metadata.permalink}>{metadata.title}</Link></h3>
                  <p>{metadata.description}</p>
                  <Link to={metadata.permalink} aria-label={`Read article: ${metadata.title}`}>Read article <ArrowRight size={16} aria-hidden="true" /></Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.contact} aria-labelledby="contact-title">
        <div className="container">
          <div><p className={styles.eyebrow}>BUILD WITH US</p><h2 id="contact-title">Bring your APIs. Let’s find the right path.</h2><p>Explore the tools yourself or talk through your integration with our team.</p></div>
          <div className={styles.actions}><Link to="/request-demo" className="button button--primary">Talk to our team <ArrowRight size={17} aria-hidden="true" /></Link><Link to="/get-the-news">Get engineering updates</Link></div>
        </div>
      </section>
    </main>
  );
}
