import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  /* ================= USERS ================= */

  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
    isOnline: v.boolean(),
    lastSeen: v.number(),
  })
    .index("by_clerkId", ["clerkId"]),

  /* ================= CONVERSATIONS ================= */

  conversations: defineTable({
  members: v.array(v.id("users")),
  membersKey: v.optional(v.string()),
  isGroup: v.boolean(),
  name: v.optional(v.string()),
  lastMessage: v.optional(v.string()),
  lastMessageAt: v.optional(v.number()),
  typingUser: v.optional(v.id("users")),
})
.index("by_membersKey", ["membersKey"]),

  /* ================= MESSAGES ================= */

  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),

    text: v.string(),
    createdAt: v.number(),

    deleted: v.boolean(),

    // unread system
    readBy: v.array(v.id("users")),
  })
    // realtime subscription index
    .index("by_conversation", ["conversationId"]),
});