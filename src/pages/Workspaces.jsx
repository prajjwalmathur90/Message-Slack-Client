import { FolderOpen, LogOut, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Avatar } from "../components/common/Avatar";
import { BrandLockup } from "../components/common/BrandMark";
import { Button } from "../components/common/Button";
import { ConfirmModal } from "../components/common/ConfirmModal";
import { ErrorBanner } from "../components/common/ErrorBanner";
import { CreateWorkspaceModal } from "../components/workspace/CreateWorkspaceModal";
import { EditWorkspaceModal } from "../components/workspace/EditWorkspaceModal";
import { JoinCodeLookupModal } from "../components/workspace/JoinCodeLookupModal";
import { WorkspaceCard } from "../components/workspace/WorkspaceCard";
import { useAuth } from "../hooks/useAuth";
import { useWorkspaces } from "../hooks/useWorkspaces";
import { getApiErrorMessage } from "../services/api";

function WorkspaceSkeletons() {
  return (
    <div className="ws-grid" aria-busy="true" aria-label="Loading workspaces">
      {[1, 2, 3].map((item) => (
        <div key={item} className="ws-card" style={{ gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 8 }} />
            <div className="skeleton" style={{ height: 16, width: "55%" }} />
          </div>
          <div className="skeleton" style={{ height: 12, width: "90%" }} />
          <div className="skeleton" style={{ height: 12, width: "70%" }} />
          <div
            className="skeleton"
            style={{ height: 36, width: "100%", marginTop: 8, borderRadius: 6 }}
          />
        </div>
      ))}
    </div>
  );
}

export function Workspaces() {
  const { user, logout } = useAuth();
  const {
    workspaces,
    hasLoadedWorkspaces,
    isLoadingWorkspaces,
    workspacesError,
    loadWorkspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
  } = useWorkspaces();
  const navigate = useNavigate();

  const [createOpen, setCreateOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [workspaceToEdit, setWorkspaceToEdit] = useState(null);
  const [workspaceToDelete, setWorkspaceToDelete] = useState(null);
  const [isDeletingWorkspace, setIsDeletingWorkspace] = useState(false);
  const [deleteWorkspaceError, setDeleteWorkspaceError] = useState("");

  useEffect(() => {
    if (!hasLoadedWorkspaces && !isLoadingWorkspaces) {
      loadWorkspaces().catch(() => {});
    }
  }, [hasLoadedWorkspaces, isLoadingWorkspaces, loadWorkspaces]);

  const handleOpenWorkspace = (workspaceId) => {
    navigate(`/workspaces/${workspaceId}`);
  };

  const handleCreateClose = (createdWorkspace) => {
    setCreateOpen(false);
    if (createdWorkspace?._id) {
      navigate(`/workspaces/${createdWorkspace._id}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleConfirmDeleteWorkspace = async () => {
    if (!workspaceToDelete?._id) return;
    setIsDeletingWorkspace(true);
    setDeleteWorkspaceError("");
    try {
      await deleteWorkspace(workspaceToDelete._id);
      setWorkspaceToDelete(null);
    } catch (error) {
      setDeleteWorkspaceError(
        getApiErrorMessage(error, "Unable to delete workspace right now."),
      );
    } finally {
      setIsDeletingWorkspace(false);
    }
  };

  return (
    <div className="ws-page">
      <header className="ws-topbar">
        <Link to="/workspaces" className="brand-lockup">
          <BrandLockup size={25} />
        </Link>

        <div className="ws-topbar-right">
          {user && (
            <div className="ws-user-chip" title={user.email || user.username}>
              <Avatar
                name={user.username || user.email || "User"}
                src={user.avatar}
                seed={user.id}
                size={26}
              />
              <span className="ws-user-chip-name">
                {user.username || user.email}
              </span>
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut size={14} aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="ws-container">
        <div className="ws-header">
          <div>
            <h1 className="ws-title">Your workspaces</h1>
            <p className="ws-subtitle">
              Select a workspace to view its channels and messages.
            </p>
          </div>
          <div className="ws-actions">
            <Button variant="secondary" onClick={() => setLookupOpen(true)}>
              <Search size={14} aria-hidden="true" />
              Find by code
            </Button>
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus size={15} aria-hidden="true" />
              Create workspace
            </Button>
          </div>
        </div>

        {!user?.id && (
          <ErrorBanner
            tone="warning"
            className="ws-notice"
            message="Your session could not load user profile metadata from /api/v1/users/me. Sign out and sign back in if you need to send messages."
          />
        )}

        {workspacesError && (
          <ErrorBanner
            className="ws-notice"
            message={workspacesError}
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => loadWorkspaces().catch(() => {})}
              >
                Retry
              </Button>
            }
          />
        )}

        {isLoadingWorkspaces && !hasLoadedWorkspaces ? (
          <WorkspaceSkeletons />
        ) : !workspacesError && workspaces.length === 0 ? (
          <section className="ws-empty">
            <div className="ws-empty-icon">
              <FolderOpen size={20} aria-hidden="true" />
            </div>
            <h2 className="ws-empty-title">No workspaces yet</h2>
            <p className="ws-empty-text">
              You are not a member of any workspaces. Create a new workspace to
              start messaging, or ask a workspace admin to add your account.
            </p>
            <div className="ws-empty-actions">
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} aria-hidden="true" />
                Create workspace
              </Button>
            </div>
          </section>
        ) : (
          <div className="ws-grid">
            {workspaces.map((workspace) => (
              <WorkspaceCard
                key={workspace._id}
                workspace={workspace}
                currentUserId={user?.id}
                onOpen={handleOpenWorkspace}
                onEdit={(ws) => setWorkspaceToEdit(ws)}
                onDelete={(ws) => {
                  setDeleteWorkspaceError("");
                  setWorkspaceToDelete(ws);
                }}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="ws-footer">
        <span>Relay — local development client</span>
        <div className="ws-footer-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </footer>

      <CreateWorkspaceModal
        isOpen={createOpen}
        onClose={handleCreateClose}
        onCreate={createWorkspace}
      />

      <JoinCodeLookupModal
        isOpen={lookupOpen}
        onClose={() => setLookupOpen(false)}
        onOpenWorkspace={handleOpenWorkspace}
      />

      <EditWorkspaceModal
        isOpen={Boolean(workspaceToEdit)}
        workspace={workspaceToEdit}
        onClose={() => setWorkspaceToEdit(null)}
        onUpdate={updateWorkspace}
      />

      <ConfirmModal
        isOpen={Boolean(workspaceToDelete)}
        title={`Delete ${workspaceToDelete?.name || "workspace"}?`}
        subtitle="This action cannot be undone."
        description="Deleting this workspace permanently removes the workspace, all of its channels, and all messages inside them."
        confirmLabel="Delete workspace"
        variant="danger"
        isSubmitting={isDeletingWorkspace}
        error={deleteWorkspaceError}
        onCancel={() => {
          setWorkspaceToDelete(null);
          setDeleteWorkspaceError("");
        }}
        onConfirm={handleConfirmDeleteWorkspace}
      />
    </div>
  );
}
