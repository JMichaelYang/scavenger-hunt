import { spawnSync } from "node:child_process";

const hostKey = process.env.HOST_KEY;

if (!hostKey) {
  console.error("HOST_KEY is missing. Add HOST_KEY=<the live site's host key> to packages/server/.env.production, then try again.");
  process.exit(1);
}

const link = `https://lostincancun.org/host#${encodeURIComponent(hostKey)}`;
const { status } = spawnSync("pbcopy", { input: link });

if (status !== 0) {
  console.error("Could not copy the host link. This command needs pbcopy, which comes with macOS.");
  process.exit(1);
}

console.log("Copied the host link to the clipboard.");
