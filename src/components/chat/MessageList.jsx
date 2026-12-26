import { Hash, MessageSquare } from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";

import { formatDateDivider, isSameDay, toDate } from "../../utils/date";
import { resolveMessageSender } from "../../utils/workspace";
import { Button } from "../common/Button";
import { ErrorBanner } from "../common/ErrorBanner";
import { Spinner } from "../common/Spinner";
import { MessageItem } from "./MessageItem";

const GROUP_WINDOW_MS = 5 * 60 * 1000;

export function MessageList({
  channelId,
  channelName,
  messages,
  memberMap,
  currentUser,
  hasMore,
  isLoadingHistory,
  isLoadingMore,
  historyError,
  editingMessageId,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRequestDelete,
  onReloadHistory,
  onLoadOlder,
}) {
  const scrollRef = useRef(null);
  const prevChannelRef = useRef(channelId);
  const prevMessageCountRef = useRef(0);
  const pendingScrollAdjustRef = useRef(null);
  const shouldStickToBottomRef = useRef(true);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldStickToBottomRef.current = distanceFromBottom < 80;
  };

  // Preserve scroll offset when older messages are prepended
  const handleLoadOlderClick = async () => {
    const el = scrollRef.current;
    if (el) {
      pendingScrollAdjustRef.current = {
        prevScrollHeight: el.scrollHeight,
        prevScrollTop: el.scrollTop,
      };
    }
    const added = await onLoadOlder();
    if (!added) {
      pendingScrollAdjustRef.current = null;
    }
  };

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (pendingScrollAdjustRef.current) {
      const { prevScrollHeight, prevScrollTop } = pendingScrollAdjustRef.current;
      const heightDiff = el.scrollHeight - prevScrollHeight;
      el.scrollTop = prevScrollTop + heightDiff;
      pendingScrollAdjustRef.current = null;
      prevMessageCountRef.current = messages.length;
      return;
    }

    const channelChanged = prevChannelRef.current !== channelId;
    const newMessagesAdded = messages.length > prevMessageCountRef.current;

    if (channelChanged) {
      el.scrollTop = el.scrollHeight;
      shouldStickToBottomRef.current = true;
    } else if (newMessagesAdded && shouldStickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }

    prevChannelRef.current = channelId;
    prevMessageCountRef.current = messages.length;
  }, [channelId, messages]);

  useEffect(() => {
    if (!isLoadingHistory && scrollRef.current && shouldStickToBottomRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isLoadingHistory]);

  if (isLoadingHistory && messages.length === 0) {
    return (
      <div className="chat-state-center">
        <Spinner size={20} label="Loading messages" />
        <span className="chat-state-text">
          Loading history for #{channelName}…
        </span>
      </div>
    );
  }

  if (historyError && messages.length === 0) {
    return (
      <div className="chat-state-center">
        <div style={{ maxWidth: 440, width: "100%" }}>
          <ErrorBanner
            message={historyError}
            action={
              <Button size="sm" variant="secondary" onClick={onReloadHistory}>
                Retry
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="message-scroll"
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      aria-label={`Messages in ${channelName}`}
    >
      {historyError && (
        <div style={{ marginBottom: 14 }}>
          <ErrorBanner
            message={historyError}
            action={
              <Button size="sm" variant="secondary" onClick={onReloadHistory}>
                Retry
              </Button>
            }
          />
        </div>
      )}

      {hasMore && (
        <div className="message-pagination">
          <Button
            size="sm"
            variant="secondary"
            loading={isLoadingMore}
            onClick={handleLoadOlderClick}
          >
            Load earlier messages
          </Button>
        </div>
      )}

      {!hasMore && messages.length > 0 && (
        <div className="message-beginning">
          <div className="message-beginning-title">
            <Hash size={17} color="var(--color-text-muted)" aria-hidden="true" />
            <span>{channelName}</span>
          </div>
          <p className="message-beginning-text">
            This is the start of the message history in #{channelName}.
          </p>
        </div>
      )}

      {messages.length === 0 ? (
        <div
          className="chat-state-center"
          style={{ minHeight: "calc(100% - 20px)" }}
        >
          <div className="ws-empty-icon">
            <MessageSquare size={18} aria-hidden="true" />
          </div>
          <h2 className="chat-state-title">No messages yet</h2>
          <p className="chat-state-text">
            Nothing has been posted in #{channelName} yet. Start the
            conversation by sending the first message below.
          </p>
        </div>
      ) : (
        messages.map((message, index) => {
          const sender = resolveMessageSender(message, memberMap, currentUser);
          const prevMessage = index > 0 ? messages[index - 1] : null;
          const prevSender = prevMessage
            ? resolveMessageSender(prevMessage, memberMap, currentUser)
            : null;

          const currentDate = toDate(message.createdAt);
          const prevDate = prevMessage ? toDate(prevMessage.createdAt) : null;
          const showDivider =
            currentDate && (!prevDate || !isSameDay(prevDate, currentDate));

          const withinGroupWindow =
            !showDivider &&
            prevDate &&
            currentDate &&
            currentDate.getTime() - prevDate.getTime() <= GROUP_WINDOW_MS;

          const isGrouped =
            Boolean(prevSender) &&
            withinGroupWindow &&
            Boolean(sender.id) &&
            sender.id === prevSender.id;

          const key = message._id || `${message.createdAt}-${index}`;

          return (
            <Fragment key={key}>
              {showDivider && (
                <div className="date-divider" role="separator">
                  <span className="date-divider-label">
                    {formatDateDivider(currentDate)}
                  </span>
                </div>
              )}
              <MessageItem
                message={message}
                sender={sender}
                isGrouped={isGrouped}
                isOwnMessage={
                  Boolean(currentUser?.id) &&
                  Boolean(sender.id) &&
                  String(sender.id) === String(currentUser.id)
                }
                isEditing={
                  Boolean(editingMessageId) &&
                  String(editingMessageId) === String(message._id)
                }
                onStartEdit={onStartEdit}
                onCancelEdit={onCancelEdit}
                onSaveEdit={onSaveEdit}
                onRequestDelete={onRequestDelete}
              />
            </Fragment>
          );
        })
      )}
    </div>
  );
}
