import { Inbox, UserMinus, UserPlus, X } from "lucide-react";

import { getMemberUser } from "../../utils/workspace";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";

export function MembersDrawer({
  isOpen,
  members = [],
  currentUserId,
  isAdmin,
  onOpenAddMember,
  onOpenJoinRequests,
  onRequestRemoveMember,
  onClose,
}) {
  if (!isOpen) return null;

  const normalized = members.map(getMemberUser).filter(Boolean);
  const adminCount = normalized.filter((m) => m.role === "admin").length;

  return (
    <aside className="members-drawer" aria-label="Workspace members">
      <div className="drawer-header">
        <h2 className="drawer-title">Members ({normalized.length})</h2>
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close members list"
        >
          <X size={16} />
        </button>
      </div>

      <div className="drawer-scroll">
        {isAdmin && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 4 }}>
            <Button
              variant="primary"
              size="sm"
              fullWidth
              onClick={onOpenAddMember}
            >
              <UserPlus size={14} aria-hidden="true" />
              Add member
            </Button>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={onOpenJoinRequests}
            >
              <Inbox size={14} aria-hidden="true" />
              Join requests
            </Button>
          </div>
        )}

        <p className="drawer-note">
          Membership is currently workspace-wide (shared across all channels).
          Online presence is not provided by the backend.
        </p>

        {normalized.map((member, index) => {
          const isYou =
            currentUserId && String(member.id) === String(currentUserId);
          const isLastAdmin = member.role === "admin" && adminCount <= 1;

          return (
            <div key={member.id || index} className="drawer-member">
              <Avatar
                name={member.username || member.email || "Member"}
                src={member.avatar}
                seed={member.id}
                size={32}
              />
              <div className="drawer-member-info">
                <div className="drawer-member-name">
                  {member.username || "Member"}
                  {isYou ? " (you)" : ""}
                </div>
                {member.email && (
                  <div className="drawer-member-email">{member.email}</div>
                )}
              </div>
              <div className="drawer-member-actions">
                <span
                  className={`role-tag${member.role === "admin" ? " role-tag-admin" : ""}`}
                >
                  {member.role === "admin" ? "Admin" : "Member"}
                </span>

                {isAdmin && member.id && (
                  <button
                    type="button"
                    className="drawer-remove-btn"
                    disabled={isLastAdmin}
                    title={
                      isLastAdmin
                        ? "Cannot remove the last workspace admin"
                        : `Remove ${member.username || member.email || "member"}`
                    }
                    aria-label={
                      isLastAdmin
                        ? "Cannot remove the last workspace admin"
                        : `Remove ${member.username || member.email || "member"}`
                    }
                    onClick={() => onRequestRemoveMember(member)}
                  >
                    <UserMinus size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
