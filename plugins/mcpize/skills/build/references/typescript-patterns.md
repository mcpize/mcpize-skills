# TypeScript SDK v2

Start from [typescript/default](https://github.com/mcpize/templates/tree/main/typescript/default). Read the generated package.json and lockfile before adding dependencies. For existing v1 projects, keep the current transport until migration is in scope. Follow the [SDK migration guide](https://ts.sdk.modelcontextprotocol.io/v2/migration/upgrade-to-v2). Avoid mixing v1 imports and v2 packages.

## Extend the default

- `src/index.ts` listens on the configured host and port and shuts down the app.
- `src/server.ts` defines the server factory and HTTP handlers. Register new tools in the factory, before it returns the server. Keep that factory shared across both protocol generations. Preserve validation, content negotiation, the original request body and per-request state.
- `src/tools.ts` contains pure functions. Import them with the same ESM pattern as the existing tools. Add tests next to the generated tests.

For example, after importing a pure `lookup` function, register a read-only tool.

```ts
server.registerTool(
  "lookup_item",
  {
    description: "Read a public catalog item by its exact ID.",
    inputSchema: z.strictObject({ id: z.string().trim().min(1).max(64) }),
    outputSchema: z.object({ id: z.string(), title: z.string() }),
    annotations: { readOnlyHint: true },
  },
  async ({ id }) => {
    const item = await lookup(id)
    if (!item) return { isError: true, content: [{ type: "text", text: "Unknown item." }] }
    return { structuredContent: item, content: [{ type: "text", text: JSON.stringify(item) }] }
  },
)
```

Return only approved fields. Validate upstream data, enforce authorization before querying and set timeouts. Paginate large results with bounded limits. Retry only transient idempotent operations, with a cap. Keep raw exceptions, responses, IDs and credentials out of logs. Include a safe method name, duration and status instead.

## Choose a specialized template

For per-request charging, inspect [typescript/billing-events](https://github.com/mcpize/templates/tree/main/typescript/billing-events). Keep the charge in the current request context. Check concurrent, failed and uncharged requests. Never use global mutable billing state.

For notifications follow [Events](events.md). For generated APIs, keep the generated transport and update operations behind it. Treat regeneration as a separate reviewable change in a fresh directory. Check both JSON and SSE parsing when changing transport behavior.
