import { apiClient } from "./api";

export async function fetchChannelById(channelId) {
  const response = await apiClient.get(`/channels/${channelId}`);
  return response.data?.data ?? null;
}
