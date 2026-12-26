import { useState } from "react";

import { getApiErrorMessage, getApiFieldErrors } from "../../services/api";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";

function CreateWorkspaceForm({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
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

    setFieldErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const created = await onCreate({
        name: trimmedName,
        description: description.trim(),
      });
      onClose(created);
    } catch (error) {
      const serverFields = getApiFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setSubmitError(
        getApiErrorMessage(error, "Unable to create workspace right now."),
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
      title="Create workspace"
      subtitle="A #general channel is created automatically and you are added as an admin."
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
            form="create-workspace-form"
            loading={isSubmitting}
          >
            Create workspace
          </Button>
        </>
      }
    >
      <form
        id="create-workspace-form"
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        noValidate
      >
        <ErrorBanner message={submitError} />

        <div className="field">
          <label className="field-label" htmlFor="workspace-name-input">
            Workspace name
          </label>
          <input
            id="workspace-name-input"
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
          <label className="field-label" htmlFor="workspace-desc-input">
            Description{" "}
            <span style={{ color: "var(--color-text-muted)" }}>(optional)</span>
          </label>
          <textarea
            id="workspace-desc-input"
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

export function CreateWorkspaceModal({ isOpen, onClose, onCreate }) {
  if (!isOpen) return null;
  return <CreateWorkspaceForm onClose={onClose} onCreate={onCreate} />;
}
