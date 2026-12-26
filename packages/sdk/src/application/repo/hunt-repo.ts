import type { Hunt } from "../../domain/entity/hunt";

export interface HuntRepo {
  list(): Promise<Hunt[]>;
  get(huntId: string): Promise<Hunt | undefined>;
}
