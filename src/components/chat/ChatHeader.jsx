import { Hash, Menu, Users } from "lucide-react";

import { ConnectionBadge } from "./ConnectionBadge";

export function ChatHeader({
  channelName,
  workspaceName,
  memberCount,
  socketStatus,
  socketError,
  isMembersOpen,
  onToggleMembers,
  onOpenMobileSidebar,
}) {
  return (
    <header className="chat-header">
      <div className="chat-header-left">
        <button
          type="button"
          className="icon-btn chat-menu-toggle"
          onClick={onOpenMobileSidebar}
          aria-label="Open channels sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="chat-channel-heading">
          {channelName ? (
            <>
              <Hash
                size={17}
                className="chat-channel-hash"
                aria-hidden="true"
              />
              <h1 className="chat-channel-name">{channelName}</h1>
            </>
          ) : (
            <h1 className="chat-channel-name">Select a channel</h1>
          )}
        </div>

        {workspaceName && channelName && (
          <span className="chat-channel-sub">{workspaceName}</span>
        )}
      </div>

      <div className="chat-header-right">
        {channelName && (
          <ConnectionBadge status={socketStatus} error={socketError} />
        )}

        <button
          type="button"
          className={`header-members-btn${isMembersOpen ? " is-open" : ""}`}
          onClick={onToggleMembers}
          aria-expanded={isMembersOpen}
          aria-label={`Toggle members list (${memberCount})`}
        >
          <Users size={14} aria-hidden="true" />
          <span>{memberCount}</span>
          <span className="header-members-label">
            {memberCount === 1 ? "member" : "members"}
          </span>
        </button>
      </div>
    </header>
  );
}
