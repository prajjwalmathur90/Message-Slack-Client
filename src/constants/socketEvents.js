// Exact event names from backend/src/utils/common/eventConstants.js.
// Do not rename these without updating the backend event constants in lockstep.
export const SOCKET_EVENTS = Object.freeze({
  JOIN_CHANNEL: "JoinChannel",
  NEW_MESSAGE: "NewMessage",
  NEW_MESSAGE_RECEIVED: "NewMessageReceived",
  MESSAGE_UPDATED: "MessageUpdated",
  MESSAGE_DELETED: "MessageDeleted",
  // Declared in backend eventConstants.js, currently no registered server handler.
  LEAVE_CHANNEL: "LeaveChannel",
});
