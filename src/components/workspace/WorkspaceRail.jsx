import { LayoutGrid, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { getInitials } from "../../utils/avatar";
import { BrandMark } from "../common/BrandMark";

export function WorkspaceRail({
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onOpenCreateWorkspace,
}) {
  return (
    <nav className="ws-rail" aria-label="Workspaces">
      <Link
        to="/workspaces"
        className="rail-brand"
        title="All workspaces"
        aria-label="Relay — All workspaces"
      >
        <BrandMark size={30} />
      </Link>

      <div className="rail-divider" role="separator" />

      <div className="rail-list">
        {workspaces.map((workspace) => {
          const isActive = workspace._id === activeWorkspaceId;
          return (
            <div
              key={workspace._id}
              className={`rail-item-wrap${isActive ? " is-active" : ""}`}
            >
              <span className="rail-indicator" aria-hidden="true" />
              <button
                type="button"
                className={`rail-tile${isActive ? " is-active" : ""}`}
                onClick={() => onSelectWorkspace(workspace._id)}
                title={workspace.name}
                aria-label={`Open workspace ${workspace.name}`}
                aria-current={isActive ? "true" : undefined}
              >
                {getInitials(workspace.name, "W")}
              </button>
            </div>
          );
        })}

        <div className="rail-item-wrap">
          <button
            type="button"
            className="rail-tile rail-tile-add"
            onClick={onOpenCreateWorkspace}
            title="Create workspace"
            aria-label="Create workspace"
          >
            <Plus size={17} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="rail-divider" role="separator" />

      <div className="rail-bottom">
        <Link
          to="/workspaces"
          className="rail-tile rail-tile-add"
          style={{ borderStyle: "solid", borderColor: "#2e3b34" }}
          title="Workspace directory"
          aria-label="Workspace directory"
        >
          <LayoutGrid size={16} />
        </Link>
      </div>
    </nav>
  );
}
