import { expect, test } from "vitest";
import type { AnswerDto, HostClient, TeamOverviewDto } from "../../src/index";
import { openFile, photoFile, uploadFile } from "./support/files";
import { getOpenQuestIds, getValue } from "./support/results";
import { blueTeam, gameId, greenTeam, players, redTeam, setUpGame } from "./support/sample-game";
import { MINUTE_MS, sampleHunt } from "./support/sample-hunt";
import { failNextFileDeletion } from "./support/storage";

const done = { ok: true, value: undefined };
const accepted = { ok: true, value: { status: "accepted" } };
const photo = { type: "media", media: [{ id: "photo", kind: "photo" }] } satisfies AnswerDto;

async function getTeamOverview(host: HostClient, teamId: string): Promise<TeamOverviewDto> {
  const team = getValue(await host.getGameOverview()).teams.find(({ id }) => id === teamId);
  if (!team) throw new Error(`The overview has no team "${teamId}"`);
  return team;
}

test("the host watches both teams and corrects submissions without closing the quests they opened", async () => {
  const { sdk, host, clock } = await setUpGame({ started: true });
  const startedAt = clock.now();
  const ruby = sdk.player(players.ruby);
  const rory = sdk.player(players.rory);
  const bella = sdk.player(players.bella);

  const { huntName, quests } = getValue(await host.getGameOverview());
  expect(huntName).toBe(sampleHunt.name);
  expect(quests).toEqual(
    sampleHunt.quests.map(({ id, type, title, description, images, points, answer }) => ({
      id,
      type,
      title,
      description,
      images,
      points,
      answerType: answer.type,
    })),
  );

  clock.advance(MINUTE_MS);
  expect(await ruby.submitAnswer({ requestId: "ruby-photo", questId: "first-red", answer: photo })).toEqual(accepted);
  expect(await bella.submitAnswer({ requestId: "bella-photo", questId: "first-blue", answer: photo })).toEqual(
    accepted,
  );
  expect(getValue(await host.getGameOverview()).teams).toMatchObject([
    {
      name: "Red Team",
      progress: { score: 10, submissions: [{ playerId: "ruby", questId: "first-red", status: "accepted" }] },
    },
    {
      name: "Blue Team",
      progress: { score: 20, submissions: [{ playerId: "bella", questId: "first-blue", status: "accepted" }] },
    },
  ]);

  expect(await uploadFile(ruby, "photo", photoFile)).toBe(200);
  expect(await uploadFile(ruby, "never-submitted", photoFile)).toBe(200);
  expect(await host.getMediaUrl({ teamId: "red", mediaId: "never-submitted" })).toEqual({
    ok: false,
    reason: "mediaNotFound",
  });
  expect(await host.getMediaUrl({ teamId: "purple", mediaId: "photo" })).toEqual({
    ok: false,
    reason: "teamNotFound",
  });
  const { url } = getValue(await host.getMediaUrl({ teamId: "red", mediaId: "photo" }));
  expect(await openFile(url)).toEqual(photoFile);

  const feedAfterPassing = (await getTeamOverview(host, "red")).feed;
  expect(feedAfterPassing).toMatchObject([
    { type: "questsOpened", at: startedAt + MINUTE_MS, questIds: ["first-blue", "first-green", "text"] },
    { type: "answerSubmitted", at: startedAt + MINUTE_MS, submissionId: "ruby-photo" },
    { type: "questsOpened", at: startedAt, questIds: ["first-red"] },
    { type: "gameStarted", at: startedAt },
  ]);

  clock.advance(MINUTE_MS);
  const openAfterPassing = ["first-red", "first-blue", "first-green", "text"];
  expect(await getOpenQuestIds(ruby)).toEqual(openAfterPassing);
  expect(
    await host.setSubmissionStatus({ requestId: "typo", submissionId: "missing", status: "disqualified" }),
  ).toEqual({ ok: false, reason: "submissionNotFound" });
  for (const teamId of ["red", "blue"]) {
    const submissionId = (await getTeamOverview(host, teamId)).progress.submissions[0]?.id ?? "";
    expect(
      await host.setSubmissionStatus({ requestId: `disqualify-${teamId}`, submissionId, status: "disqualified" }),
    ).toEqual(done);
  }
  for (const player of [ruby, bella]) {
    expect(getValue(await player.getProgress())).toMatchObject({
      score: 0,
      submissions: [{ status: "disqualified" }],
    });
    expect(await getOpenQuestIds(player)).toEqual(openAfterPassing);
  }

  clock.advance(MINUTE_MS);
  expect(await rory.submitAnswer({ requestId: "rory-photo", questId: "first-red", answer: photo })).toEqual(accepted);
  expect(getValue(await ruby.getProgress())).toMatchObject({
    score: 10,
    submissions: [{ status: "disqualified" }, { status: "accepted" }],
  });

  clock.advance(MINUTE_MS);
  const blueSubmissionId = (await getTeamOverview(host, "blue")).progress.submissions[0]?.id ?? "";
  expect(
    await host.setSubmissionStatus({
      requestId: "restore-blue",
      submissionId: blueSubmissionId,
      status: "accepted",
    }),
  ).toEqual(done);
  expect(getValue(await bella.getProgress())).toMatchObject({ score: 20, submissions: [{ status: "accepted" }] });

  expect(
    await ruby.submitAnswer({
      requestId: "ruby-text",
      questId: "text",
      answer: { type: "text", text: "Velvet Pelicans" },
    }),
  ).toEqual({ ok: true, value: { status: "incorrect" } });
  expect(await getOpenQuestIds(ruby)).not.toContain("media");
  const wrongAnswer = (await getTeamOverview(host, "red")).progress.submissions.find(
    ({ status }) => status === "incorrect",
  );
  expect(wrongAnswer).toMatchObject({ questId: "text", answer: { type: "text", text: "Velvet Pelicans" } });
  expect(
    await host.setSubmissionStatus({
      requestId: "accept-text",
      submissionId: wrongAnswer?.id ?? "",
      status: "accepted",
    }),
  ).toEqual(done);
  expect(getValue(await ruby.getProgress()).score).toBe(90);
  expect(await getOpenQuestIds(ruby)).toEqual([...openAfterPassing, "media"]);

  const red = await getTeamOverview(host, "red");
  expect(red.feed).toMatchObject([
    { type: "questsOpened", questIds: ["media"] },
    { type: "statusChanged", submissionId: wrongAnswer?.id, status: "accepted" },
    { type: "answerSubmitted", submissionId: wrongAnswer?.id },
    { type: "answerSubmitted", submissionId: "rory-photo" },
    { type: "statusChanged", submissionId: "ruby-photo", status: "disqualified" },
    ...feedAfterPassing,
  ]);
  expect(red.progress.submissions.map(({ id }) => id)).toEqual(["ruby-photo", "rory-photo", wrongAnswer?.id]);
  const blue = await getTeamOverview(host, "blue");
  expect(blue.progress.score).toBe(20);
  expect(blue.feed.slice(0, 2)).toMatchObject([
    { type: "statusChanged", submissionId: blueSubmissionId, status: "accepted" },
    { type: "statusChanged", submissionId: blueSubmissionId, status: "disqualified" },
  ]);
  const ids = [...red.feed, ...blue.feed].map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
});

