import { useCallback, useEffect, useRef, useState } from "react";

import { SOCKET_EVENTS } from "../constants/socketEvents";
import { MESSAGE_PAGE_SIZE } from "../constants/storage";
import { getApiErrorMessage } from "../services/api";
import {
  deleteMessage as deleteMessageApi,
  fetchChannelMessages,
  updateMessage as updateMessageApi,
} from "../services/messageService";
import {
  disconnectSocket,
  joinChannel,
  resetSocket,
  sendMessage as sendSocketMessage,
} from "../services/socket";

function sortChronologically(messages) {
  return [...messages].sort((a, b) => {
    const timeA = new Date(a?.createdAt || 0).getTime();
    const timeB = new Date(b?.createdAt || 0).getTime();
    return timeA - timeB;
  });
}

function mergeUniqueMessages(existing, incoming) {
  const map = new Map();

  for (const msg of existing) {
    if (!msg) continue;
    const key = msg._id ? String(msg._id) : `${msg.createdAt}-${msg.body}`;
    map.set(key, msg);
  }

  for (const msg of incoming) {
    if (!msg) continue;
    const key = msg._id ? String(msg._id) : `${msg.createdAt}-${msg.body}`;
    const prev = map.get(key);
    // Preserve populated sender object if existing message already had it
    if (
      prev &&
      typeof prev.senderId === "object" &&
      prev.senderId !== null &&
      typeof msg.senderId !== "object"
    ) {
      map.set(key, { ...msg, senderId: prev.senderId });
    } else {
      map.set(key, msg);
    }
  }

  return sortChronologically(Array.from(map.values()));
}

const EMPTY_HISTORY = {
  channelId: null,
  messages: [],
  page: 1,
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
  error: "",
};

/**
 * Manages message history (paginated HTTP) and real-time Socket.IO room
 * lifecycle for the currently selected channel.
 *
 * Because the current backend does not implement a `LeaveChannel` handler,
 * switching channels resets the Socket.IO connection so stale room memberships
 * are dropped. All incoming `NewMessageReceived` events are also strictly
 * filtered by active `channelId`.
 */
