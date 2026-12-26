import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { getApiErrorMessage } from "../../services/api";
import { formatMessageTime, formatTimestampLabel } from "../../utils/date";
import { ActionMenu } from "../common/ActionMenu";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";

function InlineMessageEditor({ initialBody, onSave, onCancel }) {
  const [draft, setDraft] = useState(initialBody);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [draft]);

  const trimmed = draft.trim();
  const hasChanges = Boolean(trimmed) && trimmed !== initialBody.trim();

  const submit = async () => {
    if (!trimmed) {
      setError("Message cannot be empty.");
      return;
    }
    if (!hasChanges) {
      onCancel();
      return;
    }
    setError("");
    setIsSaving(true);
    try {
      await onSave(trimmed);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to save changes."));
      setIsSaving(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (!isSaving) onCancel();
    } else if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="message-edit-box">
      <label className="sr-only" htmlFor="edit-message-input">
        Edit message
      </label>
      <textarea
        ref={textareaRef}
        id="edit-message-input"
        className="message-edit-input"
        rows={1}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          if (error) setError("");
        }}
        onKeyDown={handleKeyDown}
        disabled={isSaving}
        maxLength={4000}
      />
      <div className="message-edit-footer">
        <span className={error ? "composer-error" : "message-edit-hint"}>
          {error || "Enter to save · Shift + Enter for new line · Esc to cancel"}
        </span>
        <div className="message-edit-actions">
          <Button
            size="sm"
            variant="secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={submit}
            loading={isSaving}
            disabled={!trimmed}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MessageItem({
  message,
  sender,
  isGrouped,
  isOwnMessage,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRequestDelete,
}) {
  const fullTimestamp = formatTimestampLabel(message.createdAt);
  const shortTime = formatMessageTime(message.createdAt);
  const isEdited = Boolean(message.editedAt);

  return (
    <div
      className={`message-row${isGrouped ? " is-compact" : " is-head"}${isEditing ? " is-editing" : ""}`}
    >
      <div className="message-gutter">
        {isGrouped ? (
          <span className="message-compact-time" title={fullTimestamp}>
            {shortTime}
          </span>
        ) : (
          <Avatar
            name={sender.username}
            src={sender.avatar}
            seed={sender.id || sender.username}
            size={34}
            title={sender.username}
          />
        )}
      </div>

      <div className="message-content">
        {!isGrouped && (
          <div className="message-meta">
            <span className="message-sender">{sender.username}</span>
            {fullTimestamp && (
              <time
                className="message-time"
                dateTime={message.createdAt}
                title={new Date(message.createdAt).toLocaleString()}
              >
                {fullTimestamp}
              </time>
            )}
            {isEdited && (
              <span
                className="message-edited-tag"
                title={`Edited ${new Date(message.editedAt).toLocaleString()}`}
              >
                (edited)
              </span>
            )}
          </div>
        )}

        {isEditing ? (
          <InlineMessageEditor
            key={message._id}
            initialBody={message.body || ""}
            onSave={(nextBody) => onSaveEdit(message._id, nextBody)}
            onCancel={onCancelEdit}
          />
        ) : (
          <div className="message-body">
            {message.body}
            {isGrouped && isEdited && (
              <span
                className="message-edited-tag message-edited-inline"
                title={`Edited ${new Date(message.editedAt).toLocaleString()}`}
              >
                (edited)
              </span>
            )}
          </div>
        )}

        {message.image && (
          <div className="message-image-wrap">
            <img
              src={message.image}
              alt="Message attachment"
              className="message-image"
              loading="lazy"
            />
          </div>
        )}
      </div>

      {isOwnMessage && !isEditing && message._id && (
        <ActionMenu
          className="message-more-menu"
          label="Message options"
          items={[
            {
              label: "Edit message",
              icon: Pencil,
              onSelect: () => onStartEdit(message._id),
            },
            {
              label: "Delete message",
              icon: Trash2,
              danger: true,
              onSelect: () => onRequestDelete(message),
            },
          ]}
        />
      )}
    </div>
  );
}
