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
    dto/       public input, output and error types
  domain/
    entity/    core types and the rules that always hold for them
    repo/      repo interfaces
    usecase/   one user or organizer action each
  data/
    source/    storage, network and device access
    repo/      implementations of domain/repo
    model/     stored and wire formats, and their mapping to entities
test/
  e2e/         one file per user journey
```

### Dependencies

`pnpm lint` enforces this table. If you change it, update `.oxlintrc.json` to match.

| Code in | May import from |
| --- | --- |
| `domain/` | `domain/` only |
| `data/` | `data/`, `domain/entity`, `domain/repo` |
| `api/` | `api/`, `domain/` |
| `di/` | anything |

- `domain/` does no I/O. Anything external, including the current time and randomness, comes in as an argument or through an interface in `domain/repo`.
- Use cases receive repo interfaces as arguments and never construct them.
- Repos accept and return entities. Data models never leave `data/`.
- Clients stay thin: call a use case, then map the result to an `api/dto` type. Rules belong in `domain/`.
- Entities never leave the SDK. They can hold things a player must not see, such as answers to unsolved clues.
- Failures a user can cause, such as a wrong answer, have public types in `api/dto`, so apps can handle each one.

### Repo guarantees

Every implementation of a `domain/repo` interface must keep these:

- `get` returns `undefined` when nothing matches. Storage and network failures throw.
- `GameRepo.save` creates the game, or replaces the one with the same id.
- `PlayEventRepo.add` does nothing if an event with the same id is already stored, so a retry is safe. Events are never changed or removed.
- `PlayEventRepo.list` returns events in the order they were added.
- `ClockRepo.now` gives every device in a game the same clock, not the phone's own.

A use case reads the clock once, checks the action against that time, and uses it as the event's `at`.

### Adding a feature

1. Write down its happy and sad paths (see Testing).
2. Add the entities, repo interfaces and use case in `domain/`.
3. Implement the repos, sources and models in `data/`.
4. Expose it through `api/client` and `api/dto`, then wire it in `di/`.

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
- Run the real client, use cases and repos together. Replace only what is outside the SDK, such as a remote service or the clock, by passing a fake source when creating the client.
- Don't write unit tests for individual use cases, repos, mappers or helpers. If a small piece matters, a user path exercises it.
- When fixing a bug, add or extend the user path that hits it.