export function useChannelChat({ workspaceId, channelId, userId, enabled }) {
  const [historyState, setHistoryState] = useState(EMPTY_HISTORY);
  const [socketState, setSocketState] = useState({
    channelId: null,
    status: "disconnected",
    error: "",
  });
  const [isSending, setIsSending] = useState(false);
  const [sendErrorState, setSendErrorState] = useState({
    channelId: null,
    message: "",
  });
  const [reconnectTick, setReconnectTick] = useState(0);

  const socketRef = useRef(null);
  const activeChannelRef = useRef(channelId);

  useEffect(() => {
    activeChannelRef.current = channelId;
  }, [channelId]);

  const currentHistory =
    enabled && channelId && historyState.channelId === channelId
      ? historyState
      : {
          ...EMPTY_HISTORY,
          channelId,
          isLoading: Boolean(enabled && channelId),
        };

  const socketStatus =
    enabled && channelId
      ? socketState.channelId === channelId
        ? socketState.status
        : "connecting"
      : "disconnected";

  const socketError =
    enabled && channelId && socketState.channelId === channelId
      ? socketState.error
      : "";

  const sendError =
    enabled && channelId && sendErrorState.channelId === channelId
      ? sendErrorState.message
      : "";

  // 1. Load initial message history whenever active channel changes
  useEffect(() => {
    if (!enabled || !channelId) {
      return undefined;
    }

    let cancelled = false;

    async function loadInitialMessages() {
      try {
        const fetched = await fetchChannelMessages(
          channelId,
          1,
          MESSAGE_PAGE_SIZE,
        );
        if (cancelled) return;
        setHistoryState({
          channelId,
          messages: mergeUniqueMessages([], fetched),
          page: 1,
          hasMore: fetched.length === MESSAGE_PAGE_SIZE,
          isLoading: false,
          isLoadingMore: false,
          error: "",
        });
      } catch (error) {
        if (cancelled) return;
        setHistoryState({
          channelId,
          messages: [],
          page: 1,
          hasMore: false,
          isLoading: false,
          isLoadingMore: false,
          error: getApiErrorMessage(error, "Unable to load message history."),
        });
      }
    }

    loadInitialMessages();

    return () => {
      cancelled = true;
    };
  }, [enabled, channelId]);

  const reloadHistory = useCallback(async () => {
    if (!channelId) return;
    setHistoryState((prev) =>
      prev.channelId === channelId
        ? { ...prev, isLoading: true, error: "" }
        : { ...EMPTY_HISTORY, channelId, isLoading: true },
    );
    try {
      const fetched = await fetchChannelMessages(
        channelId,
        1,
        MESSAGE_PAGE_SIZE,
      );
      if (activeChannelRef.current !== channelId) return;
      setHistoryState((prev) => {
        const existing = prev.channelId === channelId ? prev.messages : [];
        return {
          channelId,
          messages: mergeUniqueMessages(existing, fetched),
          page: 1,
          hasMore: fetched.length === MESSAGE_PAGE_SIZE,
          isLoading: false,
          isLoadingMore: false,
          error: "",
        };
      });
    } catch (error) {
      if (activeChannelRef.current !== channelId) return;
      setHistoryState((prev) => ({
        ...(prev.channelId === channelId ? prev : { ...EMPTY_HISTORY, channelId }),
        isLoading: false,
        error: getApiErrorMessage(error, "Unable to load message history."),
      }));
    }
  }, [channelId]);

  const loadOlderMessages = useCallback(async () => {
    if (!channelId || currentHistory.isLoadingMore || !currentHistory.hasMore) {
      return 0;
    }

    const nextPage = currentHistory.page + 1;
    setHistoryState((prev) => ({
      ...(prev.channelId === channelId ? prev : { ...EMPTY_HISTORY, channelId }),
      isLoadingMore: true,
      error: "",
    }));

    try {
      const fetched = await fetchChannelMessages(
        channelId,
        nextPage,
        MESSAGE_PAGE_SIZE,
      );
      if (activeChannelRef.current !== channelId) return 0;
      setHistoryState((prev) => {
        const existing = prev.channelId === channelId ? prev.messages : [];
        return {
          channelId,
          messages: mergeUniqueMessages(fetched, existing),
          page: nextPage,
          hasMore: fetched.length === MESSAGE_PAGE_SIZE,
          isLoading: false,
          isLoadingMore: false,
          error: "",
        };
      });
      return fetched.length;
    } catch (error) {
      if (activeChannelRef.current !== channelId) return 0;
      setHistoryState((prev) => ({
        ...(prev.channelId === channelId ? prev : { ...EMPTY_HISTORY, channelId }),
        isLoadingMore: false,
        error: getApiErrorMessage(error, "Unable to load earlier messages."),
      }));
      return 0;
    }
  }, [channelId, currentHistory.hasMore, currentHistory.isLoadingMore, currentHistory.page]);

  // 2. Establish fresh Socket.IO connection & join active channel room
  useEffect(() => {
    if (!enabled || !channelId) {
      disconnectSocket();
      socketRef.current = null;
      return undefined;
    }

    let disposed = false;
    const socket = resetSocket();
    socketRef.current = socket;

    const performJoin = async () => {
      if (disposed) return;
      setSocketState({ channelId, status: "joining", error: "" });
      try {
        await joinChannel(socket, channelId);
        if (disposed || activeChannelRef.current !== channelId) return;
        setSocketState({ channelId, status: "joined", error: "" });
      } catch (error) {
        if (disposed || activeChannelRef.current !== channelId) return;
        setSocketState({
          channelId,
          status: "error",
          error: error?.message || "Failed to join channel room.",
        });
      }
    };

    const handleConnect = () => {
      if (disposed) return;
      performJoin();
    };

    const handleDisconnect = (reason) => {
      if (disposed) return;
      if (reason === "io client disconnect") {
        setSocketState({ channelId, status: "disconnected", error: "" });
      } else {
        setSocketState({
          channelId,
          status: "reconnecting",
          error: "Connection interrupted. Attempting to reconnect.",
        });
      }
    };

    const handleConnectError = (err) => {
      if (disposed) return;
      setSocketState({
        channelId,
        status: "error",
        error: err?.message
          ? `Socket connection error: ${err.message}`
          : "Unable to connect to messaging server.",
      });
    };

    const handleReconnectAttempt = () => {
      if (disposed) return;
      setSocketState((prev) => ({
        channelId,
        status: "reconnecting",
        error: prev.channelId === channelId ? prev.error : "",
      }));
    };

    const handleNewMessage = (incomingMessage) => {
      if (disposed || !incomingMessage) return;
      if (String(incomingMessage.channelId) !== String(channelId)) return;
      setHistoryState((prev) => {
        const existing = prev.channelId === channelId ? prev.messages : [];
        return {
          ...(prev.channelId === channelId
            ? prev
            : { ...EMPTY_HISTORY, channelId }),
          channelId,
          messages: mergeUniqueMessages(existing, [incomingMessage]),
        };
      });
    };

    const handleMessageUpdated = (updatedMessage) => {
      if (disposed || !updatedMessage?._id) return;
      if (String(updatedMessage.channelId) !== String(channelId)) return;
      setHistoryState((prev) => {
        if (prev.channelId !== channelId) return prev;
        return {
          ...prev,
          messages: prev.messages.map((msg) =>
            String(msg._id) === String(updatedMessage._id)
              ? updatedMessage
              : msg,
          ),
        };
      });
    };

    const handleMessageDeleted = (payload) => {
      const deletedId = payload?.messageId ?? payload?._id;
      if (disposed || !deletedId) return;
      if (
        payload?.channelId &&
        String(payload.channelId) !== String(channelId)
      ) {
        return;
      }
      setHistoryState((prev) => {
        if (prev.channelId !== channelId) return prev;
        return {
          ...prev,
          messages: prev.messages.filter(
            (msg) => String(msg._id) !== String(deletedId),
          ),
        };
      });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.io.on("reconnect_attempt", handleReconnectAttempt);
    socket.on(SOCKET_EVENTS.NEW_MESSAGE_RECEIVED, handleNewMessage);
    socket.on(SOCKET_EVENTS.MESSAGE_UPDATED, handleMessageUpdated);
    socket.on(SOCKET_EVENTS.MESSAGE_DELETED, handleMessageDeleted);

    if (socket.connected) {
      performJoin();
    }

    return () => {
      disposed = true;
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.io.off("reconnect_attempt", handleReconnectAttempt);
      socket.off(SOCKET_EVENTS.NEW_MESSAGE_RECEIVED, handleNewMessage);
      socket.off(SOCKET_EVENTS.MESSAGE_UPDATED, handleMessageUpdated);
      socket.off(SOCKET_EVENTS.MESSAGE_DELETED, handleMessageDeleted);
      disconnectSocket();
      socketRef.current = null;
    };
  }, [enabled, channelId, reconnectTick]);

  const reconnect = useCallback(() => {
    setSocketState({ channelId, status: "connecting", error: "" });
    setReconnectTick((n) => n + 1);
  }, [channelId]);

  const sendMessage = useCallback(
    async (rawBody) => {
      const body = String(rawBody || "").trim();
      if (!body) return { ok: false, error: "Message cannot be empty." };
      if (!channelId || !workspaceId) {
        return { ok: false, error: "No active channel selected." };
      }
      if (!userId) {
        const msg =
          "Missing user profile ID in this session. Please sign in again to send messages.";
        setSendErrorState({ channelId, message: msg });
        return { ok: false, error: msg };
      }
      if (socketStatus !== "joined" || !socketRef.current?.connected) {
        const msg = "Wait until the channel connection is live before sending.";
        setSendErrorState({ channelId, message: msg });
        return { ok: false, error: msg };
      }

      setIsSending(true);
      setSendErrorState({ channelId, message: "" });
      try {
        const ack = await sendSocketMessage(socketRef.current, {
          body,
          channelId,
          senderId: userId,
          workspaceId,
        });
        // Sender also receives the NewMessageReceived broadcast; mergeUniqueMessages deduplicates by _id.
        if (ack?.data && String(ack.data.channelId) === String(channelId)) {
          setHistoryState((prev) => {
            const existing = prev.channelId === channelId ? prev.messages : [];
            return {
              ...(prev.channelId === channelId
                ? prev
                : { ...EMPTY_HISTORY, channelId }),
              channelId,
              messages: mergeUniqueMessages(existing, [ack.data]),
            };
          });
        }
        return { ok: true, data: ack?.data };
      } catch (error) {
        const message = error?.message || "Failed to send message.";
        setSendErrorState({ channelId, message });
        return { ok: false, error: message };
      } finally {
        setIsSending(false);
      }
    },
    [channelId, workspaceId, userId, socketStatus],
  );

  const clearSendError = useCallback(
    () => setSendErrorState({ channelId, message: "" }),
    [channelId],
  );

  const editMessage = useCallback(
    async (messageId, rawBody) => {
      const updated = await updateMessageApi(messageId, rawBody);
      if (updated && activeChannelRef.current === channelId) {
        setHistoryState((prev) => {
          if (prev.channelId !== channelId) return prev;
          return {
            ...prev,
            messages: prev.messages.map((msg) =>
              String(msg._id) === String(updated._id) ? updated : msg,
            ),
          };
        });
      }
      return updated;
    },
    [channelId],
  );

  const removeMessage = useCallback(
    async (messageId) => {
      const deleted = await deleteMessageApi(messageId);
      if (activeChannelRef.current === channelId) {
        setHistoryState((prev) => {
          if (prev.channelId !== channelId) return prev;
          return {
            ...prev,
            messages: prev.messages.filter(
              (msg) => String(msg._id) !== String(messageId),
            ),
          };
        });
      }
      return deleted;
    },
    [channelId],
  );

  return {
    messages: currentHistory.messages,
    hasMore: currentHistory.hasMore,
    isLoadingHistory: currentHistory.isLoading,
    isLoadingMore: currentHistory.isLoadingMore,
    historyError: currentHistory.error,
    socketStatus,
    socketError,
    isSending,
    sendError,
    clearSendError,
    reloadHistory,
    loadOlderMessages,
    sendMessage,
    editMessage,
    removeMessage,
    reconnect,
  };
}
