"use client";

import { useEffect, useRef, useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import { formatMessageTime } from "@/lib/formatMessageTime";

type Props = {
  messages: any[];
  currentUserId: Id<"users">;
  typingUser?: Id<"users">;
};

export default function MessagesList({
  messages,
  currentUserId,
  typingUser,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  /* -------- SMART AUTO SCROLL -------- */

  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, autoScroll]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;

    const nearBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < 120;

    setAutoScroll(nearBottom);
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-6 space-y-4 relative"
    >
      {messages.length === 0 && (
        <p className="text-center text-gray-400">
          No messages yet 👋
        </p>
      )}

      {messages.map((m) => {
        const isMe = m.senderId === currentUserId;

        return (
          <div
            key={m._id}
            className={`flex ${
              isMe ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs px-4 py-2 rounded-2xl shadow text-sm ${
                isMe
                  ? "bg-purple-600 text-white"
                  : "bg-white text-gray-900"
              }`}
            >
              {m.deleted ? (
                <i className="text-gray-400">
                  This message was deleted
                </i>
              ) : (
                m.text
              )}

              <span className="text-xs text-zinc-400 mt-1 block">
                {formatMessageTime(m.createdAt)}
              </span>
            </div>
          </div>
        );
      })}

      {/* Typing Indicator */}
      {typingUser && (
        <p className="text-sm text-gray-400 italic">
          Typing...
        </p>
      )}

      <div ref={bottomRef} />

      {!autoScroll && (
        <button
          className="absolute bottom-6 right-6 bg-purple-600 text-white px-3 py-1 rounded-full shadow"
          onClick={() =>
            bottomRef.current?.scrollIntoView({
              behavior: "smooth",
            })
          }
        >
          ↓ New messages
        </button>
      )}
    </div>
  );
}