import { isRunning } from "../../domain/entity/game";
import { toHintDto } from "../dto/hint-dto";
import type { HintDto } from "../dto/hint-dto";
import type { BuyHintRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class BuyHintUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;
  private readonly playEventRepo: PlayEventRepo;
  private readonly clockRepo: ClockRepo;

  constructor(huntRepo: HuntRepo, gameRepo: GameRepo, playEventRepo: PlayEventRepo, clockRepo: ClockRepo) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
    this.playEventRepo = playEventRepo;
    this.clockRepo = clockRepo;
  }

  async execute(input: {
    eventId: string;
    gameId: string;
    teamId: string;
    playerId: string;
    questId: string;
    hintId: string;
  }): Promise<ResultDto<HintDto, BuyHintRefusalDto>> {
    const { eventId, gameId, teamId, playerId, questId, hintId } = input;
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;

    const team = game.teams.find(({ id }) => id === teamId);
    if (!team) return refuse("teamNotFound");
    if (!team.players.some(({ id }) => id === playerId)) return refuse("playerNotFound");

    const { openQuests, submissions } = calculateTeamProgress(hunt, game, team, events, now);
    const open = openQuests.find(({ id }) => id === questId);
    const alreadyOpen = open?.openHints.find(({ id }) => id === hintId);
    if (alreadyOpen) return succeed(alreadyOpen);

    if (!isRunning(hunt, game, now)) return refuse("gameNotRunning");
    if (!open) return refuse("questNotOpen");
    if (submissions.some((submission) => submission.questId === questId && submission.status === "accepted")) {
      return refuse("questAlreadyPassed");
    }

    const hint = hunt.quests.find(({ id }) => id === questId)?.hints.find(({ id }) => id === hintId);
    if (!hint || open.nextHint?.id !== hintId) return refuse("hintNotNext");
    if (open.nextHint.type !== "forPoints") return refuse("hintNotForSale");

    await this.playEventRepo.add({
      type: "hintBought",
      id: eventId,
      gameId,
      teamId,
      playerId,
      questId,
      hintId,
      at: now,
    });
    return succeed(toHintDto(hint));
  }
}
