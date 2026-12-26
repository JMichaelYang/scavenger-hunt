import { hasStarted } from "../../../domain/entity/game";
import type { EpochMs, Game, Team } from "../../../domain/entity/game";
import type { Hunt } from "../../../domain/entity/hunt";
import type { HintBoughtEvent, PlayEvent, QuestOpenedEvent } from "../../../domain/entity/play-event";
import type { OpenQuestDto } from "../../dto/open-quest-dto";
import type {
  HintBoughtEventDto,
  QuestOpenedByHostEventDto,
  QuestsOpenedEventDto,
  TeamEventDto,
} from "../../dto/team-event-dto";
import { findPurchase, getCountedEvents } from "./team-progress";

export function buildTeamFeed(
  hunt: Hunt,
  game: Game,
  team: Team,
  events: PlayEvent[],
  openQuests: OpenQuestDto[],
  now: EpochMs,
): TeamEventDto[] {
  const { startsAt } = game;
  if (startsAt === undefined || !hasStarted(game, now)) return [];

  const { submitted, purchases, manualOpenings, statusChanges } = getCountedEvents(hunt, game, team, events);
  const oldestFirst: TeamEventDto[] = [
    { type: "gameStarted", id: `started:${team.id}`, at: startsAt },
    ...submitted.map(({ id, at }) => ({ type: "answerSubmitted" as const, id, at, submissionId: id })),
    ...getBoughtHints(hunt, purchases),
    ...statusChanges.map(({ id, at, submissionId, status }) => ({
      type: "statusChanged" as const,
      id,
      at,
      submissionId,
      status,
    })),
    ...getOpenings(team, openQuests, manualOpenings),
  ];
  return oldestFirst.sort((a, b) => a.at - b.at).reverse();
}

function getBoughtHints(hunt: Hunt, purchases: HintBoughtEvent[]): HintBoughtEventDto[] {
  return hunt.quests.flatMap((quest) =>
    quest.hints.flatMap((hint) => {
      const purchase = findPurchase(purchases, quest, hint);
      if (!purchase || hint.unlock.type !== "forPoints") return [];
      const { id, at, playerId } = purchase;
      const { cost } = hint.unlock;
      return { type: "hintBought" as const, id, at, playerId, questId: quest.id, hintId: hint.id, cost };
    }),
  );
}

function getOpenings(
  team: Team,
  openQuests: OpenQuestDto[],
  manualOpenings: QuestOpenedEvent[],
): (QuestOpenedByHostEventDto | QuestsOpenedEventDto)[] {
  const byHost: QuestOpenedByHostEventDto[] = [];
  const automatic = new Map<EpochMs, QuestsOpenedEventDto>();
  for (const { id: questId, openedAt: at } of openQuests) {
    const opening = manualOpenings.find((event) => event.questId === questId && event.at === at);
    const sameMoment = automatic.get(at);
    if (opening) {
      byHost.push({ type: "questOpenedByHost", id: opening.id, at, questId });
    } else if (sameMoment) {
      sameMoment.questIds.push(questId);
    } else {
      automatic.set(at, { type: "questsOpened", id: `opened:${team.id}:${at}`, at, questIds: [questId] });
    }
  }
  return [...byHost, ...automatic.values()];
}
