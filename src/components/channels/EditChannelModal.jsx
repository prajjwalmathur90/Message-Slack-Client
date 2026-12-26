import { useState } from "react";

import { getApiErrorMessage, getApiFieldErrors } from "../../services/api";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";

function EditChannelForm({ channel, workspaceName, onClose, onUpdate }) {
  const initialName = channel?.name || "";
  const [channelName, setChannelName] = useState(initialName);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedDraft = channelName.trim().toLowerCase().replace(/\s+/g, "-");
  const hasChanges = Boolean(normalizedDraft) && normalizedDraft !== initialName;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!normalizedDraft) {
      setFieldErrors({ channelName: "Channel name is required." });
      return;
    }

    if (normalizedDraft.length > 60) {
      setFieldErrors({
        channelName: "Channel name must be 60 characters or fewer.",
      });
      return;
    }

    if (!hasChanges) {
      onClose(null);
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const updatedWorkspace = await onUpdate(channel._id, normalizedDraft);
      onClose(updatedWorkspace);
    } catch (error) {
      const serverFields = getApiFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setSubmitError(
        getApiErrorMessage(error, "Unable to update channel right now."),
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
      title="Edit channel"
      subtitle={
        workspaceName
          ? `Rename #${initialName} in ${workspaceName}.`
          : `Rename #${initialName}.`
      }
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
            form="edit-channel-form"
            loading={isSubmitting}
            disabled={!hasChanges}
          >
            Save changes
          </Button>
        </>
      }
    >
      <form
        id="edit-channel-form"
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        noValidate
      >
        <ErrorBanner message={submitError} />

        <div className="field">
          <label className="field-label" htmlFor="edit-channel-name-input">
            Channel name
          </label>
          <input
            id="edit-channel-name-input"
            className={`input${fieldErrors.channelName ? " input-invalid" : ""}`}
            type="text"
            value={channelName}
            onChange={(event) => setChannelName(event.target.value)}
            placeholder="e.g. product-updates"
            maxLength={60}
            autoFocus
            required
          />
          {fieldErrors.channelName ? (
            <span className="field-error">{fieldErrors.channelName}</span>
          ) : (
            <span className="field-hint">
              Spaces are converted to hyphens automatically.
            </span>
          )}
        </div>
      </form>
    </Modal>
  );
}

export function EditChannelModal({
  isOpen,
  channel,
  workspaceName,
  onClose,
  onUpdate,
}) {
  if (!isOpen || !channel) return null;
  return (
    <EditChannelForm
      key={`${channel._id}-${channel.name}`}
      channel={channel}
      workspaceName={workspaceName}
      onClose={onClose}
      onUpdate={onUpdate}
    />
  );
}