test("a team is stuck on its first quest, so the host opens another one and the team plays on", async () => {
  const { sdk, host, clock } = await setUpGame();
  const startsAt = clock.now() + MINUTE_MS;
  expect((await getTeamOverview(host, "blue")).feed).toEqual([]);
  expect(await host.startGame({ startsAt })).toEqual(done);
  expect((await getTeamOverview(host, "blue")).feed).toEqual([]);
  clock.advance(MINUTE_MS);
  const bella = sdk.player(players.bella);
  const rescue = { requestId: "rescue", teamId: "blue", questId: "text" };

  clock.advance(10 * MINUTE_MS);
  expect((await getTeamOverview(host, "blue")).progress).toMatchObject({
    score: 0,
    submissions: [],
    openQuests: [{ id: "first-blue" }],
  });
  const openedAt = clock.now();
  expect(await host.openQuest(rescue)).toEqual(done);

  clock.advance(MINUTE_MS);
  expect(await host.openQuest(rescue)).toEqual(done);
  expect(await host.openQuest({ ...rescue, requestId: "rescue-again" })).toEqual({
    ok: false,
    reason: "questAlreadyOpen",
  });
  expect(getValue(await bella.getProgress()).openQuests).toMatchObject([
    { id: "first-blue" },
    { id: "text", openedAt },
  ]);
  expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual(["first-red"]);

  expect(await bella.buyHint({ requestId: "bella-hint", questId: "text", hintId: "text-hint-1" })).toMatchObject({
    ok: true,
  });
  const feedAfterHint = (await getTeamOverview(host, "blue")).feed;
  expect(feedAfterHint).toMatchObject([
    {
      type: "hintBought",
      at: openedAt + MINUTE_MS,
      playerId: "bella",
      questId: "text",
      hintId: "text-hint-1",
      cost: 3,
    },
    { type: "questOpenedByHost", at: openedAt, questId: "text" },
    { type: "questsOpened", at: startsAt, questIds: ["first-blue"] },
    { type: "gameStarted", at: startsAt },
  ]);

  clock.advance(MINUTE_MS);
  expect(
    await bella.submitAnswer({
      requestId: "bella-text",
      questId: "text",
      answer: { type: "text", text: "Velvet Pelican" },
    }),
  ).toEqual(accepted);
  expect(await getOpenQuestIds(bella)).toEqual(["first-blue", "text", "media"]);
  expect(await bella.submitAnswer({ requestId: "bella-photo", questId: "media", answer: photo })).toEqual(accepted);
  expect((await getTeamOverview(host, "blue")).progress.score).toBe(237);

  clock.advance(sampleHunt.durationMs);
  expect((await getTeamOverview(host, "blue")).feed).toMatchObject([
    { type: "questsOpened", at: startsAt + 30 * MINUTE_MS, questIds: ["timed"] },
    { type: "questsOpened", questIds: ["media"] },
    { type: "answerSubmitted", submissionId: "bella-photo" },
    { type: "answerSubmitted", submissionId: "bella-text" },
    ...feedAfterHint,
  ]);
});

