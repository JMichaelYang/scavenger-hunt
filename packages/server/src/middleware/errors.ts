import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

export function handleError(error: Error, context: Context): Response {
  if (error instanceof HTTPException) return context.json({ error: error.message }, error.status);

  console.error(error);
  return context.json({ error: "Something went wrong" }, 500);
}

export function handleNotFound(context: Context): Response {
  return context.json({ error: "Not found" }, 404);
}
