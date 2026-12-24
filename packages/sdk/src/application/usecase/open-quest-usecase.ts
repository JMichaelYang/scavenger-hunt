import { isRunning } from "../../domain/entity/game";
import type { OpenQuestRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class OpenQuestUseCase {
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
    questId: string;
  }): Promise<ResultDto<undefined, OpenQuestRefusalDto>> {
    const { eventId, gameId, teamId, questId } = input;
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    if (events.some((event) => event.id === eventId)) return succeed(undefined);

    const team = game.teams.find(({ id }) => id === teamId);
    if (!team) return refuse("teamNotFound");
    if (!hunt.quests.some(({ id }) => id === questId)) return refuse("questNotFound");
    if (!isRunning(hunt, game, now)) return refuse("gameNotRunning");

    const { openQuests } = calculateTeamProgress(hunt, game, team, events, now);
    if (openQuests.some(({ id }) => id === questId)) return refuse("questAlreadyOpen");

    await this.playEventRepo.add({ type: "questOpened", id: eventId, gameId, teamId, questId, at: now });
    return succeed(undefined);
  }
}
