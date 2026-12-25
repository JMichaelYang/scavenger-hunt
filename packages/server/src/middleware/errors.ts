import type { Context } from "hono";

export function handleError(error: Error, context: Context): Response {
  console.error(error);
  return context.json({ error: "Something went wrong" }, 500);
}

export function handleNotFound(context: Context): Response {
  return context.json({ error: "Not found" }, 404);
}
