import { useState } from "react";

import { getApiErrorMessage, getApiFieldErrors } from "../../services/api";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Modal } from "../common/Modal";

function CreateChannelForm({ workspaceName, onClose, onCreate }) {
  const [channelName, setChannelName] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleaned = channelName.trim().toLowerCase().replace(/\s+/g, "-");

    if (!cleaned) {
      setFieldErrors({ channelName: "Channel name is required." });
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const updatedWorkspace = await onCreate(cleaned);
      onClose({ updatedWorkspace, channelName: cleaned });
    } catch (error) {
      const serverFields = getApiFieldErrors(error);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setSubmitError(
        getApiErrorMessage(error, "Unable to create channel right now."),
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
      title="Create channel"
      subtitle={
        workspaceName
          ? `Add a new channel to ${workspaceName}. Only workspace admins can create channels.`
          : "Add a new channel to this workspace."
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
            form="create-channel-form"
            loading={isSubmitting}
          >
            Create channel
          </Button>
        </>
      }
    >
      <form
        id="create-channel-form"
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        noValidate
      >
        <ErrorBanner message={submitError} />

        <div className="field">
          <label className="field-label" htmlFor="channel-name-input">
            Channel name
          </label>
          <input
            id="channel-name-input"
            className={`input${fieldErrors.channelName ? " input-invalid" : ""}`}
            type="text"
            value={channelName}
            onChange={(event) => setChannelName(event.target.value)}
            placeholder="e.g. design-review"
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

export function CreateChannelModal({
  isOpen,
  workspaceName,
  onClose,
  onCreate,
}) {
  if (!isOpen) return null;
  return (
    <CreateChannelForm
      workspaceName={workspaceName}
      onClose={onClose}
      onCreate={onCreate}
    />
  );
}
