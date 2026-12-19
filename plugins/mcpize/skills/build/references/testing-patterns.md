# Verify the generated project

Use the project's scripts and lockfile. Start in the generated directory, with no production credentials. Replace example tool names with the server's real operations.

| Project | Build and automated checks |
|---|---|
| TypeScript | `npm ci`, `npm test`, `npm run build` |
| Node webhook clock | `npm ci`, `npm test` |
| Python default or OpenAPI | `uv sync --frozen`, `uv run --frozen pytest` |
| Python Poll | `uv sync --frozen`, `uv run --frozen python -m unittest discover -s tests -v` |

## HTTP and client verification

1. Start the server in a separate terminal with `mcpize dev` or the template's start command. Use the actual host, path and port it prints. Check `GET /health`. Keep the test local.
2. Run `npm run test:smoke` where supplied, with the same PORT as the running server. For Events, `mcpize dev --events` (CLI 1.4+) checks discovery without sending any events. See [events.md](events.md).
3. For old clients test `initialize`, `notifications/initialized`, `tools/list` and `tools/call`. For modern clients use SDK negotiation via `server/discover` with the protocol metadata it expects. Check the returned protocol and actual tool content. An HTTP 200 can contain a protocol error or a failed tool.
4. Test valid data, missing fields, bounds, upstream 401, 429 and timeout, an absent principal, and two interleaved users. Verify no cross-user caching, signing data, charges or sensitive logs. Reject duplicate writes safely.
5. For a live test use authorized operations and synthetic data. Label mock, local and production evidence separately. Clean up the specific subscription and processes you created. Record unresolved conditions.

## TypeScript Unit Tests (vitest)

The template already includes `vitest` in devDependencies and `"test": "vitest run"` in package.json scripts. The template's `tests/tools.test.ts` has example tests — replace them with tests for your actual tools.

### Testing pure tool logic

```typescript
// tests/tools.test.ts
import { describe, it, expect } from "vitest";

// Import the pure function from tools.ts, not the MCP handler
import { calculateScore } from "../src/tools.js";

describe("calculateScore", () => {
  it("returns a score between 0 and 100", () => {
    const result = calculateScore({ value: 50, max: 100 });
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it("handles edge case: zero value", () => {
    const result = calculateScore({ value: 0, max: 100 });
    expect(result.score).toBe(0);
  });

  it("handles edge case: max value", () => {
    const result = calculateScore({ value: 100, max: 100 });
    expect(result.score).toBe(100);
  });
});
```

> **ethers.js v6 note**: If your server uses `ethers.isAddress()` for Ethereum address validation, be aware that v6 validates EIP-55 checksums on mixed-case addresses. In tests, use all-lowercase addresses (e.g., `"0x742d35cc6634c0532925a3b844bc9e7595f2bd59"`) or get the correct checksum via `getAddress("0x...")`. Mixed-case with wrong checksums will silently fail validation.

### Cache isolation in tests

If your tools use caching (`@cacheable/node-cache` / `cachetools`), cache state persists between test runs. Mock the cache to prevent cross-test contamination:

**TypeScript (vitest):**
```typescript
// Mock cache — prevents tests from reading each other's cached results
vi.mock("../src/lib/cache.js", async () => {
  const actual = await vi.importActual<typeof import("../src/lib/cache.js")>("../src/lib/cache.js");
  return {
    ...actual,
    getCached: vi.fn().mockReturnValue(undefined),
    setCached: vi.fn(),
  };
});
```

**Python (pytest):** Use a fresh cache instance per test via a fixture in `conftest.py`, or mock with `unittest.mock.patch`.

### Mocking API calls

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the fetch function
vi.stubGlobal("fetch", vi.fn());

describe("fetchData tool", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns parsed data from API", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ items: [{ id: 1 }] }),
    });

    const result = await fetchDataHandler({ query: "test" });
    expect(result.structuredContent.results).toHaveLength(1);
  });

  it("returns error on API failure", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    const result = await fetchDataHandler({ query: "test" });
    expect(result.isError).toBe(true);
  });
});
```

## Python Unit Tests (pytest)

### Testing pure tool functions

```python
# tests/test_tools.py
from your_server.tools import hello, echo, calculate_score


def test_hello_returns_greeting():
    result = hello("World")
    assert result["message"] == "Hello, World! Welcome to MCP."


def test_echo_returns_text_and_timestamp():
    result = echo("test")
    assert result["echo"] == "test"
    assert "timestamp" in result


def test_calculate_score_range():
    result = calculate_score(value=50, max_value=100)
    assert 0 <= result["score"] <= 100


def test_calculate_score_zero():
    result = calculate_score(value=0, max_value=100)
    assert result["score"] == 0
```

### Testing async tools

```python
# tests/test_async_tools.py
import pytest
from unittest.mock import AsyncMock, patch

from your_server.tools import fetch_data


@pytest.mark.asyncio
async def test_fetch_data_success():
    mock_response = AsyncMock()
    mock_response.json.return_value = {"items": [{"id": 1}]}
    mock_response.raise_for_status = lambda: None

    with patch("your_server.tools.httpx.AsyncClient") as mock_client:
        mock_client.return_value.__aenter__.return_value.get.return_value = mock_response
        result = await fetch_data("test query")

    assert len(result["results"]) == 1


@pytest.mark.asyncio
async def test_fetch_data_api_error():
    with patch("your_server.tools.httpx.AsyncClient") as mock_client:
        mock_client.return_value.__aenter__.return_value.get.side_effect = Exception("Connection error")
        result = await fetch_data("test query")

    assert "error" in result
```

### pytest config (pyproject.toml)

Already configured in the template:

```toml
[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]

[dependency-groups]
dev = ["pytest>=8.0", "pytest-asyncio>=0.24", "ruff>=0.8"]
```
