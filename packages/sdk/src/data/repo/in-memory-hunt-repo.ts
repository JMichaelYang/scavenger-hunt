import type { Hunt } from "../../domain/entity/hunt";
import type { HuntRepo } from "../../application/repo/hunt-repo";

export class InMemoryHuntRepo implements HuntRepo {
  private readonly hunts: Map<string, Hunt>;

  constructor(hunts: Hunt[]) {
    this.hunts = new Map(hunts.map((hunt) => [hunt.id, hunt]));
  }

  async get(huntId: string): Promise<Hunt | undefined> {
    return this.hunts.get(huntId);
  }
}
