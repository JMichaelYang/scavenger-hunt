import type { HuntSetupDto } from "@scavenger-hunt/sdk";
import { cancunHunt } from "./cancun/cancun-hunt";
import { cancunDemoHunt } from "./cancun-demo/cancun-demo-hunt";
import { practiceHunt } from "./practice/practice-hunt";

export const hunts: HuntSetupDto[] = [practiceHunt, cancunHunt, cancunDemoHunt];
