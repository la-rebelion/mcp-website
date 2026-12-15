---
name: mcp-blog-image
description: Generate branded editorial cover images for mcp.com.ai Docusaurus blog posts. Use when a blog post or series needs an image that illustrates its technical argument and can serve as the post hero and social preview.
---

# Generate an mcp.com.ai blog image

Work from the mcp-website root. Read the target post’s introduction, takeaways, relevant technical sections, and conclusion. Summarize the post in one sentence, then turn that sentence into one diagram with a clear reading order. Use the post’s own terms and show what moves between layers, who makes decisions, or what changes from one state to the next. Choose the few relationships that distinguish the article from its neighbors.

## Visual direction

Inspect the target series’ existing covers and select the closest style references from these site assets:

- [MCP shadow implementations](../../static/img/mcp-with-no-shadows/mcp-shadow-implementation.png) for an architecture diagram and an outlined takeaway.
- [MCP with No Shadows](../../static/img/mcp-with-no-shadows/mcp-with-no-shadows.png) for the series layout and the mcp.com.ai mark.
- [API-first vs MCP-first](../../static/img/blog/api-first-vs-mcp-first.png) for a layered contract-to-tools composition.
- [Deterministic workflows](../../static/img/blog/api-to-mcp-with-determinisitic-flows.png) for ordered steps and clear connector arrows.
- [MCP multiplication tax](../../static/img/blog/mcp-multiplication-tax.png) for strong headline hierarchy and selective amber emphasis.

Match the dark navy circuit-board background, thin cyan paths, softly illuminated technical panels, and restrained orange accents. Keep the two-tone mcp.com.ai lockup in the upper left, the diagram on the left, and a compact text panel on the right. A subtle curved cyan-to-orange edge can divide the panels. Use bold uppercase sans-serif headline text in cyan and white with selective orange emphasis. When the article has a concise takeaway, give it an orange keyline. Keep supporting copy and diagram labels short enough to read at thumbnail size.

Aim for a wide PNG around 1200 × 630. Leave breathing room near the top and bottom because the post header caps the displayed image at 280 px and center-crops it when needed. Keep the core diagram, headline, and takeaway near the vertical center.

## Generate and integrate

1. Use ImageGen with the closest covers as style references. Ask for an original composition, specify exact headline, takeaway, and diagram labels, and describe the meaning and direction of connectors. Skip decorative copy, pseudo-code, and unrelated icons.
2. Inspect the output at its intended aspect ratio, in a shallow hero crop, and at thumbnail size. Check brand spelling, readable labels, connector direction, and agreement with the article. Regenerate with a targeted correction if needed.
3. Save the selected PNG under `static/img/<series>/<post-slug>.png`, following the series’ established asset location where it has one. For a guides post, use `static/img/guides/<post-slug>.png`.
4. Set the target post’s frontmatter `image: /img/<series>/<post-slug>.png`. The site uses it for social metadata and the post header, so a second inline copy is unnecessary. Verify the built post and image path when a build is available.

For a batch with an explicit review checkpoint, generate only the designated sample and wait for feedback before creating the remaining covers.
