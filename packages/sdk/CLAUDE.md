# SDK

Business logic for running a scavenger hunt. No UI, and nothing specific to one hunt.

## Architecture

The SDK follows clean architecture. Create folders as code needs them.

```
src/
  index.ts     public entry point; only re-exports the public parts of api/ and di/
  di/          wires sources, repos and use cases; exports the function that creates the SDK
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
- Entities never leave the SDK, because they can hold things a player must not see, such as answers to unsolved clues. The one exception is `Hunt` and the types it is made of, which are exported as types because hunts are written with them.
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

## Testing

Write E2E tests only. Each test follows a path a user can take, from start to outcome.

1. **Define the paths first.** List the happy paths (the user gets what they came for) and the sad paths (something stops them, and what they see instead).
2. **Test each path.** Use one test per path, named after it, and one file per user journey in `test/e2e/`.

For example, the journey "answer a clue":

- Happy: a player submits the right answer and the next clue unlocks.
- Sad: a player submits a wrong answer, is told so, and stays on the same clue.
- Sad: a player submits an answer after the hunt has ended and is told it is over.

Rules:

- Call the SDK only through its public entry point, and assert only on what a user could observe.
- Run the real client, use cases and repos together. Replace only what is outside the SDK, such as a remote service or the clock, by passing a fake to `createSdk`.
- Don't write unit tests for individual use cases, repos, mappers or helpers. If a small piece matters, a user path exercises it.
- When fixing a bug, add or extend the user path that hits it.
