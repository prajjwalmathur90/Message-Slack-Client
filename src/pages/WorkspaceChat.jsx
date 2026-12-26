import { Hash, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { AddMemberModal } from "../components/channels/AddMemberModal";
import { ChannelSidebar } from "../components/channels/ChannelSidebar";
import { CreateChannelModal } from "../components/channels/CreateChannelModal";
import { EditChannelModal } from "../components/channels/EditChannelModal";
import { JoinRequestsModal } from "../components/channels/JoinRequestsModal";
import { MembersDrawer } from "../components/channels/MembersDrawer";
import { ChatHeader } from "../components/chat/ChatHeader";
import { MessageComposer } from "../components/chat/MessageComposer";
import { MessageList } from "../components/chat/MessageList";
import { Button } from "../components/common/Button";
import { ConfirmModal } from "../components/common/ConfirmModal";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { Spinner } from "../components/common/Spinner";
import { CreateWorkspaceModal } from "../components/workspace/CreateWorkspaceModal";
import { EditWorkspaceModal } from "../components/workspace/EditWorkspaceModal";
import { WorkspaceRail } from "../components/workspace/WorkspaceRail";
import { useAuth } from "../hooks/useAuth";
import { useChannelChat } from "../hooks/useChannelChat";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { getApiErrorMessage } from "../services/api";
import {
  buildMemberMap,
  getUserRoleInWorkspace,
  getValidMembers,
  isWorkspaceAdmin,
} from "../utils/workspace";

export function WorkspaceChat() {
  const { workspaceId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const { user, logout } = useAuth();
  const {
    workspaces,
    activeWorkspace,
    hasLoadedWorkspaces,
    isLoadingActiveWorkspace,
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
  } = useWorkspaces();

  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);
  const [editWorkspaceOpen, setEditWorkspaceOpen] = useState(false);
  const [deleteWorkspaceOpen, setDeleteWorkspaceOpen] = useState(false);
  const [isDeletingWorkspace, setIsDeletingWorkspace] = useState(false);
  const [deleteWorkspaceError, setDeleteWorkspaceError] = useState("");
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [channelToEdit, setChannelToEdit] = useState(null);
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [joinRequestsOpen, setJoinRequestsOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [channelToDelete, setChannelToDelete] = useState(null);
  const [isDeletingChannel, setIsDeletingChannel] = useState(false);
  const [deleteChannelError, setDeleteChannelError] = useState("");

  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isRemovingMember, setIsRemovingMember] = useState(false);
  const [removeMemberError, setRemoveMemberError] = useState("");

  const [editingMessageId, setEditingMessageId] = useState(null);
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [isDeletingMessage, setIsDeletingMessage] = useState(false);
  const [deleteMessageError, setDeleteMessageError] = useState("");

  const selectedChannelParam = searchParams.get("channel");

  useEffect(() => {
    if (!hasLoadedWorkspaces) {
      loadWorkspaces().catch(() => {});
    }
  }, [hasLoadedWorkspaces, loadWorkspaces]);

  useEffect(() => {
    if (!workspaceId) return;
    loadWorkspaceById(workspaceId).catch(() => {});
  }, [workspaceId, loadWorkspaceById]);

  const channels = useMemo(
    () =>
      Array.isArray(activeWorkspace?.channels) ? activeWorkspace.channels : [],
    [activeWorkspace],
  );

  // Pick URL-selected channel if it exists in this workspace, else prefer #general, else first channel
  const activeChannel = useMemo(() => {
    if (channels.length === 0) return null;
    if (selectedChannelParam) {
      const matched = channels.find(
        (ch) => String(ch._id) === String(selectedChannelParam),
      );
      if (matched) return matched;
    }
    return (
      channels.find((ch) => ch.name?.toLowerCase() === "general") || channels[0]
    );
  }, [channels, selectedChannelParam]);

  useEffect(() => {
    if (!activeChannel?._id) return;
    if (selectedChannelParam !== String(activeChannel._id)) {
      setSearchParams({ channel: activeChannel._id }, { replace: true });
    }
  }, [activeChannel, selectedChannelParam, setSearchParams]);

  const memberMap = useMemo(
    () => buildMemberMap(activeWorkspace),
    [activeWorkspace],
  );

  const userRole = useMemo(
    () => getUserRoleInWorkspace(activeWorkspace, user?.id),
    [activeWorkspace, user?.id],
  );

  const isAdmin = useMemo(
    () => isWorkspaceAdmin(activeWorkspace, user?.id),
    [activeWorkspace, user?.id],
  );

  const chatEnabled =
    Boolean(activeWorkspace?._id) &&
    String(activeWorkspace?._id) === String(workspaceId) &&
    Boolean(activeChannel?._id);

  const chat = useChannelChat({
    workspaceId: activeWorkspace?._id,
    channelId: activeChannel?._id,
    userId: user?.id,
    enabled: chatEnabled,
  });

  const handleSelectWorkspace = (nextWorkspaceId) => {
    if (String(nextWorkspaceId) === String(workspaceId)) return;
    setMobileSidebarOpen(false);
    navigate(`/workspaces/${nextWorkspaceId}`);
  };

  const handleSelectChannel = (channelId) => {
    if (String(channelId) === String(activeChannel?._id)) return;
    setEditingMessageId(null);
    setSearchParams({ channel: channelId });
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleCreateWorkspaceClose = (created) => {
    setCreateWorkspaceOpen(false);
    if (created?._id) {
      navigate(`/workspaces/${created._id}`);
    }
  };

  const handleCreateChannelClose = (result) => {
    setCreateChannelOpen(false);
    if (result?.updatedWorkspace?.channels && result?.channelName) {
      const createdChannel = result.updatedWorkspace.channels.find(
        (ch) => ch.name === result.channelName,
      );
      if (createdChannel?._id) {
        setSearchParams({ channel: createdChannel._id });
      }
    }
  };

  const handleConfirmDeleteChannel = async () => {
    if (!channelToDelete?._id || !workspaceId) return;
    setIsDeletingChannel(true);
    setDeleteChannelError("");
    try {
      const updated = await deleteChannel(workspaceId, channelToDelete._id);
      const deletedId = String(channelToDelete._id);
      setChannelToDelete(null);

      if (String(activeChannel?._id) === deletedId) {
        const remaining = Array.isArray(updated?.channels)
          ? updated.channels
          : [];
        if (remaining.length > 0) {
          const fallback =
            remaining.find((ch) => ch.name?.toLowerCase() === "general") ||
            remaining[0];
          setSearchParams({ channel: fallback._id }, { replace: true });
        } else {
          setSearchParams({}, { replace: true });
        }
      }
    } catch (error) {
      setDeleteChannelError(
        getApiErrorMessage(error, "Unable to delete channel right now."),
      );
    } finally {
      setIsDeletingChannel(false);
    }
  };

  const handleConfirmDeleteWorkspace = async () => {
    if (!workspaceId) return;
    setIsDeletingWorkspace(true);
    setDeleteWorkspaceError("");
    try {
      await deleteWorkspace(workspaceId);
      setDeleteWorkspaceOpen(false);
      const remaining = workspaces.filter(
        (ws) => String(ws._id) !== String(workspaceId),
      );
      if (remaining.length > 0) {
        navigate(`/workspaces/${remaining[0]._id}`, { replace: true });
      } else {
        navigate("/workspaces", { replace: true });
      }
    } catch (error) {
      setDeleteWorkspaceError(
        getApiErrorMessage(error, "Unable to delete workspace right now."),
      );
    } finally {
      setIsDeletingWorkspace(false);
    }
  };

  const handleConfirmRemoveMember = async () => {
    if (!memberToRemove?.id || !workspaceId) return;
    setIsRemovingMember(true);
    setRemoveMemberError("");
    try {
      await removeMember(workspaceId, memberToRemove.id);
      const removedSelf =
        user?.id && String(memberToRemove.id) === String(user.id);
      setMemberToRemove(null);
      if (removedSelf) {
        navigate("/workspaces", { replace: true });
      }
    } catch (error) {
      setRemoveMemberError(
        getApiErrorMessage(error, "Unable to remove member right now."),
      );
    } finally {
      setIsRemovingMember(false);
    }
  };

  const handleSaveEditMessage = async (messageId, nextBody) => {
    await chat.editMessage(messageId, nextBody);
    setEditingMessageId(null);
  };

  const handleConfirmDeleteMessage = async () => {
    if (!messageToDelete?._id) return;
    setIsDeletingMessage(true);
    setDeleteMessageError("");
    try {
      await chat.removeMessage(messageToDelete._id);
      if (String(editingMessageId) === String(messageToDelete._id)) {
        setEditingMessageId(null);
      }
      setMessageToDelete(null);
    } catch (error) {
      setDeleteMessageError(
        getApiErrorMessage(error, "Unable to delete message right now."),
      );
    } finally {
      setIsDeletingMessage(false);
    }
  };

  const workspaceMatchesRoute =
    activeWorkspace && String(activeWorkspace._id) === String(workspaceId);
  const memberCount = getValidMembers(activeWorkspace).length;

  return (
    <div className="chat-shell">
      <WorkspaceRail
        workspaces={workspaces}
        activeWorkspaceId={workspaceId}
        onSelectWorkspace={handleSelectWorkspace}
        onOpenCreateWorkspace={() => setCreateWorkspaceOpen(true)}
      />

      <div
        className={`mobile-sidebar-backdrop${mobileSidebarOpen ? " is-open" : ""}`}
        onClick={() => setMobileSidebarOpen(false)}
        aria-hidden="true"
      />

      <ChannelSidebar
        workspace={workspaceMatchesRoute ? activeWorkspace : null}
        channels={workspaceMatchesRoute ? channels : []}
        activeChannelId={activeChannel?._id}
        onSelectChannel={handleSelectChannel}
        isAdmin={isAdmin}
        onOpenCreateChannel={() => setCreateChannelOpen(true)}
        onRequestEditChannel={(channel) => setChannelToEdit(channel)}
        onRequestDeleteChannel={(channel) => {
          setDeleteChannelError("");
          setChannelToDelete(channel);
        }}
        onOpenAddMember={() => setAddMemberOpen(true)}
        onOpenJoinRequests={() => setJoinRequestsOpen(true)}
        onOpenEditWorkspace={() => setEditWorkspaceOpen(true)}
        onRequestDeleteWorkspace={() => {
          setDeleteWorkspaceError("");
          setDeleteWorkspaceOpen(true);
        }}
        user={user}
        userRole={userRole}
        onLogout={handleLogout}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <main className="chat-main">
        <ChatHeader
          channelName={workspaceMatchesRoute ? activeChannel?.name : ""}
          workspaceName={workspaceMatchesRoute ? activeWorkspace?.name : ""}
          memberCount={memberCount}
          socketStatus={chat.socketStatus}
          socketError={chat.socketError}
          isMembersOpen={isMembersOpen}
          onToggleMembers={() => setIsMembersOpen((prev) => !prev)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        {chatEnabled &&
          (chat.socketStatus === "error" ||
            chat.socketStatus === "disconnected") && (
            <div className="chat-notice-bar chat-notice-error" role="alert">
              <span>
                {chat.socketError ||
                  "Disconnected from real-time messaging server."}
              </span>
              <Button size="sm" variant="secondary" onClick={chat.reconnect}>
                <RefreshCw size={12} aria-hidden="true" />
                Reconnect
              </Button>
            </div>
          )}

        {chatEnabled && chat.socketStatus === "reconnecting" && (
          <div className="chat-notice-bar chat-notice-warning" role="status">
            <span>
              {chat.socketError ||
                "Connection interrupted. Reconnecting automatically…"}
            </span>
          </div>
        )}

        <div className="chat-body">
          <div className="chat-conversation">
            {isLoadingActiveWorkspace && !workspaceMatchesRoute ? (
              <div className="chat-state-center">
                <Spinner size={20} label="Loading workspace" />
                <span className="chat-state-text">Loading workspace…</span>
              </div>
            ) : activeWorkspaceError ? (
              <div className="chat-state-center">
                <div style={{ maxWidth: 440, width: "100%" }}>
                  <ErrorBanner
                    message={activeWorkspaceError}
                    action={
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => navigate("/workspaces")}
                      >
                        Back
                      </Button>
                    }
                  />
                </div>
              </div>
            ) : !activeChannel ? (
              <div className="chat-state-center">
                <div className="ws-empty-icon">
                  <Hash size={18} aria-hidden="true" />
                </div>
                <h2 className="chat-state-title">No channels available</h2>
                <p className="chat-state-text">
                  {isAdmin
                    ? "Create a channel in this workspace to start messaging."
                    : "Ask a workspace admin to create a channel."}
                </p>
                {isAdmin && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setCreateChannelOpen(true)}
                  >
                    Create channel
                  </Button>
                )}
              </div>
            ) : (
              <>
                <MessageList
                  channelId={activeChannel._id}
                  channelName={activeChannel.name}
                  messages={chat.messages}
                  memberMap={memberMap}
                  currentUser={user}
                  hasMore={chat.hasMore}
                  isLoadingHistory={chat.isLoadingHistory}
                  isLoadingMore={chat.isLoadingMore}
                  historyError={chat.historyError}
                  editingMessageId={editingMessageId}
                  onStartEdit={(id) => setEditingMessageId(id)}
                  onCancelEdit={() => setEditingMessageId(null)}
                  onSaveEdit={handleSaveEditMessage}
                  onRequestDelete={(message) => {
                    setDeleteMessageError("");
                    setMessageToDelete(message);
                  }}
                  onReloadHistory={chat.reloadHistory}
                  onLoadOlder={chat.loadOlderMessages}
                />

                <MessageComposer
                  key={activeChannel._id}
                  channelName={activeChannel.name}
                  socketStatus={chat.socketStatus}
                  isSending={chat.isSending}
                  sendError={chat.sendError}
                  missingUserId={!user?.id}
                  onSend={chat.sendMessage}
                  onClearError={chat.clearSendError}
                />
              </>
            )}
          </div>

          <MembersDrawer
            isOpen={isMembersOpen}
            members={activeWorkspace?.members || []}
            currentUserId={user?.id}
            isAdmin={isAdmin}
            onOpenAddMember={() => setAddMemberOpen(true)}
            onOpenJoinRequests={() => setJoinRequestsOpen(true)}
            onRequestRemoveMember={(member) => {
              setRemoveMemberError("");
              setMemberToRemove(member);
            }}
            onClose={() => setIsMembersOpen(false)}
          />
        </div>
      </main>

      <CreateWorkspaceModal
        isOpen={createWorkspaceOpen}
        onClose={handleCreateWorkspaceClose}
        onCreate={createWorkspace}
      />

      <EditWorkspaceModal
        isOpen={editWorkspaceOpen}
        workspace={activeWorkspace}
        onClose={() => setEditWorkspaceOpen(false)}
        onUpdate={updateWorkspace}
      />

      <ConfirmModal
        isOpen={deleteWorkspaceOpen}
        title={`Delete ${activeWorkspace?.name || "workspace"}?`}
        subtitle="This action cannot be undone."
        description="Deleting this workspace permanently removes the workspace, all of its channels, and all messages inside them."
        confirmLabel="Delete workspace"
        variant="danger"
        isSubmitting={isDeletingWorkspace}
        error={deleteWorkspaceError}
        onCancel={() => {
          setDeleteWorkspaceOpen(false);
          setDeleteWorkspaceError("");
        }}
        onConfirm={handleConfirmDeleteWorkspace}
      />

      <CreateChannelModal
        isOpen={createChannelOpen}
        workspaceName={activeWorkspace?.name}
        onClose={handleCreateChannelClose}
        onCreate={(channelName) => addChannel(workspaceId, channelName)}
      />

      <EditChannelModal
        isOpen={Boolean(channelToEdit)}
        channel={channelToEdit}
        workspaceName={activeWorkspace?.name}
        onClose={() => setChannelToEdit(null)}
        onUpdate={(channelId, channelName) =>
          updateChannel(workspaceId, channelId, channelName)
        }
      />

      <AddMemberModal
        isOpen={addMemberOpen}
        workspace={activeWorkspace}
        onClose={() => setAddMemberOpen(false)}
        onAddMember={(memberId, role) => addMember(workspaceId, memberId, role)}
      />

      <JoinRequestsModal
        isOpen={joinRequestsOpen}
        workspace={activeWorkspace}
        onClose={() => setJoinRequestsOpen(false)}
        onWorkspaceUpdated={syncUpdatedWorkspace}
      />

      <ConfirmModal
        isOpen={Boolean(channelToDelete)}
        title={`Delete #${channelToDelete?.name || "channel"}?`}
        subtitle="This action cannot be undone."
        description="Deleting this channel permanently removes the channel and all messages inside it."
        confirmLabel="Delete channel"
        variant="danger"
        isSubmitting={isDeletingChannel}
        error={deleteChannelError}
        onCancel={() => {
          setChannelToDelete(null);
          setDeleteChannelError("");
        }}
        onConfirm={handleConfirmDeleteChannel}
      />

      <ConfirmModal
        isOpen={Boolean(memberToRemove)}
        title={`Remove ${memberToRemove?.username || memberToRemove?.email || "member"}?`}
        subtitle={activeWorkspace?.name || "Workspace"}
        description="They will lose access to this workspace and all of its channels until an admin adds them again."
        confirmLabel="Remove member"
        variant="danger"
        isSubmitting={isRemovingMember}
        error={removeMemberError}
        onCancel={() => {
          setMemberToRemove(null);
          setRemoveMemberError("");
        }}
        onConfirm={handleConfirmRemoveMember}
      />

      <ConfirmModal
        isOpen={Boolean(messageToDelete)}
        title="Delete message?"
        subtitle="This action cannot be undone."
        description="This permanently removes your message from this channel."
        confirmLabel="Delete message"
        variant="danger"
        isSubmitting={isDeletingMessage}
        error={deleteMessageError}
        onCancel={() => {
          setMessageToDelete(null);
          setDeleteMessageError("");
        }}
        onConfirm={handleConfirmDeleteMessage}
      />
    </div>
  );
}
