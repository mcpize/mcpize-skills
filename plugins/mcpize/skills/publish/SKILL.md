---
name: publish
description: "Deploy a tested MCP server to MCPize, verify an existing deployment, manage listing visibility, pricing or a marketplace launch, and draft launch materials. Use for mcpize deploy, publish, installation snippets and troubleshooting."
---

# Deploy and verify a server

Determine which outcome the user requested. A deployment updates code, a listing makes a server discoverable, and a pricing decision can affect subscribers. Keep the boundaries explicit. Reuse authorization already given for this project.

## Confirm the destination

- Read the project files, changes, deployment instructions and any brief. Inspect `mcpize.yaml`, tool tests and [the quality checklist](references/quality-checklist.md). Run applicable checks even if a previous build passed. Check for local credentials and logs that could enter the upload.
- Check `mcpize whoami`. If needed, use `mcpize login` and the normal browser flow. Never read or print saved tokens. Resolve the linked server with `mcpize status` and the local project metadata. Check whether a parent Git repository has a remote. The CLI can select an existing server by remote even without `.mcpize/project.json`. Do not print embedded credentials in remote URLs.
- Compare the target account, server ID and slug with the request. For a known destination, `mcpize link --server <id>` binds this directory. Avoid forcing a relink or creating a duplicate. If a new project unexpectedly resolves to an existing deployment, stop before uploading and resolve the target. For a demo, start from a fresh directory outside an existing checkout.
- Review [hosting limits](https://mcpize.com/pricing), visibility, upstream credentials and the effect on current users. PR previews, where available, let the owner test a change without advancing production. Check custom domain routing and OAuth on the URL users actually connect to.

## Deploy when requested

Explain why the selected deployment is needed. A healthy previous revision does not prove that the local change is live. For a code-only rollout run `mcpize deploy --skip-wizard` from the project directory. Verify the deployment ID, logs, status and Gateway URL before moving on. Preserve the existing plan and visibility. Do not assume a new demo is private. Unlisting hides discovery and leaves direct access available. Bind required secrets through the dashboard or interactive CLI before testing authenticated calls.

If deployment fails, review the first relevant error and compare likely causes against the build or runtime logs. Resolve the problem before retrying. Do not delete the server to repair a failed build.

## Publish only within scope

Inspect `mcpize publish --show` first. Capture current pricing, visibility and setup state. If only deployment was requested, skip listing changes. For automatic publication only, preview with `mcpize publish --dry-run --auto` and the intended pricing options. It describes steps without showing final generated plans. For visibility changes use `--show` before and after the operation.

- Use existing terms unless the user authorized new ones. Never infer a freemium subscription from an absent price. `--auto` may mark a new unpriced server free, generate SEO and a logo, and publish. `--pricing` regenerates plans even when plans exist. Only run that path when these effects are intended. If exact prices are required, use reviewed plans and verify the resulting terms.
- Distinguish fixed, usage and hybrid subscriber plans from the publisher’s hosting tier. A free listing can have paid hosting for Events. Compare upstream cost at the quota with the developer's share. Check the current dashboard for minimums and quota rules. Do not promise seats, SLA, or tool-specific subscription gates. x402 pay-per-call and custom billing events are separate mechanisms.
- For intended visibility changes use `mcpize publish --list` or `mcpize publish --unlist` on the confirmed project. A published server can still be unlisted. Check the listing limit, grade and usefulness review where applicable. Do not claim marketplace visibility until verified.
- Inspect errors, exit status, `mcpize publish --show` and the public listing again. Record partial results. A failed publishing step must not be reported as a successful launch.

## Verify as a client

Substitute the real slug. These checks do not install into a client.

```bash
mcpize run <slug> --list --json
mcpize install <slug> --client claude-code --dry-run
```

Check one approved read-only tool with synthetic arguments. The CLI run command uses REST. Separately check the actual MCP connection over OAuth, discovery and a tool call. Use a client with the correct entitlement. For a ChatGPT task, follow the [webhook guide](https://mcpize.com/docs/mcp-events) and confirm a matching timestamp in task history. For Poll, confirm cursor replay. Stop temporary subscriptions and restore temporary settings.

For client installation, use `mcpize install <slug> --client claude-code` when requested. Other IDs are `codex`, `cursor`, `vscode` and `claude-desktop`. Report any remaining manual setup the CLI prints. Never put access keys in README snippets.

Return the deployment status, Gateway URL, verified visibility, plan changes and evidence. Draft launch materials only when useful, using [the channel examples](references/social-templates.md). Keep drafts local unless the user authorizes sending to the intended audience.
