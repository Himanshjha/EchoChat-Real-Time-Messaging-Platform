"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Id } from "@/convex/_generated/dataModel";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";

export default function Dashboard() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [syncing, setSyncing] = useState(false);

  /* ---------------- Mutations ---------------- */

  const upsertUser = useMutation(api.users.upsertUser);
  const getOrCreateConversation = useMutation(
    api.conversations.getOrCreateConversation
  );

  /* ---------------- Convex User ---------------- */

  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  /* ---------------- Search Users ---------------- */

  const users = useQuery(
    api.users.searchUsers,
    convexUser
      ? {
          search,
          currentUserId: convexUser._id,
        }
      : "skip"
  );

  /* ---------------- Sync Clerk User ---------------- */

  useEffect(() => {
    if (!isLoaded || !user || syncing) return;

    const sync = async () => {
      setSyncing(true);

      await upsertUser({
        clerkId: user.id,
        name: user.fullName ?? "Anonymous",
        email:
          user.primaryEmailAddress?.emailAddress ?? "",
        imageUrl: user.imageUrl,
      });

      setSyncing(false);
    };

    sync();
  }, [user?.id, isLoaded]);

  /* ---------------- Redirect ---------------- */

  useEffect(() => {
    if (isLoaded && !user) {
      router.push("/sign-in");
    }
  }, [isLoaded, user]);

  if (!isLoaded || !users || !convexUser) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-gray-400">
          Loading EchoChat...
        </p>
      </div>
    );
  }

  /* ---------------- Open Chat ---------------- */

  const handleUserClick = async (otherUserId: Id<"users">) => {
  if (!convexUser) return;

  const currentUserId = convexUser._id;

  const conversationId = await getOrCreateConversation({
    userA: currentUserId,
    userB: otherUserId,
  });

  router.push(`/chat/${conversationId}`);
};

  return (
    <div className="h-screen flex flex-col md:flex-row bg-gray-100">

      {/* ========= SIDEBAR ========= */}
      <div className="w-full md:w-80 bg-white border-r p-4 flex flex-col shadow-sm">

        <h2 className="text-2xl font-bold mb-4 text-purple-600">
          EchoChat
        </h2>

        {/* Search */}
        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4"
        />

        {/* Users */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {users.length === 0 && (
            <p className="text-sm text-gray-400 text-center mt-6">
              No users found
            </p>
          )}

          {users.map((u) => (
            <div
              key={u._id}
              onClick={() => handleUserClick(u._id)}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 cursor-pointer transition-all"
            >
              <Avatar>
                <AvatarImage src={u.imageUrl} />
                <AvatarFallback>
                  {u.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <p className="font-semibold text-gray-900">
                  {u.name}
                </p>

                <p
                  className={`text-xs ${
                    u.isOnline
                      ? "text-green-500"
                      : "text-gray-400"
                  }`}
                >
                  {u.isOnline ? "Online" : "Offline"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========= EMPTY STATE ========= */}
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-purple-50 to-gray-100">
        <div className="text-center">
          <h3 className="text-2xl font-semibold text-gray-700">
            Welcome to EchoChat 👋
          </h3>
          <p className="text-gray-500 mt-2">
            Select a user to start chatting
          </p>
        </div>
      </div>
    </div>
  );
}