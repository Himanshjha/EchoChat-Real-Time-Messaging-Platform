"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function ConversationSidebar() {
  const { user } = useUser();
  const router = useRouter();

  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  const conversations = useQuery(
    api.conversations.getUserConversations,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  if (!conversations) return null;

  return (
    <div className="w-80 border-r bg-white h-full overflow-y-auto">
      {conversations.length === 0 && (
        <p className="p-4 text-gray-400">
          No conversations yet
        </p>
      )}

      {conversations.map((c) => (
        <div
          key={c._id}
          onClick={() => router.push(`/chat/${c._id}`)}
          className="p-4 border-b hover:bg-gray-50 cursor-pointer"
        >
          <p className="font-medium">
            Conversation
          </p>

          <p className="text-xs text-gray-400 truncate">
            {c.lastMessage || "Start chatting"}
          </p>
        </div>
      ))}
    </div>
  );
}