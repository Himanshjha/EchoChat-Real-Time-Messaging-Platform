import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreateConversation = mutation({
  args: {
    userA: v.id("users"),
    userB: v.id("users"),
  },

  handler: async (ctx, { userA, userB }) => {
    // ✅ Sort IDs
    const sorted = [userA, userB].sort();
    const membersKey = `${sorted[0]}_${sorted[1]}`;

    // ✅ check existing
    const existing = await ctx.db
      .query("conversations")
      .withIndex("by_membersKey", (q) =>
        q.eq("membersKey", membersKey)
      )
      .unique();

    if (existing) return existing._id;

    // ✅ create once only
    return await ctx.db.insert("conversations", {
      members: sorted,
      membersKey,
      isGroup: false,
      lastMessage: "",
      lastMessageAt: Date.now(),
    });
  },
});

export const getConversation = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.conversationId);
  },
});