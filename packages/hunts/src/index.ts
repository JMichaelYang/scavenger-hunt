import type { HuntSetupDto } from "@scavenger-hunt/sdk";
import { cancunHunt } from "./cancun/cancun-hunt";
import { practiceHunt } from "./practice/practice-hunt";

export const hunts: HuntSetupDto[] = [practiceHunt, cancunHunt];
