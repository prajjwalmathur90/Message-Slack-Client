import { io } from "socket.io-client";

import { SOCKET_EVENTS } from "../constants/socketEvents";
import { SOCKET_ACK_TIMEOUT_MS } from "../constants/storage";

/**
 * Dedicated Socket.IO client manager.
 *
 * Current backend notes (not yet modified in this frontend phase):
 * - Server does NOT validate auth cookies/tokens during the Socket.IO handshake.
 *   Do not treat this connection as server-authenticated.
 * - Server declares `LeaveChannel` in eventConstants.js but has no handler registered.
 *   Callers reset the socket connection on channel switches via `resetSocket()` so
 *   previous room memberships are cleared cleanly.
 */
let socketInstance = null;

function getSocketUrl() {
  const configured = import.meta.env.VITE_SOCKET_URL;
  return configured && configured.trim() ? configured.trim() : undefined;
}

export function getSocket() {
  return socketInstance;
}

export function connectSocket() {
  if (socketInstance) {
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
    return socketInstance;
  }

  const url = getSocketUrl();
  const options = {
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    autoConnect: true,
  };

  socketInstance = url ? io(url, options) : io(options);
  return socketInstance;
}

export function disconnectSocket() {
  if (!socketInstance) return;
  socketInstance.removeAllListeners();
  socketInstance.disconnect();
  socketInstance = null;
}

/**
 * Tears down the current socket and opens a fresh one.
 * Used when switching channels so stale room memberships are cleared
 * while the backend lacks a `LeaveChannel` handler.
 */
export function resetSocket() {
  disconnectSocket();
  return connectSocket();
}

export function joinChannel(socket, channelId) {
  return new Promise((resolve, reject) => {
    if (!socket || !channelId) {
      reject(new Error("Socket or channel ID is missing."));
      return;
    }

    socket
      .timeout(SOCKET_ACK_TIMEOUT_MS)
      .emit(SOCKET_EVENTS.JOIN_CHANNEL, { channelId }, (err, response) => {
        if (err) {
          reject(new Error("Timed out waiting to join channel."));
          return;
        }
        if (response?.success) {
          resolve(response);
        } else {
          reject(new Error(response?.message || "Failed to join channel."));
        }
      });
  });
}

export function sendMessage(socket, { body, channelId, senderId, workspaceId }) {
  return new Promise((resolve, reject) => {
    if (!socket || !socket.connected) {
      reject(new Error("Not connected to messaging server."));
      return;
    }

    socket.timeout(SOCKET_ACK_TIMEOUT_MS).emit(
      SOCKET_EVENTS.NEW_MESSAGE,
      {
        body,
        channelId,
        senderId,
        workspaceId,
      },
      (err, response) => {
        if (err) {
          reject(
            new Error(
              "No acknowledgement received from server. Your message may still have been saved.",
            ),
          );
          return;
        }
        if (response?.success) {
          resolve(response);
        } else {
          reject(new Error(response?.message || "Failed to send message."));
        }
      },
    );
  });
}
