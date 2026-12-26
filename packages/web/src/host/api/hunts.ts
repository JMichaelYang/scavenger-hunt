import { createHostClient } from "./host-client";

export async function listHunts(hostKey: string) {
  const response = await createHostClient(hostKey).hunts.$get();
  return response.json();
}
