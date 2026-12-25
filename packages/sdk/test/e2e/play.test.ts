import { expect, test } from "vitest";
import type { AnswerDto } from "../../src/index";
import { openFile, photoFile, sendFile, uploadFile, videoFile } from "./support/files";
import { getOpenQuestIds, getValue } from "./support/results";
import { gameId, players, setUpGame } from "./support/sample-game";
import { MINUTE_MS, sampleHunt, secrets } from "./support/sample-hunt";

const photo: AnswerDto = { type: "media", media: [{ id: "photo-1", kind: "photo" }] };
const finalePhoto: AnswerDto = { type: "media", media: [{ id: "finale.jpg", kind: "photo" }] };
const video: AnswerDto = { type: "media", media: [{ id: "video-1", kind: "video" }] };
const write = (text: string): AnswerDto => ({ type: "text", text });

const accepted = { ok: true, value: { status: "accepted" } };
const incorrect = { ok: true, value: { status: "incorrect" } };

function createSecretKeeper(...found: string[]) {
  const revealed = new Set(found);
  return {
    reveal: (...texts: string[]) => {
      for (const text of texts) revealed.add(text);
    },
    check: <T>(response: T): T => {
      const received = JSON.stringify(response);
      const hidden = [...secrets.acceptedAnswers, ...secrets.hintTexts, ...secrets.questTitles].filter(
        (secret) => !revealed.has(secret),
      );
      expect(hidden.filter((secret) => received.includes(secret))).toEqual([]);
      return response;
    },
  };
}

