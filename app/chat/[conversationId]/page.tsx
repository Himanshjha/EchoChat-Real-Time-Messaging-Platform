"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import MessageInput from "./MessageInput";
import { Id } from "@/convex/_generated/dataModel";
import MessagesList from "@/components/chat/MessagesList";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";
import { formatMessageTime } from "@/lib/formatMessageTime";

export default function ChatPage() {
  const params = useParams();
  const { user } = useUser();

  const conversationId =
    (Array.isArray(params.conversationId)
      ? params.conversationId[0]
      : params.conversationId) as Id<"conversations">;

  /* ---------------- Current User ---------------- */

  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  /* ---------------- Conversation ---------------- */

  const conversation = useQuery(
    api.conversations.getConversation,
    conversationId ? { conversationId } : "skip"
  );

  /* ---------------- Messages ---------------- */

  const messages = useQuery(
    api.messages.getMessages,
    conversationId ? { conversationId } : "skip"
  );

  /* ---------------- Mark As Read (Feature 9) ---------------- */

  const markAsRead = useMutation(api.messages.markAsRead);

  useEffect(() => {
    if (conversationId) {
      markAsRead({ conversationId });
    }
  }, [conversationId, markAsRead]);

  /* ---------------- Other User ---------------- */

  const otherUserId =
    conversation && convexUser
      ? conversation.members.find(
          (m) => m !== convexUser._id
        )
      : undefined;

  const otherUser = useQuery(
    api.users.getUserById,
    otherUserId ? { id: otherUserId } : "skip"
  );

  /* ---------------- Smart Auto Scroll (Feature 10) ---------------- */

  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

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

  if (!messages || !convexUser || !otherUser || !conversation)
    return null;

  return (
    <div className="flex flex-col h-screen bg-zinc-50">

      {/* ================= HEADER ================= */}
      <div className="h-16 bg-white border-b px-6 flex items-center gap-3 shadow-sm">
        <div className="relative">
          <Avatar>
            <AvatarImage src={otherUser.imageUrl} />
            <AvatarFallback>
              {otherUser.name?.charAt(0)}
            </AvatarFallback>
          </Avatar>

          {/* Online Indicator (Feature 7) */}
          {otherUser.isOnline && (
            <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white" />
          )}
        </div>

        <div>
          <p className="font-semibold text-gray-900">
            {otherUser.name}
          </p>

          <p className="text-xs text-gray-400">
            {otherUser.isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      {/* ================= MESSAGES ================= */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-6 space-y-4 relative"
      >
        {messages.length === 0 && (
          <p className="text-center text-gray-400">
            Start your conversation 👋
          </p>
        )}

        {messages.map((m) => {
          const isMe = m.senderId === convexUser._id;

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

                {/* Timestamp (Feature 4) */}
                <span className="text-xs text-zinc-400 mt-1 block">
                  {formatMessageTime(m.createdAt)}
                </span>
              </div>
            </div>
          );
        })}

        {/* Typing Indicator (Feature 8) */}
        {conversation.typingUser &&
          conversation.typingUser !== convexUser._id && (
            <p className="text-sm text-gray-400 italic">
              Typing...
            </p>
          )}

        <div ref={bottomRef} />

        {/* New Message Button */}
        {!autoScroll && (
          <button
            className="absolute bottom-6 right-6 bg-purple-600 text-white px-3 py-1 rounded-full shadow"
            onClick={() => {
              setAutoScroll(true);
              bottomRef.current?.scrollIntoView({
                behavior: "smooth",
              });
            }}
          >
            ↓ New messages
          </button>
        )}
      </div>

      {/* ================= INPUT ================= */}
      <MessageInput
        conversationId={conversationId}
        convexUserId={convexUser._id}
      />
    </div>
  );
}