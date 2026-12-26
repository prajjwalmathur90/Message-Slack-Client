import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Spinner } from "../common/Spinner";

export function MessageComposer({
  channelName,
  socketStatus,
  isSending,
  sendError,
  missingUserId,
  onSend,
  onClearError,
}) {
  const [draft, setDraft] = useState("");
  const textareaRef = useRef(null);

  const isJoined = socketStatus === "joined";
  const canType = Boolean(channelName) && !missingUserId;
  const canSend = canType && isJoined && draft.trim().length > 0 && !isSending;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [draft]);

  const submitMessage = async () => {
    if (!canSend) return;
    const payload = draft;
    const result = await onSend(payload);
    if (result?.ok) {
      setDraft("");
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const placeholder = missingUserId
    ? "Sign in again to send messages"
    : channelName
      ? `Message #${channelName}`
      : "Select a channel";

  let statusHint = "Enter to send · Shift + Enter for new line";
  if (missingUserId) {
    statusHint = "User profile metadata unavailable in this session.";
  } else if (socketStatus === "connecting" || socketStatus === "joining") {
    statusHint = "Joining channel room before sending…";
  } else if (socketStatus === "reconnecting") {
    statusHint = "Reconnecting to server…";
  } else if (socketStatus === "error" || socketStatus === "disconnected") {
    statusHint = "Disconnected from messaging server.";
  }

  return (
    <div className="composer-area">
      <div className={`composer-box${!canType || !isJoined ? " is-disabled" : ""}`}>
        <label htmlFor="message-composer-input" className="sr-only">
          {placeholder}
        </label>
        <textarea
          ref={textareaRef}
          id="message-composer-input"
          className="composer-input"
          rows={1}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (sendError) onClearError();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={!canType || isSending}
        />
        <button
          type="button"
          className="composer-send"
          onClick={submitMessage}
          disabled={!canSend}
          aria-label="Send message"
          title="Send message"
        >
          {isSending ? (
            <Spinner size={14} label="Sending" />
          ) : (
            <SendHorizontal size={16} />
          )}
        </button>
      </div>

      <div className="composer-footer">
        <span className={sendError ? "composer-error" : undefined}>
          {sendError || statusHint}
        </span>
      </div>
    </div>
  );
}
