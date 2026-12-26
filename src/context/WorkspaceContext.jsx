import { useCallback, useMemo, useState } from "react";

import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../services/api";
import {
  addChannelToWorkspace as addChannelApi,
  addMemberToWorkspace as addMemberApi,
  createWorkspace as createWorkspaceApi,
  deleteChannelFromWorkspace as deleteChannelApi,
  deleteWorkspace as deleteWorkspaceApi,
  fetchMyWorkspaces,
  fetchWorkspaceById,
  removeMemberFromWorkspace as removeMemberApi,
  updateChannelInWorkspace as updateChannelApi,
  updateWorkspace as updateWorkspaceApi,
} from "../services/workspaceService";
import { WorkspaceContext } from "./contexts";

function WorkspaceStateScope({ children, initialWorkspaces }) {
  const { consumeInitialWorkspaces } = useAuth();

  const [workspaces, setWorkspaces] = useState(() => initialWorkspaces ?? []);
  const [hasLoadedWorkspaces, setHasLoadedWorkspaces] = useState(() =>
    Array.isArray(initialWorkspaces),
  );
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(false);
  const [isLoadingActiveWorkspace, setIsLoadingActiveWorkspace] =
    useState(false);
  const [workspacesError, setWorkspacesError] = useState("");
  const [activeWorkspaceError, setActiveWorkspaceError] = useState("");

  const upsertWorkspaceInList = useCallback((workspace) => {
    if (!workspace?._id) return;
    setWorkspaces((prev) => {
      const idx = prev.findIndex((item) => item._id === workspace._id);
      if (idx === -1) {
        return [...prev, workspace];
      }
      const next = [...prev];
      next[idx] = workspace;
      return next;
    });
  }, []);

  const syncUpdatedWorkspace = useCallback(
    (updated) => {
      if (!updated) return null;
      upsertWorkspaceInList(updated);
      setActiveWorkspace((prev) =>
        prev?._id === updated._id ? updated : prev,
      );
      return updated;
    },
    [upsertWorkspaceInList],
  );

  const loadWorkspaces = useCallback(async () => {
    setIsLoadingWorkspaces(true);
    setWorkspacesError("");
    try {
      const data = await fetchMyWorkspaces();
      setWorkspaces(data);
      setHasLoadedWorkspaces(true);
      consumeInitialWorkspaces();
      return data;
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Unable to load workspaces right now.",
      );
      setWorkspacesError(message);
      throw error;
    } finally {
      setIsLoadingWorkspaces(false);
    }
  }, [consumeInitialWorkspaces]);

  const loadWorkspaceById = useCallback(
    async (workspaceId) => {
      if (!workspaceId) {
        setActiveWorkspace(null);
        return null;
      }

      setIsLoadingActiveWorkspace(true);
      setActiveWorkspaceError("");
      try {
        const data = await fetchWorkspaceById(workspaceId);
        setActiveWorkspace(data);
        upsertWorkspaceInList(data);
        return data;
      } catch (error) {
        const message = getApiErrorMessage(
          error,
          "Unable to load this workspace.",
        );
        setActiveWorkspace(null);
        setActiveWorkspaceError(message);
        throw error;
      } finally {
        setIsLoadingActiveWorkspace(false);
      }
    },
    [upsertWorkspaceInList],
  );

  const createWorkspace = useCallback(
    async ({ name, description }) => {
      const created = await createWorkspaceApi({ name, description });
      if (created) {
        upsertWorkspaceInList(created);
      }
      return created;
    },
    [upsertWorkspaceInList],
  );

  const updateWorkspace = useCallback(
    async (workspaceId, { name, description }) => {
      const updated = await updateWorkspaceApi(workspaceId, {
        name,
        description,
      });
      return syncUpdatedWorkspace(updated);
    },
    [syncUpdatedWorkspace],
  );

  const deleteWorkspace = useCallback(async (workspaceId) => {
    const deleted = await deleteWorkspaceApi(workspaceId);
    setWorkspaces((prev) =>
      prev.filter((item) => String(item._id) !== String(workspaceId)),
    );
    setActiveWorkspace((prev) =>
      prev && String(prev._id) === String(workspaceId) ? null : prev,
    );
    return deleted;
  }, []);

  const addChannel = useCallback(
    async (workspaceId, channelName) => {
      const updated = await addChannelApi(workspaceId, channelName);
      return syncUpdatedWorkspace(updated);
    },
    [syncUpdatedWorkspace],
  );

  const updateChannel = useCallback(
    async (workspaceId, channelId, channelName) => {
      const updated = await updateChannelApi(
        workspaceId,
        channelId,
        channelName,
      );
      return syncUpdatedWorkspace(updated);
    },
    [syncUpdatedWorkspace],
  );

  const deleteChannel = useCallback(
    async (workspaceId, channelId) => {
      const updated = await deleteChannelApi(workspaceId, channelId);
      return syncUpdatedWorkspace(updated);
    },
    [syncUpdatedWorkspace],
  );

  const addMember = useCallback(
    async (workspaceId, memberId, role) => {
      const updated = await addMemberApi(workspaceId, memberId, role);
      return syncUpdatedWorkspace(updated);
    },
    [syncUpdatedWorkspace],
  );

  const removeMember = useCallback(
    async (workspaceId, memberId) => {
      const updated = await removeMemberApi(workspaceId, memberId);
      return syncUpdatedWorkspace(updated);
    },
    [syncUpdatedWorkspace],
  );

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      hasLoadedWorkspaces,
      isLoadingWorkspaces,
      isLoadingActiveWorkspace,
      workspacesError,
      activeWorkspaceError,
      loadWorkspaces,
      loadWorkspaceById,
      createWorkspace,
      updateWorkspace,
      deleteWorkspace,
      addChannel,
      updateChannel,
      deleteChannel,
      addMember,
      removeMember,
      syncUpdatedWorkspace,
      setActiveWorkspace,
    }),
    [
      workspaces,
      activeWorkspace,
      hasLoadedWorkspaces,
      isLoadingWorkspaces,
      isLoadingActiveWorkspace,
      workspacesError,
      activeWorkspaceError,
      loadWorkspaces,
      loadWorkspaceById,
      createWorkspace,
      updateWorkspace,
      deleteWorkspace,
      addChannel,
      updateChannel,
      deleteChannel,
      addMember,
      removeMember,
      syncUpdatedWorkspace,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function WorkspaceProvider({ children }) {
  const { isAuthenticated, user, initialWorkspaces } = useAuth();
  const scopeKey = isAuthenticated ? `auth-${user?.id || "cookie"}` : "guest";

  return (
    <WorkspaceStateScope
      key={scopeKey}
      initialWorkspaces={isAuthenticated ? initialWorkspaces : null}
    >
      {children}
    </WorkspaceStateScope>
  );
}
