import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import { marketingHeadTags } from "./marketing.config";

const isDevelopment = process.env.NODE_ENV !== "production";
const billingPublicOrigin =
  process.env.BILLING_PUBLIC_ORIGIN ??
  (isDevelopment ? "http://localhost:8787" : "https://billing.mcp.com.ai");
const publicSiteOrigin =
  process.env.PUBLIC_SITE_ORIGIN ??
  (isDevelopment ? "http://localhost:3000" : "https://mcp.com.ai");
// Starter and Pro start Stripe Checkout only when the build sets HAPI_SELF_SERVE_CHECKOUT=true;
// otherwise their cards book a call. Rollback: rebuild without it (and close the billing gate).
const selfServeCheckout = process.env.HAPI_SELF_SERVE_CHECKOUT === "true";
// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)
const config: Config = {
  title: "MCP.com.ai",
  tagline:
    "Connect your APIs to AI with HAPI MCP. Deploy and manage MCP servers with runMCP. Developer infrastructure from La Rebelion Labs.",
  favicon: "img/favicon.ico",

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: "https://mcp.com.ai",
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: "/",

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: "la-rebelion",
  projectName: "mcp-website",

  onBrokenLinks: "throw",
  // onBrokenLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    localeConfigs: {
      en: {
        label: "English",
        htmlLang: "en-US",
      },
      es: {
        label: "Español",
        htmlLang: "es-MX",
      },
    },
  },
  trailingSlash: false,
  customFields: {
    billingPublicOrigin,
    publicSiteOrigin,
    selfServeCheckout,
  },

  presets: [
    [
      "classic",
      {
        // Blog‑only mode
        docs: false,
        blog: {
          routeBasePath: "/",
          blogTitle: "MCP Insights",
          blogDescription:
            "Deep dives into Model Context Protocol: limits, misconceptions, patterns, and tools.",
          showReadingTime: true,
          feedOptions: {
            type: ["rss", "atom"],
            xslt: true,
          },
          // Useful options to enforce blogging best practices
          onInlineTags: "warn",
          onInlineAuthors: "warn",
          onUntruncatedBlogPosts: "warn",
          blogSidebarCount: 0,
        },
        theme: {
          customCss: ["./src/css/custom.css", "./src/css/site-shell.css"],
        },
        sitemap: {
          lastmod: "date",
          changefreq: "weekly",
          priority: 0.5,
          ignorePatterns: ["/tags/**"],
          filename: "sitemap.xml",
          createSitemapItems: async (params) => {
            const { defaultCreateSitemapItems, ...rest } = params;
            const items = await defaultCreateSitemapItems(rest);
            return items.filter((item) => !item.url.includes("/page/"));
          },
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: "img/make-mcp-hapi.png",
    colorMode: {
      respectPrefersColorScheme: true,
      defaultMode: "light",
      disableSwitch: false,
    },
    navbar: {
      title: "MCP.com.ai",
      hideOnScroll: false,
      items: [
        {
          type: "dropdown",
          label: "Products",
          position: "left",
          items: [
            { href: "https://hapi.mcp.com.ai", label: "HAPI MCP" },
            { href: "https://run.mcp.com.ai", label: "runMCP" },
            { href: "https://qbot.mcp.com.ai", label: "QBot" },
            { to: "/#products", label: "Explore the platform" },
          ],
        },
        { to: "/services", label: "Services", position: "left" },
        { to: "/pricing", label: "Pricing", position: "left" },
        { href: "https://docs.mcp.com.ai", label: "Docs", position: "left" },
        { to: "/archive", label: "Insights", position: "left", activeBaseRegex: "^/(archive|page|tags)" },
        { to: "/request-demo", label: "Contact", position: "right" },
        { href: "https://run.mcp.com.ai", label: "Open runMCP", position: "right", className: "navbar-cta" },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Products",
          items: [
            { label: "HAPI MCP", href: "https://hapi.mcp.com.ai" },
            { label: "runMCP", href: "https://run.mcp.com.ai" },
            { label: "QBot", href: "https://qbot.mcp.com.ai" },
            { label: "Pricing", to: "/pricing" },
          ],
        },
        {
          title: "Resources",
          items: [
            { label: "Documentation", href: "https://docs.mcp.com.ai" },
            { label: "Engineering insights", to: "/archive" },
            { label: "GitHub", href: "https://github.com/mcp-com-ai/hapimcp" },
            { label: "Newsletter", to: "/get-the-news" },
          ],
        },
        {
          title: "Company",
          items: [
            { label: "La Rebelion Labs", href: "https://rebelion.la" },
            { label: "Services", to: "/services" },
            { label: "Build an MCP integration", to: "/get-my-mcp" },
            { label: "Contact", to: "/request-demo" },
          ],
        },
        {
          title: "Legal",
          items: [
            { label: "Privacy", to: "/privacy" },
            { label: "Terms", to: "/terms" },
            { label: "Cookie settings", href: "/privacy#cookie-settings" },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} MCP.com.ai · Developer infrastructure by <a href="https://rebelion.la">La Rebelion Labs</a>. runMCP is a solution by MCP.com.ai.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
    algolia: {
      // The application ID provided by Algolia
      appId: "IWEZFBB82X",
      // Public API key: it is safe to commit it
      apiKey: "19cbd092be35d848a2645241f4538018",
      indexName: "HAPI MCP Blog",
      // Optional: see doc section below
      contextualSearch: true,
      // Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
      externalUrlRegex: "clawne\\.me|clawster\\.my|rebelion\\.la",
      // Optional: Algolia search parameters
      searchParameters: {},
      // Optional: path for search page that enabled by default (`false` to disable it)
      searchPagePath: "search",
      // Optional: whether the insights feature is enabled or not on Docsearch (`false` by default)
      insights: false,
      // Optional: whether you want to use the new Ask AI feature (undefined by default)
      //... other Algolia params
    },
  } satisfies Preset.ThemeConfig,
  clientModules: [
    require.resolve("./src/clientModules/hubspotRoute.ts"),
    require.resolve("./src/marketing/clientModule.ts"),
  ],
  scripts: [
    {
      src: "https://js.hsforms.net/forms/embed/v2.js",
      async: true,
    },
  ],
  headTags: marketingHeadTags(isDevelopment),
  themes: ["@docusaurus/theme-mermaid"],
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },
};

export default config;
