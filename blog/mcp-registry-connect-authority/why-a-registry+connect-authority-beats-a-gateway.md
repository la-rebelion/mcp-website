---
title: "Why a Registry + Connect Authority Beats a Gateway"
description: "A comparison of MCP Registry as a Connect Authority versus traditional MCP Gateway architectures."
image: /img/mcp-connect-authority/mcp-connect-authority-beats-gateway-v2.png
tags: [architecture, connect-authority, mcp-registry]
keywords: [mcp,registry,connect authority,gateway,hapi,architecture]
---

In the world of MCP (Model Context Protocol), two architectural patterns often come up for discussion: using a [Registry](https://registry.modelcontextprotocol.io) as a Connect Authority versus deploying a traditional Gateway. While both approaches aim to manage and secure connections between clients and servers, they do so in fundamentally different ways.

In this article, we will explore why the **MCP Registry + Connect Authority** model often outperforms the traditional Gateway approach.

<!-- truncate-->

:::info Updated December 2026
Earlier versions of this comparison assumed a custom **Connect Descriptor** that clients requested from the Registry. The HAPI implementation uses **standard MCP OAuth** instead: a separate **Connect Authority** issues short-lived access tokens for one MCP server, and clients need no changes. The Registry stays a catalog. The comparison below reflects the model as it ships; see [The MCP Connect Authority](/mcp-registry-connect-authority).
:::

A gateway **centralizes runtime traffic**. A connect authority **centralizes permission**.  
Considering that the HAPI MCP servers already enforce auth, policy, rate limits, and observability, a proxy gateway is mostly cost and risk.

:::tip
Aren't MCP Servers already proxying traffic to backends?
:::

Here's the **"Why Registry + Connect Authority beats a gateway"** comparison chart that breaks down the key dimensions:

## Why Connect Authority beats a traditional MCP Gateway

| Dimension                 | Traditional MCP Gateway<br/><small>&lt;&lt;proxy data-plane&gt;&gt;</small>                 | Registry + Connect Authority<br/><small>&lt;&lt;OAuth token + direct connect&gt;&gt;</small>                                                | Why it wins                                             |
| ------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| What it is                | One endpoint that **proxies** MCP traffic                  | The Authority grants **permission** (a short-lived token for one server); traffic goes **direct** to the server; the Registry handles discovery | You get control without becoming the hot path           |
| Traffic path              | Client → **Gateway** → Server                              | Client → **Server** (after a standard MCP OAuth sign-in)                                                  | No latency tax, no bandwidth bottleneck                 |
| Scaling                   | Must scale for **all requests**                            | Scales for **sign-ins and renewals only**                                                                 | Control-plane load is tiny vs data-plane load           |
| Reliability blast radius  | Gateway outage = everything breaks                         | Authority outage affects **new sign-ins and enrollments**; running servers keep serving within their current tokens and rights | Fewer "all systems down" moments                        |
| Security boundary         | Centralized, attractive target                             | Distributed enforcement at HAPI servers; the Authority governs access and never sees payloads             | Smaller attack surface, less sensitive runtime exposure |
| Moderation / revocation   | Usually possible, but requires proxying or complex routing | **Revoke** a server or client → no new tokens; issued ones expire within 5–10 minutes                     | Predictable cut-off without a proxy                     |
| Auth termination          | Often at gateway (adds complexity + secrets)               | Tokens validated at the **HAPI server**; upstream secrets stay encrypted in the Authority                  | Keeps secrets and policy where they belong              |
| Policy / RBAC             | Centralized policy engine needed                           | Enforced by **HAPI**: token scope, licensed features and signed capacity                                  | No duplicated policy stack                              |
| Rate limiting             | Central choke point; risks noisy-neighbor                  | Per-server / per-tenant at HAPI                                                                           | Better isolation and fairness                           |
| Observability             | Centralized, but expensive and noisy                       | HAPI produces real runtime telemetry; the Authority audits enrollments and administrative actions         | Signals are cleaner and cheaper                         |
| Multi-tenancy             | Requires strict separation at gateway                      | Natural with per-tenant realms + HAPI enforcement                                                         | Tenant governance without a monolith                    |
| Data privacy              | Gateway can see payloads (risk)                                     | Neither the Registry nor the Authority sees tool payloads                                                 | Big win for trust + compliance                          |
| Implementation complexity | Medium-to-high (proxy, routing, retries, SSE quirks)       | Low-to-medium (standard OAuth + local token validation)                                                   | Fewer moving parts, fewer outages                       |
| Vendor lock-in risk       | Often higher (gateway semantics creep)                     | Lower (standard MCP authorization; servers and clients remain standard)                                   | You can swap implementations later                      |
| Best fit                  | Centralized platform teams who want full proxy control     | Ecosystems + enterprises that want governance **without** data-plane                                      | Scales socially and technically                         |

---

## When you *still* want a gateway

Well, sometimes a gateway is still useful.  
You may still want a proxy gateway when you need:

* protocol bridging (stdio ↔ HTTP) - `stdio` is legacy and we enforce HTTP natively, `stdio` is not supported
* multi-protocol consolidation (gRPC + HTTP + websockets)
* deep traffic transformation (e.g., SOAP ↔ REST)
* deep payload inspection / transformation
* single endpoint requirements for legacy network constraints
* centralized caching of tool results (rare)

But for **streamable HTTP only + HAPI enforced servers**, the connect authority model is the cleaner default.

With that said, you can always pair both patterns: use a Connect Authority *and* deploy gateways where needed. They're not mutually exclusive. What matters is that you separate **permission** (the Connect Authority) from **enforcement** (HAPI servers), and avoid becoming a fragile, high-risk data-plane bottleneck.

What about you? Have you used either pattern? Share your experiences in the comments!

*Be HAPI*, and stay tuned for more MCP architecture deep dives. Go Rebels! ✊🏼
