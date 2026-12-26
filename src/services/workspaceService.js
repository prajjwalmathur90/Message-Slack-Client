import { apiClient } from "./api";

export async function fetchMyWorkspaces() {
  const response = await apiClient.get("/workspaces");
  return response.data?.data ?? [];
}

export async function fetchWorkspaceById(workspaceId) {
  const response = await apiClient.get(`/workspaces/${workspaceId}`);
  return response.data?.data ?? null;
}

export async function createWorkspace({ name, description }) {
  const payload = { name: name.trim() };
  if (description && description.trim()) {
    payload.description = description.trim();
  }
  const response = await apiClient.post("/workspaces", payload);
  return response.data?.data ?? null;
}

export async function updateWorkspace(workspaceId, { name, description }) {
  const payload = {};
  if (name !== undefined) {
    payload.name = name.trim();
  }
  if (description !== undefined) {
    payload.description = description.trim();
  }
  const response = await apiClient.put(`/workspaces/${workspaceId}`, payload);
  return response.data?.data ?? null;
}

export async function deleteWorkspace(workspaceId) {
  const response = await apiClient.delete(`/workspaces/${workspaceId}`);
  return response.data?.data ?? null;
}

export async function addChannelToWorkspace(workspaceId, channelName) {
  const response = await apiClient.put(`/workspaces/${workspaceId}/channels`, {
    channelName: channelName.trim(),
  });
  return response.data?.data ?? null;
}

export async function updateChannelInWorkspace(
  workspaceId,
  channelId,
  channelName,
) {
  const response = await apiClient.put(
    `/workspaces/${workspaceId}/channels/${channelId}`,
    {
      channelName: channelName.trim(),
    },
  );
  return response.data?.data ?? null;
}

export async function deleteChannelFromWorkspace(workspaceId, channelId) {
  const response = await apiClient.delete(
    `/workspaces/${workspaceId}/channels/${channelId}`,
  );
  return response.data?.data ?? null;
}

export async function addMemberToWorkspace(
  workspaceId,
  memberId,
  role = "member",
) {
  const response = await apiClient.put(`/workspaces/${workspaceId}/members`, {
    memberId,
    role,
  });
  return response.data?.data ?? null;
}

export async function removeMemberFromWorkspace(workspaceId, memberId) {
  const response = await apiClient.delete(
    `/workspaces/${workspaceId}/members/${memberId}`,
  );
  return response.data?.data ?? null;
}

/**
 * Safely discovers a workspace using its 6-digit numeric join code.
 * Does NOT join the user or create a join request.
 */
export async function discoverWorkspaceByJoinCode(joinCode) {
  const normalized = String(joinCode || "").trim();
  const response = await apiClient.get(
    `/workspaces/join-code/${encodeURIComponent(normalized)}`,
  );
  return response.data?.data ?? null;
}

export async function submitJoinRequest(workspaceId) {
  const response = await apiClient.post(
    `/workspaces/${workspaceId}/join-requests`,
  );
  return response.data?.data ?? null;
}

export async function fetchJoinRequests(
  workspaceId,
  { status, page = 1, limit = 20 } = {},
) {
  const params = { page, limit };
  if (status) params.status = status;
  const response = await apiClient.get(
    `/workspaces/${workspaceId}/join-requests`,
    { params },
  );
  return {
    items: response.data?.data ?? [],
    pagination: response.data?.pagination ?? {
      total: 0,
      page,
      limit,
      totalPages: 1,
    },
  };
}

export async function approveJoinRequest(workspaceId, requestId) {
  const response = await apiClient.patch(
    `/workspaces/${workspaceId}/join-requests/${requestId}/approve`,
  );
  return response.data?.data ?? null;
}

export async function rejectJoinRequest(workspaceId, requestId) {
  const response = await apiClient.patch(
    `/workspaces/${workspaceId}/join-requests/${requestId}/reject`,
  );
  return response.data?.data ?? null;
}

/**
 * Legacy lookup endpoint kept for compatibility.
 */
export async function lookupWorkspaceByJoinCode(joinCode) {
  const normalized = joinCode.trim().toUpperCase();
  const response = await apiClient.get(
    `/workspaces/join/${encodeURIComponent(normalized)}`,
  );
  return response.data?.data ?? null;
}
