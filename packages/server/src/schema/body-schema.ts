import type { z } from "zod";

export type BodySchema<Body> = z.ZodType<Body>;
