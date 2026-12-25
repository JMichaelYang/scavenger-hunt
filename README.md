# scavenger-hunt

A webapp for running scavenger hunts with friends.

## Packages

| Package | Purpose |
| --- | --- |
| [`packages/sdk`](packages/sdk) | Business logic for running a hunt. No UI. |
| [`packages/server`](packages/server) | HTTP API around the SDK, on Cloudflare Workers. |
| [`packages/web`](packages/web) | Web UI built on the SDK. Not tied to any one hunt. |
| [`packages/hunts`](packages/hunts) | Hunt content, with one folder per hunt under `src/`. |

## Development

Requires Node 24+ and pnpm.

```sh
pnpm install
pnpm typecheck
pnpm lint
pnpm test
```

To run the server at http://localhost:8787, with a local database and file storage and no Cloudflare account:

```sh
cp packages/server/.dev.vars.example packages/server/.dev.vars
pnpm --filter @scavenger-hunt/server dev
```