test("a team plays through to the finale, recovering from its mistakes, while the other team stays where it was", async () => {
  const { sdk, clock } = await setUpGame({ started: true });
  const ruby = sdk.player(players.ruby);
  const rory = sdk.player(players.rory);
  const bella = sdk.player(players.bella);
  const red = createSecretKeeper("Crimson Archway");
  const blue = createSecretKeeper("Cobalt Fountain");

  red.check(getValue(await sdk.getTeam({ gameId, teamId: "red" })));
  expect(red.check(getValue(await ruby.getProgress()))).toMatchObject({
    openQuests: [{ id: "first-red", title: "Crimson Archway", answerType: "media" }],
    submissions: [],
    score: 0,
  });

  expect(
    red.check(await ruby.submitAnswer({ requestId: "red-1", questId: "text", answer: write("Is this it?") })),
  ).toEqual({ ok: false, reason: "questNotOpen" });
  expect(
    red.check(await ruby.submitAnswer({ requestId: "red-2", questId: "first-red", answer: write("We are here") })),
  ).toEqual({ ok: false, reason: "wrongAnswerType" });
  expect(
    red.check(
      await ruby.submitAnswer({ requestId: "red-3", questId: "first-red", answer: { type: "media", media: [] } }),
    ),
  ).toEqual({ ok: false, reason: "emptyAnswer" });
  expect(red.check(getValue(await ruby.getProgress()))).toMatchObject({ submissions: [], score: 0 });

  expect(await ruby.startUpload({ mediaId: "photo-1", contentType: "application/pdf" })).toEqual({
    ok: false,
    reason: "unsupportedFileType",
  });
  expect(await uploadFile(ruby, "photo-1", photoFile)).toBe(200);
  expect(red.check(await ruby.submitAnswer({ requestId: "red-4", questId: "first-red", answer: photo }))).toEqual(
    accepted,
  );
  red.reveal("Cobalt Fountain", "Emerald Greenhouse", "Whispering Plaque");
  expect(red.check(getValue(await rory.getProgress())).score).toBe(10);
  expect(await getOpenQuestIds(rory)).toEqual(["first-red", "first-blue", "first-green", "text"]);

  expect(
    red.check(await rory.submitAnswer({ requestId: "red-5", questId: "text", answer: write("Velvet Penguin") })),
  ).toEqual(incorrect);
  expect(red.check(await rory.submitAnswer({ requestId: "red-6", questId: "media", answer: video }))).toEqual({
    ok: false,
    reason: "questNotOpen",
  });
  expect(red.check(getValue(await rory.getProgress())).score).toBe(10);
  expect(await getOpenQuestIds(rory)).toEqual(["first-red", "first-blue", "first-green", "text"]);

  expect(
    red.check(await rory.submitAnswer({ requestId: "red-7", questId: "text", answer: write(" velvet pelican! ") })),
  ).toEqual(accepted);
  red.reveal("Upside-Down Postcard");
  expect(red.check(getValue(await ruby.getProgress())).score).toBe(90);
  expect(await getOpenQuestIds(ruby)).toEqual(["first-red", "first-blue", "first-green", "text", "media"]);

  const { url: videoUrl } = getValue(await ruby.startUpload({ mediaId: "video-1", contentType: "video/mp4" }));
  expect(await sendFile(videoUrl, photoFile)).toBe(403);
  expect(await sendFile(videoUrl, videoFile)).toBe(200);
  expect(red.check(await ruby.submitAnswer({ requestId: "red-8", questId: "media", answer: video }))).toEqual(accepted);
  expect(red.check(getValue(await ruby.getProgress())).score).toBe(250);
  expect(await getOpenQuestIds(ruby)).not.toContain("finale");

  const photoUrl = red.check(getValue(await rory.getMediaUrl({ teamId: "red", mediaId: "photo-1" }))).url;
  expect(await openFile(photoUrl)).toEqual(photoFile);
  const videoViewUrl = red.check(getValue(await rory.getMediaUrl({ teamId: "red", mediaId: "video-1" }))).url;
  expect(await openFile(videoViewUrl)).toEqual(videoFile);
  expect(red.check(await rory.getMediaUrl({ teamId: "red", mediaId: "made-up" }))).toEqual({
    ok: false,
    reason: "mediaNotFound",
  });
  for (const mediaId of ["photo-1", "made-up"]) {
    expect(blue.check(await bella.getMediaUrl({ teamId: "red", mediaId }))).toEqual({
      ok: false,
      reason: "gameNotOver",
    });
  }

  expect(blue.check(getValue(await bella.getProgress()))).toMatchObject({
    openQuests: [{ id: "first-blue" }],
    submissions: [],
    score: 0,
  });

  clock.advance(30 * MINUTE_MS);
  red.reveal("Midnight Lighthouse", "Look for the striped sail");
  blue.reveal("Midnight Lighthouse", "Look for the striped sail");
  const { openQuests } = red.check(getValue(await ruby.getProgress()));
  expect(openQuests.find(({ id }) => id === "timed")?.openHints).toMatchObject([{ text: "Look for the striped sail" }]);
  expect(
    red.check(await ruby.submitAnswer({ requestId: "red-9", questId: "timed", answer: write("marmalade-comet") })),
  ).toEqual(accepted);
  red.reveal("Champagne Carousel");
  expect(red.check(getValue(await rory.getProgress())).score).toBe(570);
  expect(await getOpenQuestIds(rory)).toContain("finale");

  expect(await uploadFile(rory, "finale.jpg", photoFile)).toBe(200);
  expect(
    red.check(await rory.submitAnswer({ requestId: "red-10", questId: "finale", answer: finalePhoto })),
  ).toEqual(accepted);
  const finished = red.check(getValue(await ruby.getProgress()));
  expect(finished.score).toBe(1210);
  expect(finished.submissions.map(({ playerId, questId, status }) => [playerId, questId, status])).toEqual([
    ["ruby", "first-red", "accepted"],
    ["rory", "text", "incorrect"],
    ["rory", "text", "accepted"],
    ["ruby", "media", "accepted"],
    ["ruby", "timed", "accepted"],
    ["rory", "finale", "accepted"],
  ]);

  expect(blue.check(getValue(await bella.getProgress()))).toMatchObject({ submissions: [], score: 0 });
  expect(await getOpenQuestIds(bella)).toEqual(["first-blue", "timed"]);
});

