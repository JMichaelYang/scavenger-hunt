import { Hono } from "hono";
import { attachSdk } from "./middleware/attach-sdk";
import { handleError, handleNotFound } from "./middleware/errors";
import { playerRoutes } from "./routes/player";

const root = new Hono();
root.onError(handleError);
root.notFound(handleNotFound);

export const app = root.basePath("/api").use(attachSdk).route("/", playerRoutes);
