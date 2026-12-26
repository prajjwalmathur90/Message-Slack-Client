import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";

import { getApiErrorMessage } from "../../services/api";
import {
  approveJoinRequest,
  fetchJoinRequests,
  rejectJoinRequest,
} from "../../services/workspaceService";
import { formatTimestampLabel } from "../../utils/date";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";
import { Spinner } from "../common/Spinner";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

function JoinRequestsContent({ workspace, onClose, onWorkspaceUpdated }) {
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [refreshTick, setRefreshTick] = useState(0);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await fetchJoinRequests(workspace._id, {
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page: 1,
          limit: 50,
        });
        if (!cancelled) {
          setItems(result.items);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, "Unable to load join requests."));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [workspace._id, statusFilter, refreshTick]);

  const selectTab = (nextKey) => {
    if (nextKey === statusFilter) return;
    setIsLoading(true);
    setError("");
    setStatusFilter(nextKey);
  };

  const handleDecision = async (requestId, decision) => {
    setActionId(`${requestId}:${decision}`);
    setError("");
    try {
      if (decision === "approve") {
        const data = await approveJoinRequest(workspace._id, requestId);
        if (data?.workspace && typeof onWorkspaceUpdated === "function") {
          onWorkspaceUpdated(data.workspace);
        }
      } else {
        await rejectJoinRequest(workspace._id, requestId);
      }
      setIsLoading(true);
      setRefreshTick((n) => n + 1);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          decision === "approve"
            ? "Unable to approve join request."
            : "Unable to reject join request.",
        ),
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Join requests"
      subtitle={`Review incoming requests for ${workspace?.name || "this workspace"}.`}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="jr-tabs" role="tablist" aria-label="Filter by status">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab.key}
            className={`jr-tab${statusFilter === tab.key ? " is-active" : ""}`}
            onClick={() => selectTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} />

      <div className="jr-list">
        {isLoading ? (
          <div className="user-picker-empty">
            <Spinner size={16} label="Loading join requests" />
          </div>
        ) : items.length === 0 ? (
          <div className="user-picker-empty">
            No {statusFilter === "ALL" ? "" : statusFilter.toLowerCase()} join
            requests.
          </div>
        ) : (
          items.map((req) => {
            const isApproving = actionId === `${req.id}:approve`;
            const isRejecting = actionId === `${req.id}:reject`;
            const busy = Boolean(actionId);

            return (
              <div key={req.id} className="jr-item">
                <div className="jr-item-top">
                  <Avatar
                    name={req.user?.name || req.user?.email || "User"}
                    src={req.user?.avatar}
                    seed={req.user?.id}
                    size={32}
                  />
                  <div className="jr-item-meta">
                    <div className="jr-item-name">
                      {req.user?.name || "User"}
                    </div>
                    <div className="jr-item-email">{req.user?.email}</div>
                    <div className="jr-item-time">
                      Requested {formatTimestampLabel(req.requestedAt)}
                    </div>
                  </div>
                  <span
                    className={`role-tag${
                      req.status === "APPROVED"
                        ? " role-tag-admin"
                        : req.status === "REJECTED"
                          ? " jr-tag-rejected"
                          : ""
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {req.status === "PENDING" ? (
                  <div className="jr-item-actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={isRejecting}
                      disabled={busy}
                      onClick={() => handleDecision(req.id, "reject")}
                    >
                      <X size={13} aria-hidden="true" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      loading={isApproving}
                      disabled={busy}
                      onClick={() => handleDecision(req.id, "approve")}
                    >
                      <Check size={13} aria-hidden="true" />
                      Approve
                    </Button>
                  </div>
                ) : (
                  req.reviewedAt && (
                    <div className="jr-item-reviewed">
                      {req.status === "APPROVED" ? "Approved" : "Rejected"}{" "}
                      {formatTimestampLabel(req.reviewedAt)}
                      {req.reviewedBy?.name
                        ? ` by ${req.reviewedBy.name}`
                        : ""}
                    </div>
                  )
                )}
              </div>
            );
          })
        )}
      </div>
    </Modal>
  );
}

export function JoinRequestsModal({
  isOpen,
  workspace,
  onClose,
  onWorkspaceUpdated,
}) {
  if (!isOpen || !workspace) return null;
  return (
    <JoinRequestsContent
      key={workspace._id}
      workspace={workspace}
      onClose={onClose}
      onWorkspaceUpdated={onWorkspaceUpdated}
    />
  );
}
