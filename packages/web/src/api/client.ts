import type { Api } from "@scavenger-hunt/server";
import { hc } from "hono/client";

export const client = hc<Api>("/");
