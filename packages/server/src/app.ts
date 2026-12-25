import { Hono } from "hono";
import { attachSdk } from "./middleware/attach-sdk";
import { checkHostKey } from "./middleware/check-host-key";
import { handleError, handleNotFound } from "./middleware/errors";
import { hostRoutes } from "./routes/host";
import { playerRoutes } from "./routes/player";

const root = new Hono();
root.onError(handleError);
root.notFound(handleNotFound);

export const app = root
  .basePath("/api")
  .use("/host/*", checkHostKey)
  .use(attachSdk)
  .route("/", playerRoutes)
  .route("/", hostRoutes);
