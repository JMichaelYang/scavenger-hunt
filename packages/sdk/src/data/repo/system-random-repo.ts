import type { RandomRepo } from "../../application/repo/random-repo";

export class SystemRandomRepo implements RandomRepo {
  next(): number {
    return Math.random();
  }
}
