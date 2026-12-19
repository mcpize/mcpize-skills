---
name: idea
description: "Find or validate an MCP server idea for MCPize. Use for brainstorming, competitor and API research, pricing hypotheses, feasibility checks and writing a brief before building an MCP server."
---

# Decide what to build

Start with the user's workflow and the decision they want to make. Skip discovery for an existing brief. Treat profitability, demand and price as hypotheses until there is evidence.

## Understand the problem

Reuse context. If something material is missing, group short questions with recommended options. Use the host’s question tool when available, with plain text as a fallback.

- Who repeats this task and how often? What takes time today?
- What live information, private system, deterministic computation or authorized action does an MCP server provide?
- Which APIs, data rights, languages and spending limits are available?
- Does the user need a tool on demand or a response to an event? Which client will consume it?
- Is this internal, for an open community, or for paying customers?

## Compare ideas

If exploring, propose three to five candidates and recommend one. Use [the landscape](references/mcp-landscape.md) for inspiration. Verify historical examples, prices and market shares before quoting them. For each candidate, identify the buyer, one specific job, a sample tool call, the authoritative source, acquisition effort and recurring cost. Distinguish computation, live data and transactional integrations. Apply the LLM test. Discard ideas where a general assistant can already solve the task reliably from the prompt alone. A good example can check current inventory or retrieve an authenticated build. A generic copywriting prompt provides little reason to install a server.

Compare the same criteria across candidates. If a data license, provider account or integration blocks a candidate, flag it early. For a selected idea go straight to validation.

## Check demand and feasibility

- Search MCPize with `mcpize search "topic" --json`, then check other directories, GitHub, provider docs, real customer questions and product alternatives. Parallelize independent lookups when possible. Cite live sources with dates. Separate interest from purchases. When offline, identify unverified claims.
- Verify endpoints, authentication, rate limits, license, redistribution rights, data freshness, pricing and availability. Test only safe, permitted reads with synthetic data. Label mock results explicitly. Never ask for secrets in chat. Consider user-supplied credentials or managed OAuth.
- List direct competitors, their differentiators, a gap and a small experiment to validate it. Estimate how many people might pay using explicit assumptions. Avoid invented search volume, star counts and sales.
- Check names against existing listings and common search phrases. Propose a short slug and an accurate title. Avoid unsupported claims of official affiliation and duplicate listings.
- For an event source, check what produces the event while the server is idle. Evaluate the recovery window, subscription ownership and account budget. Use [MCPize Events](https://mcpize.com/docs/mcp-events) to check limits. A cloud task in ChatGPT requires webhook delivery. A polling client needs a durable cursor. MCPize does not currently relay Push.
- Plan for restarts and multiple instances. A packaged dataset can be read locally. Mutable data that must survive a restart requires durable storage and user isolation. Include storage costs.

## Model the economics

Keep the developer's hosting plan separate from the price of using their server. Check [current pricing](https://mcpize.com/pricing). A free listing can run on paid hosting. Events require eligible paid hosting. Forecast normal and peak usage across the account. Include base hosting, upstream API costs, storage, retries, empty polls and the cost of free users.

For standard marketplace subscriptions model the developer's 80% share before expenses. At $20/month the share is $16 per subscriber before costs. Compute contribution at expected usage and again at the plan limit. Estimate break-even as fixed costs divided by positive contribution per paid user, rounded up. If contribution is zero or negative, explain which assumption must change.

Compare free access, subscriptions, metered requests or tokens, and hybrid plans. Keep x402 per-tool payments and custom billing separate from subscription quotas. Do not promise seats, SLA, custom enterprise contracts or per-tool restrictions as automatic plan features. Verify current minimums at publication. Recommend a test, never silently assign a price.

## Deliver the brief

Adapt [the brief template](references/brief.md) to the scope. Save it as `mcp-brief-<slug>.md` without overwriting existing work. Include one complete user journey, input and output examples, exclusions, source links, a cost model, risks, acceptance tests and open decisions. Name the [template](https://github.com/mcpize/templates) that fits. Prefer a small working first release.

Summarize the recommendation and the strongest reason it might fail. Hand off to `/mcpize:build` when implementation is wanted. A brief does not authorize publication.
