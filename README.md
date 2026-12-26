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

## Deploying

Each merge to `main` migrates the database and deploys the server to https://lostincancun.org. To set this up once, from `packages/server` after `pnpm exec cf auth login`:

1. In a Cloudflare account with R2 turned on, create a D1 database and an R2 bucket, both named `scavenger-hunt`. Put the database id in `cloudflare.config.ts` and `package.json`.
2. Add the domain to the account and point its nameservers at Cloudflare.
3. Create an API token from the "Edit Cloudflare Workers" template, plus D1 edit, covering the domain. Save it and the account id as the GitHub secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Create an R2 token that can read and write objects in the bucket. Put its keys in `.env.production`, which git ignores, as `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY`, with `R2_BUCKET_URL` (the bucket's S3 address) and `HOST_KEY` (a long random password for the host).
5. Let the site use the bucket, then deploy with the settings. Later deploys keep them.

```sh
pnpm exec cf r2 buckets cors replace scavenger-hunt --body "$(cat r2-cors.json)"
pnpm run migrate
pnpm run deploy --secrets-file .env.production
```
