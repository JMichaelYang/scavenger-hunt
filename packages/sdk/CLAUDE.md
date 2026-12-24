# SDK

Business logic for running a scavenger hunt. No UI, and nothing specific to one hunt.

## Architecture

The SDK follows clean architecture. Create folders as code needs them.

```
src/
  index.ts     public entry point; only re-exports the public parts of api/ and di/
  di/          wires sources, repos and use cases; exports the function that creates a client
  api/
    client/    what apps call
  application/
    usecase/   one user or organizer action each
    repo/      repo interfaces
    dto/       public input, output and error types
  domain/
    entity/    core types and the rules that always hold for them
  data/
    source/    storage, network and device access
    repo/      implementations of application/repo
    model/     stored and wire formats, and their mapping to entities
test/
  e2e/         one file per user journey
schema.sql     every database table; the source of truth
migrations/    generated from schema.sql; never edited by hand
```

### Dependencies

`pnpm lint` enforces this table. If you change it, update `.oxlintrc.json` to match.

| Code in | May import from |
| --- | --- |
| `domain/` | `domain/` only |
| `application/` | `application/`, `domain/` |
| `data/` | `data/`, `domain/entity`, `application/repo` |
| `api/` | `api/`, `application/` |
| `di/` | anything |

- `domain/` and `application/` do no I/O and import no packages. Anything external, including the current time and randomness, comes in as an argument or through an interface in `application/repo`.
- Use cases receive repo interfaces through their constructor and never construct them.
- Repos accept and return entities. Data models never leave `data/`.
- Use cases return `application/dto` types, never entities, unlock rules, locked hints or accepted answers.
- Clients stay thin: call a use case and return its result. Rules belong in `domain/`.
- Entities never leave the SDK. They can hold things a player must not see, such as answers to unsolved clues.
- Failures a user can cause, such as a wrong answer, have public types in `application/dto`, so apps can handle each one.

### Forms

- Entities, DTOs and models are interfaces. Use `type` only for unions and aliases, which interfaces can't express.
- Repos are interfaces in `application/repo`, with classes implementing them in `data/repo`.
- Use cases are stateless classes that take each dependency as its own constructor argument and expose `execute`. Their only fields are those dependencies, so one instance can serve concurrent requests.
- Sources are classes.
- Clients are classes.

### Adding a feature

1. Write down its happy and sad paths (see Testing).
2. Add the entities in `domain/`.
3. Add the use case, its DTOs and the repo interfaces in `application/`.
4. Implement the repos, sources and models in `data/`.
5. Expose it through `api/client`, then wire it in `di/`.

## Database

Queries are plain SQL, with no ORM. To change a table, edit `schema.sql`, then generate a migration and commit both:

```sh
pnpm --filter @scavenger-hunt/sdk generate-migration <name>
```

- Name the migration after the change, such as `add_team_color`.
- Never edit, rename or delete a file in `migrations/`. To fix a mistake, change the schema and generate another migration.
- CI fails if `schema.sql` changed without a migration.
- Mark key columns `NOT NULL`, because SQLite allows `NULL` in primary keys that aren't integers.

The command needs [Atlas](https://atlasgo.io) but no account or login. Install the version pinned in `.github/workflows/ci.yml`:

```sh
curl -sSf https://atlasgo.sh | ATLAS_VERSION=v1.4.8 sh
```

## Testing

Write E2E tests only. Each test tells the story of someone getting something done, from start to outcome.

1. **Define the paths first.** List the happy paths (the user gets what they came for) and the sad paths (something stops them, and what they see instead).
2. **Group them into stories.** Use one file per user journey in `test/e2e/`, and one test per story, named after it. Put each sad path in the story where a user would run into it, then carry on, so the test also shows that they can recover.

For example, the journey "answer a clue" has two stories:

- A player submits a wrong answer, is told so and stays on the same clue. They submit the right answer and the next clue unlocks.
- A player is still on a clue when the hunt ends. They submit an answer and are told it is over.

Rules:

- Call the SDK only through its public entry point, and assert only on what a user could observe.
- Run the real client, use cases and repos together. Replace only what is outside the SDK, such as a remote service or the clock, by passing a fake source when creating the client.
- Don't write a test that makes one call and checks one refusal. Make it a step in a story.
- Don't write unit tests for individual use cases, repos, mappers or helpers. If a small piece matters, a user path exercises it.
- When fixing a bug, add or extend the story that hits it.
