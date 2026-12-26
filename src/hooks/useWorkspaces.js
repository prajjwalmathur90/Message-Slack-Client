import { useContext } from "react";

import { WorkspaceContext } from "../context/contexts";

export function useWorkspaces() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspaces must be used within a WorkspaceProvider");
  }
  return ctx;
}
