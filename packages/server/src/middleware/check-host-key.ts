import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { timingSafeEqual } from "hono/utils/buffer";
import type { Env } from "../di/env";

export const checkHostKey = createMiddleware<{ Bindings: Env }>(async (context, next) => {
  const hostKey = context.env.HOST_KEY;
  const authorization = context.req.header("Authorization") ?? "";
  if (!hostKey || !(await timingSafeEqual(authorization, `Bearer ${hostKey}`))) {
    throw new HTTPException(401, { message: "Wrong host key" });
  }
  await next();
});