test("a stuck team opens hints in order by paying and waiting, pays once for each, and solves the quest", async () => {
  const { sdk, clock } = await setUpGame({ started: true });
  const ruby = sdk.player(players.ruby);
  const rory = sdk.player(players.rory);
  const red = createSecretKeeper("Crimson Archway");
  const getTextQuest = async () => {
    const { openQuests } = red.check(getValue(await ruby.getProgress()));
    return openQuests.find(({ id }) => id === "text");
  };
  const getScore = async () => red.check(getValue(await ruby.getProgress())).score;

  expect(
    red.check(await ruby.buyHint({ requestId: "early", questId: "text", hintId: "text-hint-1" })),
  ).toEqual({ ok: false, reason: "questNotOpen" });
  red.check(await ruby.submitAnswer({ requestId: "photo", questId: "first-red", answer: photo }));
  red.reveal("Cobalt Fountain", "Emerald Greenhouse", "Whispering Plaque");
  const openedAt = clock.now();
  expect(await getTextQuest()).toMatchObject({
    openHints: [],
    nextHint: { id: "text-hint-1", type: "forPoints", cost: 3 },
  });

  expect(
    red.check(await ruby.buyHint({ requestId: "skip-ahead", questId: "text", hintId: "text-hint-3" })),
  ).toEqual({ ok: false, reason: "hintNotNext" });
  expect(await getScore()).toBe(10);

  red.reveal("Search beside the tallest oak");
  const bought = await Promise.all([
    ruby.buyHint({ requestId: "ruby-buys", questId: "text", hintId: "text-hint-1" }),
    rory.buyHint({ requestId: "rory-buys", questId: "text", hintId: "text-hint-1" }),
  ]);
  for (const hint of bought) {
    expect(getValue(red.check(hint))).toMatchObject({ id: "text-hint-1", text: "Search beside the tallest oak" });
  }
  expect(await getScore()).toBe(7);

  expect(
    red.check(await rory.buyHint({ requestId: "impatient", questId: "text", hintId: "text-hint-2" })),
  ).toEqual({ ok: false, reason: "hintNotForSale" });
  clock.advance(10 * MINUTE_MS - 1);
  expect(await getTextQuest()).toMatchObject({
    openHints: [{ id: "text-hint-1" }],
    nextHint: { id: "text-hint-2", type: "timed", opensAt: openedAt + 10 * MINUTE_MS },
  });

  clock.advance(1);
  red.reveal("Count seven steps northward");
  expect(await getTextQuest()).toMatchObject({
    openHints: [{ id: "text-hint-1" }, { id: "text-hint-2", text: "Count seven steps northward" }],
    nextHint: { id: "text-hint-3", type: "forPoints", cost: 5 },
  });
  expect(await getScore()).toBe(7);

  expect(
    red.check(await rory.submitAnswer({ requestId: "solved", questId: "text", answer: write("velvet pelican") })),
  ).toEqual(accepted);
  red.reveal("Upside-Down Postcard");
  expect(
    red.check(await ruby.buyHint({ requestId: "too-late", questId: "text", hintId: "text-hint-3" })),
  ).toEqual({ ok: false, reason: "questAlreadyPassed" });
  expect(await getScore()).toBe(87);
  expect(await getOpenQuestIds(ruby)).toContain("media");
});

test("a player on bad signal sends each answer again, even after time runs out, and it counts once", async () => {
  const { sdk, clock } = await setUpGame({ started: true });
  const ruby = sdk.player(players.ruby);
  const firstPhoto = { requestId: "photo", questId: "first-red", answer: photo };
  const wrongGuess = { requestId: "guess", questId: "text", answer: write("Velvet Penguin") };
  const lastAnswer = { requestId: "last-answer", questId: "text", answer: write("velvet pelican") };

  expect(await Promise.all([ruby.submitAnswer(firstPhoto), ruby.submitAnswer(firstPhoto)])).toEqual([
    accepted,
    accepted,
  ]);
  getValue(await ruby.startUpload({ mediaId: "photo-1", contentType: "image/jpeg" }));
  expect(await ruby.submitAnswer(wrongGuess)).toEqual(incorrect);
  expect(await ruby.submitAnswer(wrongGuess)).toEqual(incorrect);
  expect(getValue(await ruby.getProgress())).toMatchObject({
    submissions: [{ id: "photo" }, { id: "guess" }],
    score: 10,
  });

  clock.advance(sampleHunt.durationMs - 1);
  const sentAt = clock.now();
  expect(await ruby.submitAnswer(lastAnswer)).toEqual(accepted);
  clock.advance(5 * MINUTE_MS);
  expect(await ruby.submitAnswer(lastAnswer)).toEqual(accepted);

  const { url } = getValue(await ruby.getMediaUrl({ teamId: "red", mediaId: "photo-1" }));
  await expect(openFile(url)).rejects.toThrow("404");
  expect(await uploadFile(ruby, "photo-1", photoFile)).toBe(200);
  expect(await openFile(url)).toEqual(photoFile);

  const { submissions, score } = getValue(await ruby.getProgress());
  expect(submissions.map(({ id }) => id)).toEqual(["photo", "guess", "last-answer"]);
  expect(submissions.at(-1)).toMatchObject({ submittedAt: sentAt, status: "accepted" });
  expect(score).toBe(90);
});