test("the game runs over, ends in a tie, and a late disqualification changes the standings", async () => {
  const { sdk, host, clock } = await setUpGame({ teams: [redTeam, blueTeam, greenTeam], started: true });
  const ruby = sdk.player(players.ruby);
  const bella = sdk.player(players.bella);
  const gina = sdk.player(players.gina);
  const redPhoto = { teamId: "red", mediaId: "photo" };
  const redExtraPhoto = { teamId: "red", mediaId: "extra-photo" };
  const photoAndExtra = {
    type: "media",
    media: [
      { id: "photo", kind: "photo" },
      { id: "extra-photo", kind: "photo" },
    ],
  } satisfies AnswerDto;
  const unsent = "ruby's unsent photo (1).jpg";
  const originalEnd = clock.now() + sampleHunt.durationMs;

  const nextGame = { gameId: `${gameId}-2` };
  const nextHost = sdk.host(nextGame);
  const nextRuby = sdk.player({ ...players.ruby, ...nextGame });
  expect(await nextHost.createGame({ huntId: sampleHunt.id, teams: [redTeam] })).toEqual(done);
  expect(await nextHost.startGame()).toEqual(done);
  expect(await uploadFile(nextRuby, "photo", photoFile)).toBe(200);
  expect(await nextRuby.submitAnswer({ requestId: "next-ruby", questId: "first-red", answer: photo })).toEqual(
    accepted,
  );

  expect(await uploadFile(ruby, "photo", photoFile)).toBe(200);
  expect(await uploadFile(ruby, "extra-photo", photoFile)).toBe(200);
  expect(await uploadFile(ruby, unsent, photoFile)).toBe(200);
  expect(await uploadFile(bella, "photo", photoFile)).toBe(200);
  expect(await ruby.submitAnswer({ requestId: "ruby-1", questId: "first-red", answer: photo })).toEqual(accepted);
  expect(await ruby.submitAnswer({ requestId: "ruby-2", questId: "first-blue", answer: photoAndExtra })).toEqual(
    accepted,
  );
  expect(await bella.submitAnswer({ requestId: "bella-1", questId: "first-blue", answer: photo })).toEqual(accepted);

  clock.advance(sampleHunt.durationMs - 5 * MINUTE_MS);
  expect(await host.changeGameEnd({ endsAt: clock.now() - 1 })).toEqual({ ok: false, reason: "endInPast" });
  expect(getValue(await host.getGameOverview()).endsAt).toBe(originalEnd);
  const extendedEnd = originalEnd + 30 * MINUTE_MS;
  expect(await host.changeGameEnd({ endsAt: extendedEnd })).toEqual(done);
  expect(getValue(await host.getGameOverview()).endsAt).toBe(extendedEnd);

  clock.advance(15 * MINUTE_MS);
  expect(await bella.submitAnswer({ requestId: "bella-2", questId: "first-red", answer: photo })).toEqual(accepted);
  expect(await ruby.getStandings()).toEqual({ ok: false, reason: "gameNotOver" });
  expect(await gina.getMediaUrl(redPhoto)).toEqual({ ok: false, reason: "gameNotOver" });
  expect(await gina.getGallery()).toEqual({ ok: false, reason: "gameNotOver" });

  clock.advance(MINUTE_MS);
  expect(await host.deleteGame()).toEqual({ ok: false, reason: "gameRunning" });
  expect(await host.changeGameEnd()).toEqual(done);
  const tied = [
    { place: 1, teamId: "red", teamName: "Red Team", score: 30 },
    { place: 1, teamId: "blue", teamName: "Blue Team", score: 30 },
    { place: 3, teamId: "green", teamName: "Green Team", score: 0 },
  ];
  for (const player of [ruby, bella]) {
    const standings = getValue(await player.getStandings());
    expect(standings).toHaveLength(tied.length);
    expect(standings).toEqual(expect.arrayContaining(tied));
  }
  const fullGallery = [
    { teamId: "red", teamName: "Red Team", media: photoAndExtra.media },
    { teamId: "blue", teamName: "Blue Team", media: photo.media },
    { teamId: "green", teamName: "Green Team", media: [] },
  ];
  for (const player of [ruby, bella, gina]) {
    expect(getValue(await player.getGallery())).toEqual(fullGallery);
    const { url } = getValue(await player.getMediaUrl(redPhoto));
    expect(await openFile(url)).toEqual(photoFile);
  }
  expect(await sdk.player({ ...players.gina, teamId: "red" }).getGallery()).toEqual({
    ok: false,
    reason: "playerNotFound",
  });
  expect(await gina.getMediaUrl({ teamId: "purple", mediaId: "photo" })).toEqual({
    ok: false,
    reason: "teamNotFound",
  });

  clock.advance(5 * MINUTE_MS);
  const submissionId =
    (await getTeamOverview(host, "red")).progress.submissions.find(({ questId }) => questId === "first-blue")?.id ??
    "";
  expect(await host.setSubmissionStatus({ requestId: "late-check", submissionId, status: "disqualified" })).toEqual(
    done,
  );
  for (const player of [ruby, bella]) {
    expect(getValue(await player.getStandings())).toEqual([
      { place: 1, teamId: "blue", teamName: "Blue Team", score: 30 },
      { place: 2, teamId: "red", teamName: "Red Team", score: 10 },
      { place: 3, teamId: "green", teamName: "Green Team", score: 0 },
    ]);
    expect(getValue(await player.getGallery())).toEqual([
      { teamId: "red", teamName: "Red Team", media: photo.media },
      ...fullGallery.slice(1),
    ]);
  }
  for (const client of [host, gina]) {
    const { url } = getValue(await client.getMediaUrl(redExtraPhoto));
    expect(await openFile(url)).toEqual(photoFile);
  }

  expect(await host.setSubmissionStatus({ requestId: "second-look", submissionId, status: "accepted" })).toEqual(done);
  for (const player of [ruby, bella]) {
    expect(getValue(await player.getStandings())).toEqual(expect.arrayContaining(tied));
    expect(getValue(await player.getGallery())).toEqual(fullGallery);
  }

  const { url: oldPhotoUrl } = getValue(await host.getMediaUrl(redPhoto));
  failNextFileDeletion();
  await expect(host.deleteGame()).rejects.toThrow("File storage");
  expect((await getTeamOverview(host, "blue")).progress.score).toBe(30);
  expect(await host.deleteGame()).toEqual(done);
  const gameNotFound = { ok: false, reason: "gameNotFound" };
  expect(await sdk.getTeam({ gameId, teamId: "red" })).toEqual(gameNotFound);
  expect(await host.getGameOverview()).toEqual(gameNotFound);
  expect(await host.deleteGame()).toEqual(gameNotFound);
  await expect(openFile(oldPhotoUrl)).rejects.toThrow("404");

  expect(await host.createGame({ huntId: sampleHunt.id, teams: [blueTeam] })).toEqual(done);
  expect(await host.deleteGame()).toEqual(done);
  expect(await host.createGame({ huntId: sampleHunt.id, teams: [redTeam] })).toEqual(done);
  expect(await host.startGame()).toEqual(done);
  expect(getValue(await host.getGameOverview()).teams).toMatchObject([
    { name: "Red Team", progress: { score: 0, submissions: [] } },
  ]);
  const unsentPhoto: AnswerDto = { type: "media", media: [{ id: unsent, kind: "photo" }] };
  expect(await ruby.submitAnswer({ requestId: "ruby-1", questId: "first-red", answer: unsentPhoto })).toEqual(
    accepted,
  );
  const { url: unsentUrl } = getValue(await host.getMediaUrl({ teamId: "red", mediaId: unsent }));
  await expect(openFile(unsentUrl)).rejects.toThrow("404");

  expect((await getTeamOverview(nextHost, "red")).progress.score).toBe(10);
  const { url: nextPhotoUrl } = getValue(await nextHost.getMediaUrl(redPhoto));
  expect(await openFile(nextPhotoUrl)).toEqual(photoFile);
});
