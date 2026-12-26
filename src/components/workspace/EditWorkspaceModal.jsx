import { useState } from "react";

import { getApiErrorMessage, getApiFieldErrors } from "../../services/api";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";

function EditWorkspaceForm({ workspace, onClose, onUpdate }) {
  const initialName = workspace?.name || "";
  const initialDescription = workspace?.description || "";

  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasChanges =
    name.trim() !== initialName.trim() ||
    description.trim() !== initialDescription.trim();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const nextErrors = {};

    if (trimmedName.length < 3) {
      nextErrors.name = "Workspace name must be at least 3 characters.";
    } else if (trimmedName.length > 50) {
      nextErrors.name = "Workspace name must be 50 characters or fewer.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    if (!hasChanges) {
      onClose(null);
      return;
    }

    const payload = {};
    if (trimmedName !== initialName.trim()) {
      payload.name = trimmedName;
    }
    if (trimmedDescription !== initialDescription.trim()) {
      payload.description = trimmedDescription;
    }

    setFieldErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const updated = await onUpdate(workspace._id, payload);
      onClose(updated);
    } catch (error) {
      const serverFields = getApiFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setSubmitError(
        getApiErrorMessage(error, "Unable to update workspace right now."),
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
      title="Workspace settings"
      subtitle="Update the name or description of this workspace."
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
            form="edit-workspace-form"
            loading={isSubmitting}
            disabled={!hasChanges}
          >
            Save changes
          </Button>
        </>
      }
    >
      <form
        id="edit-workspace-form"
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        noValidate
      >
        <ErrorBanner message={submitError} />

        <div className="field">
          <label className="field-label" htmlFor="edit-workspace-name-input">
            Workspace name
          </label>
          <input
            id="edit-workspace-name-input"
            className={`input${fieldErrors.name ? " input-invalid" : ""}`}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Engineering"
            maxLength={50}
            autoFocus
            required
          />
          {fieldErrors.name ? (
            <span className="field-error">{fieldErrors.name}</span>
          ) : (
            <span className="field-hint">Between 3 and 50 characters.</span>
          )}
        </div>

        <div className="field">
          <label className="field-label" htmlFor="edit-workspace-desc-input">
            Description{" "}
            <span style={{ color: "var(--color-text-muted)" }}>(optional)</span>
          </label>
          <textarea
            id="edit-workspace-desc-input"
            className={`textarea${fieldErrors.description ? " input-invalid" : ""}`}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What is this workspace for?"
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>
      </form>
    </Modal>
  );
}

export function EditWorkspaceModal({ isOpen, workspace, onClose, onUpdate }) {
  if (!isOpen || !workspace) return null;
  return (
    <EditWorkspaceForm
      key={`${workspace._id}-${workspace.name}-${workspace.description || ""}`}
      workspace={workspace}
      onClose={onClose}
      onUpdate={onUpdate}
    />
  );
}
