const STATUS_META = {
  joined: {
    label: "Connected",
    tone: "is-live",
    title:
      "Socket.IO connected and joined this channel room. Note: backend does not yet authenticate socket handshakes.",
  },
  joining: {
    label: "Joining…",
    tone: "is-pending",
    title: "Waiting for JoinChannel acknowledgement from the server.",
  },
  connecting: {
    label: "Connecting…",
    tone: "is-pending",
    title: "Opening Socket.IO connection to the backend.",
  },
  reconnecting: {
    label: "Reconnecting…",
    tone: "is-pending",
    title: "Connection lost. Attempting to reconnect automatically.",
  },
  disconnected: {
    label: "Offline",
    tone: "is-error",
    title: "Socket.IO is currently disconnected.",
  },
  error: {
    label: "Connection error",
    tone: "is-error",
    title: "Unable to connect or join the channel room.",
  },
};

export function ConnectionBadge({ status, error }) {
  const meta = STATUS_META[status] || STATUS_META.disconnected;

  return (
    <span
      className={`connection-badge ${meta.tone}`}
      title={error || meta.title}
      role="status"
      aria-live="polite"
    >
      <span className="connection-dot" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
