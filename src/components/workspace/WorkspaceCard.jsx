import { ArrowRight, Hash, Pencil, Trash2, Users } from "lucide-react";

import { getUserRoleInWorkspace, getValidMembers } from "../../utils/workspace";
import { ActionMenu } from "../common/ActionMenu";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";

export function WorkspaceCard({
  workspace,
  currentUserId,
  onOpen,
  onEdit,
  onDelete,
}) {
  const memberCount = getValidMembers(workspace).length;
  const channelCount = Array.isArray(workspace.channels)
    ? workspace.channels.length
    : 0;
  const role = getUserRoleInWorkspace(workspace, currentUserId);
  const isAdmin = role === "admin";

  return (
    <article className="ws-card">
      <div className="ws-card-top">
        <div className="ws-card-identity">
          <Avatar
            name={workspace.name}
            seed={workspace._id}
            size={40}
            square
            title={workspace.name}
          />
          <div className="ws-card-title-group">
            <h2 className="ws-card-name" title={workspace.name}>
              {workspace.name}
            </h2>
          </div>
        </div>
        <div className="ws-card-top-right">
          {role && (
            <span className={`role-tag${isAdmin ? " role-tag-admin" : ""}`}>
              {isAdmin ? "Admin" : "Member"}
            </span>
          )}
          {isAdmin && (
            <ActionMenu
              label={`More options for ${workspace.name}`}
              items={[
                {
                  label: "Edit workspace",
                  icon: Pencil,
                  onSelect: () => onEdit(workspace),
                },
                {
                  label: "Delete workspace",
                  icon: Trash2,
                  danger: true,
                  onSelect: () => onDelete(workspace),
                },
              ]}
            />
          )}
        </div>
      </div>

      <p
        className={`ws-card-desc${!workspace.description ? " ws-card-desc-muted" : ""}`}
      >
        {workspace.description || "No description provided."}
      </p>

      <div className="ws-card-meta">
        <span className="ws-meta-item">
          <Hash size={13} aria-hidden="true" />
          {channelCount} {channelCount === 1 ? "channel" : "channels"}
        </span>
        <span className="ws-meta-item">
          <Users size={13} aria-hidden="true" />
          {memberCount} {memberCount === 1 ? "member" : "members"}
        </span>
      </div>

      <div className="ws-card-footer">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => onOpen(workspace._id)}
        >
          Open workspace
          <ArrowRight size={14} aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}
