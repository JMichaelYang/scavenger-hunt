import { HTTPException } from "hono/http-exception";
import { validator } from "hono/validator";
import type { BodySchema } from "../schema/body-schema";

export function jsonBody<Body extends object>(schema: BodySchema<Body>) {
  return validator("json", async (value: unknown, context): Promise<Body> => {
    const isJson = context.req.header("Content-Type")?.includes("json");
    if (!isJson && (await context.req.text())) {
      throw new HTTPException(400, { message: "Content-Type must be application/json" });
    }

    const result = schema.safeParse(value);
    if (result.success) return result.data;

    const problems = result.error.issues.map(({ path, message }) => [path.join("."), message].filter(Boolean).join(": "));
    throw new HTTPException(400, { message: problems.join("; ") });
  });
}
