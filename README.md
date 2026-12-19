# MCPize Skills

Three skills take an MCP server from an idea to a tested project and, if requested, a marketplace listing.

| Skill | When to use it |
|---|---|
| [/mcpize:idea](plugins/mcpize/skills/idea/SKILL.md) | Validate a workflow, data source, competitors and price assumptions. Save a brief. |
| [/mcpize:build](plugins/mcpize/skills/build/SKILL.md) | Create or extend a server, including OpenAPI, MCP Events and ChatGPT webhooks. Test tools, authorization and delivery. |
| [/mcpize:publish](plugins/mcpize/skills/publish/SKILL.md) | Check the deployment target, verify a release, review the listing and draft launch materials. |

## Install

In Claude Code run these commands, then reload the plugin or restart the session.

```text
/plugin marketplace add mcpize/mcpize-skills
/plugin install mcpize@mcpize-skills
```

For manual installation, copy the three directories under [plugins/mcpize/skills](plugins/mcpize/skills) into the skill directory supported by your agent. Keep each references directory next to its SKILL.md. The Claude plugin adds the `mcpize:` namespace. Manual installs use the host's naming convention. The [.skills manifest](.skills) lists the same directories for compatible installers.

## Try it

> /mcpize:idea Compare two ways to alert a release manager about a failed build. Verify data access and estimate operating costs.

> /mcpize:build Create a ChatGPT webhook clock using node/chatgpt-webhook-clock. Run the tests and explain how to verify one tick. Keep it local.

> /mcpize:publish Inspect the linked project and preview its current listing. Do not deploy or change pricing.

The [Events guide inside build](plugins/mcpize/skills/build/references/events.md) covers TypeScript and Python polling and the signed webhook example for ChatGPT. The [templates repository](https://github.com/mcpize/templates) is the source for `mcpize init`. For local discovery with `mcpize dev --events`, use [CLI](https://github.com/mcpize/cli) 1.4 or later. [Hosted Events](https://mcpize.com/docs/mcp-events) require an eligible paid hosting plan.

## Validate a checkout

Run `npm test` with Node.js 22+. It checks the package contents, references and CLI examples. With Claude Code installed, run `claude plugin validate plugins/mcpize`.

[MIT license](plugins/mcpize/LICENSE)
