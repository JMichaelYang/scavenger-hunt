import { isRunning } from "../../domain/entity/game";
import type { OpenQuestRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class OpenQuestUseCase {
  private readonly repos: GameRepos;

  constructor(repos: GameRepos) {
    this.repos = repos;
  }

  async execute(input: {
    eventId: string;
    gameId: string;
    teamId: string;
    questId: string;
  }): Promise<ResultDto<undefined, OpenQuestRefusalDto>> {
    const { eventId, gameId, teamId, questId } = input;
    const loaded = await loadGame(this.repos, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    if (events.some((event) => event.id === eventId)) return succeed(undefined);

    const team = game.teams.find(({ id }) => id === teamId);
    if (!team) return refuse("teamNotFound");
    if (!hunt.quests.some(({ id }) => id === questId)) return refuse("questNotFound");
    if (!isRunning(hunt, game, now)) return refuse("gameNotRunning");

    const { openQuests } = calculateTeamProgress(hunt, game, team, events, now);
    if (openQuests.some(({ id }) => id === questId)) return refuse("questAlreadyOpen");

    await this.repos.events.add({ type: "questOpened", id: eventId, gameId, teamId, questId, at: now });
    return succeed(undefined);
  }
}
