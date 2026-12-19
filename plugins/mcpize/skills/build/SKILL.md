---
name: build
description: "Build, extend or test an MCP server for MCPize from a user request, codebase or brief. Use for TypeScript SDK v2, Python FastMCP, OpenAPI conversion, billing, MCP Events polling, ChatGPT webhook tasks, OAuth or deployment configuration. Includes local verification."
---

# Build a working MCP server

Start with the user's request, the existing code and any relevant `mcp-brief-*.md`. Follow project instructions. Resolve missing choices only if they change the design or require authorization. Reuse an existing project. Do not initialize over it.

## Choose a template

Inspect `mcpize --version` and `mcpize init --help`. The [templates repository](https://github.com/mcpize/templates) is the source of truth. Use Node.js 22.19+ for the full TypeScript collection and Python 3.11+ with uv for Python. Use `npm install -g mcpize` if an installation is needed and appropriate. Local development works without a hosting account.

| Request | Template | Guidance |
|---|---|---|
| A regular tool server | `typescript/default` or `python/default` | [TypeScript](references/typescript-patterns.md) or [Python](references/python-patterns.md) |
| Convert a REST API | `typescript/openapi` or `python/openapi` | Supply exactly one sanitized `--from-file ./api.yaml` or public `--from-url https://example.com/openapi.json` |
| Watch changes using a cursor | `typescript/events` or `python/events` | [Events](references/events.md), Poll |
| Trigger a ChatGPT task on an event | `node/chatgpt-webhook-clock` | [Events](references/events.md), Webhooks |
| Charge for a successful operation | `typescript/billing-events` | Custom billing, independent of event delivery |

For a new project choose a fresh directory outside other repositories. Run these steps separately, substituting the project name and template.

```bash
mcpize init inventory-tools --template typescript
cd inventory-tools
mcpize doctor --manifest
```

Check generated files, the reported project identity and lockfile. On a generation failure diagnose it before continuing. For an existing codebase compare with a fresh example in a separate directory and integrate only the needed parts. Keep existing APIs, billing and legacy clients working. For a retired runtime, preserve current deployments and discuss a migration separately.

## Implement and configure

1. Map each user journey to the smallest set of useful tools. Define names, descriptions, schemas, permissions, a successful example and failure behavior. Keep write actions explicit and accurately annotated. Preserve existing tool contracts unless a breaking change was requested.
2. Keep domain logic independently testable. Validate inputs and bound page size, response size, concurrency, retries and timeouts. Avoid replaying an action with side effects. Sanitize upstream errors. Key caches by user, scope and normalized request. Isolate billing state per request.
3. For an external API, verify its documentation and test an allowed read. Keep synthetic fixtures out of user-facing results. For OpenAPI, inspect generated operations and exclude unintended or destructive endpoints. Review parameter mapping, server URLs, authentication and descriptions.
4. Follow [mcpize.yaml and caller identity](references/mcpize-yaml-reference.md). Distinguish the publisher's secret from per-user credentials. Prefer managed OAuth when supported. Only trust gateway identity behind authenticated ingress. For private data, reject an absent identity. Never persist one user's token globally.
5. Keep real secrets outside the source tree. Ship placeholders in `.env.example`. Never request secret values in chat, overwrite local settings, print credentials, or include them in logs. Use the dashboard or interactive `mcpize secrets set KEY_NAME` after confirming the linked server. Check names with `mcpize secrets list`. Keep OAuth credentials, webhook signing keys, callback URLs and private tool arguments out of transcripts.
6. Implement Events only when needed. Use the [delivery and recovery checklist](references/events.md) and keep ordinary tools usable by clients without Events. Use durable storage for mutable state on replicated hosts.
7. Document configuration names, supported inputs, example outputs, local tests and permissions in the project's README. Keep setup commands copyable. Explain operational limits that affect the requested workflow.

## Verify and hand off

Run [the test sequence](references/testing-patterns.md) for this project's runtime. Exercise the actual HTTP service and compare results to the brief. If a dependency is unavailable, state which tests used fixtures and what still needs a real integration. Stop local services you started.

Report changed files, runnable commands and test results. Include the exact template path and any remaining prerequisites. Deployment and publication are distinct actions. Continue to `/mcpize:publish` only within the user's authorized scope.