test("a player opens the other team's link, can't act for that team, and plays on with their own", async () => {
  const { sdk } = await setUpGame({ started: true });
  const ruby = sdk.player(players.ruby);
  const bellaOnRed = sdk.player({ ...players.bella, teamId: "red" });
  const bella = sdk.player(players.bella);
  const refused = { ok: false, reason: "playerNotFound" };

  expect(await ruby.submitAnswer({ requestId: "red-photo", questId: "first-red", answer: photo })).toEqual(accepted);
  expect(
    await bellaOnRed.submitAnswer({ requestId: "wrong-team-photo", questId: "first-blue", answer: photo }),
  ).toEqual(refused);
  expect(await bellaOnRed.buyHint({ requestId: "wrong-team-hint", questId: "text", hintId: "text-hint-1" })).toEqual(
    refused,
  );
  expect(await bellaOnRed.startUpload({ mediaId: "photo-1", contentType: "image/jpeg" })).toEqual(refused);
  expect(await bellaOnRed.getMediaUrl({ teamId: "red", mediaId: "photo-1" })).toEqual(refused);
  const { openQuests, submissions, score } = getValue(await ruby.getProgress());
  expect(submissions).toMatchObject([{ id: "red-photo", playerId: "ruby" }]);
  expect(openQuests.find(({ id }) => id === "text")?.openHints).toEqual([]);
  expect(score).toBe(10);

  expect(await bella.submitAnswer({ requestId: "blue-photo", questId: "first-blue", answer: photo })).toEqual(accepted);
  expect(getValue(await bella.getProgress())).toMatchObject({ submissions: [{ playerId: "bella" }], score: 20 });
  expect(getValue(await ruby.getProgress()).score).toBe(10);
});

test("a team still playing when time runs out can't submit or buy, and keeps what it earned", async () => {
  const { sdk, clock } = await setUpGame({ started: true });
  const ruby = sdk.player(players.ruby);
  const timeUp = { ok: false, reason: "gameNotRunning" };

  expect(await ruby.submitAnswer({ requestId: "photo", questId: "first-red", answer: photo })).toEqual(accepted);
  const hint = getValue(await ruby.buyHint({ requestId: "hint", questId: "text", hintId: "text-hint-1" }));
  clock.advance(sampleHunt.durationMs - 1);
  expect(await ruby.submitAnswer({ requestId: "guess", questId: "text", answer: write("Velvet Penguin") })).toEqual(
    incorrect,
  );
  const lastProgress = getValue(await ruby.getProgress());
  expect(lastProgress.score).toBe(7);

  clock.advance(1);
  expect(await ruby.submitAnswer({ requestId: "late", questId: "text", answer: write("velvet pelican") })).toEqual(
    timeUp,
  );
  expect(await ruby.buyHint({ requestId: "late-hint", questId: "text", hintId: "text-hint-3" })).toEqual(timeUp);
  expect(getValue(await ruby.getProgress())).toEqual(lastProgress);
  expect(lastProgress.openQuests.find(({ id }) => id === "text")?.openHints).toContainEqual(hint);
});
