import type { Hunt } from "../../domain/entity/hunt";

export interface HuntRepo {
  get(huntId: string): Promise<Hunt | undefined>;
}
