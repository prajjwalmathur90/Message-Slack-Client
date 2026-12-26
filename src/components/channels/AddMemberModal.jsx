import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { getApiErrorMessage } from "../../services/api";
import { fetchAllUsers } from "../../services/userService";
import { getMemberId } from "../../utils/workspace";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";
import { Spinner } from "../common/Spinner";

function AddMemberForm({ workspace, onClose, onAddMember }) {
  const [users, setUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [role, setRole] = useState("member");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const list = await fetchAllUsers();
        if (!cancelled) {
          setUsers(Array.isArray(list) ? list : []);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            getApiErrorMessage(error, "Unable to load users list."),
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingUsers(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const existingMemberIds = useMemo(() => {
    const set = new Set();
    for (const member of workspace?.members || []) {
      const id = getMemberId(member);
      if (id) set.add(id);
    }
    return set;
  }, [workspace]);

  const availableUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users
      .filter((u) => {
        const id = String(u._id ?? u.id ?? "");
        return id && !existingMemberIds.has(id);
      })
      .filter((u) => {
        if (!query) return true;
        return (
          u.username?.toLowerCase().includes(query) ||
          u.email?.toLowerCase().includes(query)
        );
      });
  }, [users, existingMemberIds, search]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedUserId) {
      setSubmitError("Select a user to add.");
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);
    try {
      const updated = await onAddMember(selectedUserId, role);
      onClose(updated);
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "Unable to add member right now."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={() => {
        if (!isSubmitting) onClose(null);
      }}
      title="Add member"
      subtitle={`Add an existing user to ${workspace?.name || "this workspace"}.`}
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => onClose(null)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="add-member-form"
            loading={isSubmitting}
            disabled={!selectedUserId || isLoadingUsers}
          >
            Add member
          </Button>
        </>
      }
    >
      <ErrorBanner
        tone="info"
        message="In the current database schema, membership is shared across all channels in a workspace."
      />

      <ErrorBanner message={submitError || loadError} />

      <form
        id="add-member-form"
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <div className="field">
          <label className="field-label" htmlFor="member-search-input">
            Find user
          </label>
          <input
            id="member-search-input"
            className="input"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by username or email…"
            autoFocus
          />
        </div>

        <div className="user-picker-list" role="listbox" aria-label="Available users">
          {isLoadingUsers ? (
            <div className="user-picker-empty">
              <Spinner size={16} label="Loading users" />
            </div>
          ) : availableUsers.length === 0 ? (
            <div className="user-picker-empty">
              {search.trim()
                ? "No matching users available to add."
                : "All registered users are already members of this workspace."}
            </div>
          ) : (
            availableUsers.map((candidate) => {
              const id = String(candidate._id ?? candidate.id);
              const isSelected = id === selectedUserId;
              return (
                <button
                  key={id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`user-picker-option${isSelected ? " is-selected" : ""}`}
                  onClick={() => {
                    setSelectedUserId(id);
                    if (submitError) setSubmitError("");
                  }}
                >
                  <Avatar
                    name={candidate.username || candidate.email}
                    src={candidate.avatar}
                    seed={id}
                    size={30}
                  />
                  <div className="user-picker-meta">
                    <div className="user-picker-name">
                      {candidate.username || "User"}
                    </div>
                    <div className="user-picker-email">{candidate.email}</div>
                  </div>
                  {isSelected && (
                    <Check size={16} color="var(--color-accent)" aria-hidden="true" />
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="member-role-select">
            Role
          </label>
          <select
            id="member-role-select"
            className="role-select"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="member">Member — can view and send messages</option>
            <option value="admin">
              Admin — can create/delete channels and manage members
            </option>
          </select>
        </div>
      </form>
    </Modal>
  );
}

export function AddMemberModal({ isOpen, workspace, onClose, onAddMember }) {
  if (!isOpen) return null;
  return (
    <AddMemberForm
      workspace={workspace}
      onClose={onClose}
      onAddMember={onAddMember}
    />
  );
}
