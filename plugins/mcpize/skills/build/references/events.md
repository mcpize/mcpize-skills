# MCP Events in build

Select a template by how the client receives an event. A billing event is an accounting action. It never creates an MCP subscription.

| Client | Template | Expected discovery |
|---|---|---|
| Cursor-based polling | [typescript/events](https://github.com/mcpize/templates/tree/main/typescript/events) or [python/events](https://github.com/mcpize/templates/tree/main/python/events) | `clock-tick`, Poll, optional parity filter |
| ChatGPT event-triggered cloud task | [node/chatgpt-webhook-clock](https://github.com/mcpize/templates/tree/main/node/chatgpt-webhook-clock) | `clock.tick`, Webhook, empty arguments |

Use native Streamable HTTP. Verify `server/discover` advertises `io.modelcontextprotocol/events` and `events/list` describes the selected delivery mode, input and payload schemas. CLI 1.4+ shows names and delivery modes with `mcpize dev --events`. Inspect the full `events/list` response for schemas. Preserve ordinary tools and check legacy `initialize` independently. MCPize does not relay `events/stream`.

## Poll

Run `mcpize init clock-py --template python/events` in a fresh directory. From clock-py run `uv sync --frozen`, then `uv run --frozen python src/server.py`. In another terminal in clock-py run `uv run --frozen python scripts/check_clock.py`. The client can also check the TypeScript clock on the same host and port. Only run one clock per port.

Start `events/poll` with a null cursor. Save the opaque cursor after processing the full batch, including an empty one. Keep filters and caller identity constant. Honor `hasMore`, `nextPollMs` and any gateway backoff. Replay the previous cursor and verify stable event IDs. Deduplicate per subscription. If `truncated` is true, reconcile using the authoritative state, here `clock_now`. To stop, cancel the client loop. Private events require authorization on every read and cursors bound to the principal and filters.

## Webhook

From an unlinked directory use `mcpize init clock-demo --template node/chatgpt-webhook-clock`. Enter clock-demo and run `npm test`. Local tests cover callback verification, signing, expiry, user isolation and cancellation. The template accepts only the MCPize inbox, on a private origin. Do not remove destination checks or expose that origin directly.

For an authorized live check follow [the setup guide](https://mcpize.com/docs/mcp-events). Connect the Gateway URL with OAuth in a workspace allowing custom MCP servers, event-triggered cloud tasks and the demo write tool. Ask the first chat to subscribe to `clock.tick` with empty filters, without generating a tick. Check Scheduled for an active event task. In a second chat using the same account and plugin, request one `emit_test_tick` with empty arguments. Compare the UTC timestamp with task history. Inbox acceptance alone cannot establish that ChatGPT ran the task. Pause and verify `events/unsubscribe`, then remove temporary resources if authorized.

For a real publisher, store per-user grants durably with encrypted secrets and expiration. Verify the signed challenge and bind the callback to the authenticated subscriber. Sign exact bytes using [the webhook contract](https://developers.openai.com/plugins/build/mcp-events). Reuse event IDs across retries, recheck permissions on renewal and stop on expiry or cancellation. The sample uses memory for at most 15 minutes per grant. A restarted or replicated container can lose that state.

## Hosting

Authenticated Events are automatic on compatible Starter, Pro and Team servers. A marketplace purchase does not add hosting entitlement. Free hosting returns `MCP_EVENTS_PAID_HOSTING_REQUIRED`. Check [live account limits](https://mcpize.com/docs/mcp-events#limits) before provisioning. Budget empty polls, subscription changes, active subscriptions, accepted events and retry attempts across all servers. Respect HTTP 429 and Retry-After. Never change a user's plan to make a test pass.
