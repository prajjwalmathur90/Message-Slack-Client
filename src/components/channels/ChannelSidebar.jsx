import {
  Check,
  ChevronDown,
  Copy,
  Hash,
  Inbox,
  LayoutGrid,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getValidMembers } from "../../utils/workspace";
import { ActionMenu } from "../common/ActionMenu";
import { Avatar } from "../common/Avatar";

export function ChannelSidebar({
  workspace,
  channels,
  activeChannelId,
  onSelectChannel,
  isAdmin,
  onOpenCreateChannel,
  onRequestEditChannel,
  onRequestDeleteChannel,
  onOpenAddMember,
  onOpenJoinRequests,
  onOpenEditWorkspace,
  onRequestDeleteWorkspace,
  user,
  userRole,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const handleCopyJoinCode = async () => {
    if (!workspace?.joinCode) return;
    try {
      await navigator.clipboard.writeText(workspace.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const members = getValidMembers(workspace);

  return (
    <aside
      className={`channel-sidebar${isOpenMobile ? " is-open" : ""}`}
      aria-label="Workspace navigation"
    >
      <div className="sidebar-header" ref={menuRef}>
        <button
          type="button"
          className="sidebar-ws-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
        >
          <span className="sidebar-ws-name">
            {workspace?.name || "Workspace"}
          </span>
          <ChevronDown size={15} color="var(--color-text-muted)" />
        </button>

        <button
          type="button"
          className="icon-btn sidebar-close-mobile"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>

        {menuOpen && workspace && (
          <div className="sidebar-menu" role="menu">
            <div className="sidebar-menu-info">
              <div className="sidebar-menu-title">{workspace.name}</div>
              {workspace.description && (
                <p className="sidebar-menu-desc">{workspace.description}</p>
              )}
              {workspace.joinCode && (
                <div className="sidebar-menu-joincode">
                  <span>Code: {workspace.joinCode}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 22, height: 22 }}
                    onClick={handleCopyJoinCode}
                    title="Copy join code"
                    aria-label="Copy join code"
                  >
                    {copied ? (
                      <Check size={13} color="var(--color-success)" />
                    ) : (
                      <Copy size={13} />
                    )}
                  </button>
                </div>
              )}
            </div>

            {isAdmin && (
              <>
                <button
                  type="button"
                  className="sidebar-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenCreateChannel();
                  }}
                >
                  <Plus size={14} />
                  Create channel
                </button>
                <button
                  type="button"
                  className="sidebar-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAddMember();
                  }}
                >
                  <UserPlus size={14} />
                  Add member
                </button>
                <button
                  type="button"
                  className="sidebar-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenJoinRequests();
                  }}
                >
                  <Inbox size={14} />
                  Join requests
                </button>
                <button
                  type="button"
                  className="sidebar-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenEditWorkspace();
                  }}
                >
                  <Pencil size={14} />
                  Edit workspace
                </button>
                <button
                  type="button"
                  className="sidebar-menu-item sidebar-menu-item-danger"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onRequestDeleteWorkspace();
                  }}
                >
                  <Trash2 size={14} />
                  Delete workspace
                </button>
                <div className="sidebar-menu-divider" role="separator" />
              </>
            )}

            <button
              type="button"
              className="sidebar-menu-item"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                navigate("/workspaces");
              }}
            >
              <LayoutGrid size={14} />
              All workspaces
            </button>

            <button
              type="button"
              className="sidebar-menu-item sidebar-menu-item-danger"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        )}
      </div>

      <div className="sidebar-scroll">
        <section aria-labelledby="sidebar-channels-heading">
          <div className="sidebar-section-header">
            <h2 id="sidebar-channels-heading" className="sidebar-section-title">
              Channels
            </h2>
            {isAdmin && (
              <button
                type="button"
                className="sidebar-section-btn"
                onClick={onOpenCreateChannel}
                title="Create channel"
                aria-label="Create channel"
              >
                <Plus size={15} />
              </button>
            )}
          </div>

          {channels.length === 0 ? (
            <p
              style={{
                padding: "4px 8px",
                fontSize: "12.5px",
                color: "var(--color-text-muted)",
              }}
            >
              No channels in this workspace yet.
            </p>
          ) : (
            <ul className="channel-list">
              {channels.map((channel) => {
                const isActive = channel._id === activeChannelId;
                return (
                  <li
                    key={channel._id}
                    className={`channel-row${isAdmin ? " has-admin-action" : ""}`}
                  >
                    <button
                      type="button"
                      className={`channel-item${isActive ? " is-active" : ""}`}
                      onClick={() => {
                        onSelectChannel(channel._id);
                        onCloseMobile();
                      }}
                      aria-current={isActive ? "true" : undefined}
                    >
                      <Hash
                        size={15}
                        strokeWidth={isActive ? 2.2 : 1.9}
                        className="channel-item-icon"
                        aria-hidden="true"
                      />
                      <span className="channel-item-name">{channel.name}</span>
                    </button>

                    {isAdmin && (
                      <ActionMenu
                        className="channel-more-menu"
                        label={`More options for #${channel.name}`}
                        items={[
                          {
                            label: "Edit channel",
                            icon: Pencil,
                            onSelect: () => onRequestEditChannel(channel),
                          },
                          {
                            label: "Delete channel",
                            icon: Trash2,
                            danger: true,
                            onSelect: () => onRequestDeleteChannel(channel),
                          },
                        ]}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {isAdmin && (
            <button
              type="button"
              className="sidebar-add-channel"
              onClick={onOpenCreateChannel}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Add channel</span>
            </button>
          )}
        </section>

        <section aria-labelledby="sidebar-members-heading">
          <div className="sidebar-section-header">
            <h2 id="sidebar-members-heading" className="sidebar-section-title">
              Members ({members.length})
            </h2>
            {isAdmin && (
              <button
                type="button"
                className="sidebar-section-btn"
                onClick={onOpenAddMember}
                title="Add member"
                aria-label="Add member"
              >
                <UserPlus size={14} />
              </button>
            )}
          </div>

          {members.length > 0 && (
            <ul className="sidebar-member-list">
              {members.slice(0, 12).map((member, index) => (
                <li
                  key={member.id || index}
                  className="sidebar-member-row"
                  title={member.email || member.username || "Member"}
                >
                  <Avatar
                    name={member.username || member.email || "Member"}
                    src={member.avatar}
                    seed={member.id}
                    size={22}
                  />
                  <span className="sidebar-member-name">
                    {member.username || member.email || "Member"}
                  </span>
                  {member.role === "admin" && (
                    <span
                      style={{
                        fontSize: "10.5px",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Admin
                    </span>
                  )}
                </li>
              ))}
              {members.length > 12 && (
                <li
                  style={{
                    padding: "4px 8px",
                    fontSize: "11.5px",
                    color: "var(--color-text-muted)",
                  }}
                >
                  +{members.length - 12} more in members panel
                </li>
              )}
            </ul>
          )}

          {isAdmin && (
            <button
              type="button"
              className="sidebar-add-channel"
              onClick={onOpenAddMember}
            >
              <UserPlus size={14} aria-hidden="true" />
              <span>Add member</span>
            </button>
          )}
        </section>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <Avatar
            name={user?.username || user?.email || "User"}
            src={user?.avatar}
            seed={user?.id}
            size={30}
          />
          <div className="sidebar-user-meta">
            <div className="sidebar-user-name">
              {user?.username || "Signed-in user"}
            </div>
            <div className="sidebar-user-role">
              {userRole === "admin"
                ? "Workspace admin"
                : user?.email || "Member"}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
}
