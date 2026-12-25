# Website design review

## Findings and changes

| Priority | Finding | Change |
| --- | --- | --- |
| Critical | The homepage rendered its marketing sections before `BlogLayout`. That placed the navbar and footer inside the recent-posts section. | One Docusaurus `Layout` now wraps the entire homepage. Blog pagination retains `BlogLayout`; existing article URLs are preserved. |
| High | MCP.com.ai, HAPI MCP, and runMCP competed for the same product identity. | MCP.com.ai is the main developer infrastructure site. HAPI MCP exposes API contracts as tools; runMCP is its deployment control-plane solution. La Rebelion Labs appears in the family strip and footer. |
| High | Emoji icons, pulsing calls to action, moving particles, gradient headings, and globally orange bold text made the interface visually noisy. | Lucide SVG icons, neutral typography, quiet borders, and a single orange action style. Removed reveal rules that could hide content without JavaScript. |
| High | Repeated signup forms, several equally prominent hero actions, and long overlapping feature sections obscured the next step. | Two hero actions; a product comparison; three implementation steps; three recent articles; one closing contact section. Existing newsletter and demo pages remain reachable. |
| High | Unattributed testimonials, an unverified subscriber count, and blanket claims about deployment speed and inherited governance weakened credibility. | Removed those homepage testimonials and newsletter statistics. Replaced broad promises with specific roles, configuration requirements, and deployment boundaries. |
| Medium | The landing page and runMCP used different visual conventions. | Reused runMCP's bundled Geist/Geist Mono fonts and original SVG mark. Matched its teal/orange palette, neutral surfaces, compact navigation, and restrained corners. |
| Medium | Copy-install was only a decorative button. | Added clipboard handling, success feedback, and a manual-copy fallback. |
| Medium | Secondary navigation and page structure were inconsistent. | Added homepage section navigation, grouped product links, resources/company/legal footer columns, a heading for paginated insights, and main landmarks on the three marketing form pages. Updated Spanish navbar/footer labels. |

## Design conventions

- Shared family colors: teal `#1193B0`, with darker `#0C7087` for readable links; orange `#DD5F1E`, with `#C4511A` for primary actions.
- Neutral light backgrounds with dark ink; explicit dark-mode tokens rather than inverted illustrations.
- Geist for interface and body text; Geist Mono for technical labels and commands. Font licenses are retained in `static/fonts`.
- Brand names: **MCP.com.ai**, **HAPI MCP**, **runMCP**, **La Rebelion Labs**.
- Product claims should describe implemented capabilities and distinguish management operations from tool traffic.
- New homepage styles are scoped in `Homepage.module.css`; sitewide tokens and navigation styles live in `site-shell.css`.

## References

- [Docusaurus swizzling](https://docusaurus.io/docs/swizzling): the existing blog-list override now composes the standard Layout. No copied navbar implementation is needed, preserving Docusaurus mobile navigation and keyboard behavior.
- [La Rebelion Labs](https://rebelion.la/): parent brand and product-lab relationship.
- `../run-mcp/apps/web/src/screens/Landing.tsx` and `../run-mcp/apps/web/src/reference.css`: sibling visual language.
- `../run-mcp/AGENTS.md`: implemented product scope and separation of control-plane operations from MCP tool traffic.

## Editorial follow-up

Use attributed customer evidence before bringing testimonials or adoption metrics back. Keep product availability and security language synchronized with shipped capabilities. The custom marketing content remains English, as before; a complete Spanish copy pass is separate from the localized navigation.

## Verification

- `bun run typecheck`: passed.
- `bun test`: 20 tests passed, including consent and pricing contracts.
- `bun run build`: English and Spanish production builds passed. Existing warnings remain for the pilot page's two links to `pricing?...#production-conversation` in each locale.
- Production-build browser checks: homepage at 1440, 1024, 768, 390, and 320 pixels; archive; an article; pagination; services; pricing; all three marketing form pages; Spanish homepage. Verified a single navbar/footer/main and no horizontal overflow.
- Verified section anchors, mobile product menu, archive search/reset, clipboard success/failure, keyboard skip link/product menu, cookie-settings reopening, dark mode, and visible server-rendered content without JavaScript. No browser page errors in these checks.
- Browser checks blocked third-party requests and did not submit forms or exercise external billing, search, or product services. No deployment performed.
