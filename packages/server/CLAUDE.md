# Server

A thin HTTP layer around the SDK, running as one Cloudflare Worker. Rules about the game belong in the SDK.

## Structure

```
src/
  index.ts      entry point: the Worker, and the API's type for the web app
  app.ts        puts the middleware and routes together
  routes/       checks the request, makes one SDK call and returns its result
  schema/       Zod checks for each request body
  middleware/   error handling, attaching the SDK
  di/           reads Cloudflare settings, loads hunts, calls createSdk
index.html      the page every path outside /api/ returns
client.ts       loads the web app from packages/web into the page
test/
  e2e/          one file per story
```

`pnpm lint` enforces this table. If you change it, update `.oxlintrc.json` to match.

| Code in | May import from |
| --- | --- |
| `index.ts` | `app.ts` |
| `app.ts` | `routes/`, `middleware/`, Hono |
| `routes/` | `schema/`, Hono, SDK types |
| `schema/` | Zod, SDK types |
| `middleware/` | `di/`, Hono, SDK types |
| `di/` | the SDK, `packages/hunts`, Cloudflare types |

- Chain route definitions, so Hono's `hc` client can infer their types.
- SDK results, refusals included, return 200 unchanged. A thrown `HTTPException` returns its own status and message; any other error returns 500 without its details.
- Import Cloudflare types by name instead of using globals, so the web app can import `Api`.

## Testing

E2E stories only, sent over HTTP to a local server. Add steps to the existing stories instead of testing one refusal on its own.
