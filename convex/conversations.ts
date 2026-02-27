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
export const getUserConversations = query({
  args: {
    userId: v.id("users"),
  },

  handler: async (ctx, args) => {
    // get conversations where user is member
    const conversations = await ctx.db
      .query("conversations")
      .collect();

    // filter conversations containing this user
    const userConversations = conversations.filter((c) =>
      c.members.includes(args.userId)
    );

    // attach last message + members info
    return await Promise.all(
      userConversations.map(async (conv) => {
        const members = await Promise.all(
          conv.members.map((id) => ctx.db.get(id))
        );

        return {
          ...conv,
          members,
        };
      })
    );
  },
});