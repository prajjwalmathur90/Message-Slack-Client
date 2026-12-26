import { MESSAGE_PAGE_SIZE } from "../constants/storage";
import { apiClient } from "./api";

/**
 * Fetches paginated messages for a channel.
 * Backend returns messages newest-first (createdAt: -1).
 */
export async function fetchChannelMessages(
  channelId,
  page = 1,
  limit = MESSAGE_PAGE_SIZE,
) {
  const response = await apiClient.get(`/messages/${channelId}`, {
    params: { page, limit },
  });
  return response.data?.data ?? [];
}

export async function updateMessage(messageId, body) {
  const response = await apiClient.put(`/messages/${messageId}`, {
    body: body.trim(),
  });
  return response.data?.data ?? null;
}

export async function deleteMessage(messageId) {
  const response = await apiClient.delete(`/messages/${messageId}`);
  return response.data?.data ?? null;
}
