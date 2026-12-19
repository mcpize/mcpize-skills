# Python with FastMCP 4

Use [python/default](https://github.com/mcpize/templates/tree/main/python/default) for regular tools and [python/events](https://github.com/mcpize/templates/tree/main/python/events) for Poll. The default's post-init step normalizes the project name and updates the package, entry point and lock. Inspect the generated names. The OpenAPI and Events trees have their own entry points.

## Extend the default

Add a typed function in the generated package's `tools.py`, import it in `server.py` and register it beside the existing tools. Keep domain logic independent of the transport.

```python
def summarize_stock(on_hand: int, reserved: int = 0) -> dict[str, int]:
    """Return available units from nonnegative stock counts."""
    if on_hand < 0 or reserved < 0 or reserved > on_hand:
        raise ValueError("Check the stock counts")
    return {"available": on_hand - reserved}
```

Register with `mcp.tool()(summarize_stock)` after import. Add cases for zero, negative and over-reserved quantities. Describe units, bounds and side effects in the schema. Use async I/O for upstream calls. Close any shared client through the application lifecycle. Keep errors masked at the boundary and test failures.

## Operational checks

- Keep the existing HTTP route, health check, configurable port and container binding. Preserve a local loopback default.
- Use `uv add` for approved new dependencies and review the lock change. Confirm `uv sync --frozen` succeeds in a fresh checkout. Check imports after project renaming.
- Read per-user credentials inside the request, never from another user's cached client. Validate upstream response size and shape. Apply timeouts, bounded pagination and a retry budget for safe reads.
- For generated APIs, pass a sanitized local file or a public URL. Check operation allowlists before exposing tools. Reject unexpected endpoints, unsafe writes and confidential examples. Re-test after spec changes.
- For Poll use [the event checklist](events.md) and its dedicated client script.
