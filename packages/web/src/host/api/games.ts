import { createHostClient } from "./host-client";

export async function listGames(hostKey: string) {
  const response = await createHostClient(hostKey).games.$get();
  return response.json();
}
