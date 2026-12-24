import type { Hunt } from "../entity/hunt";

export interface HuntRepo {
  get(huntId: string): Promise<Hunt | undefined>;
}
