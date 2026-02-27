import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/* ================= SEND MESSAGE ================= */

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    text: v.string(),
  },

  handler: async (ctx, args) => {
    const id = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: args.senderId,
      text: args.text,
      createdAt: Date.now(),
      deleted: false,
      readBy: [args.senderId],
    });

    await ctx.db.patch(args.conversationId, {
      lastMessage: args.text,
      lastMessageAt: Date.now(),
    });

    return id;
  },
});

/* ================= GET MESSAGES ================= */

export const getMessages = query({
  args: { conversationId: v.id("conversations") },

  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .order("asc")
      .collect();
  },
});

/* ================= MARK AS READ ================= */

export const markAsRead = mutation({
  args: {
    conversationId: v.id("conversations"),
  },

  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();

    for (const msg of messages) {
      if (!msg.readBy.includes(msg.senderId)) {
        await ctx.db.patch(msg._id, {
          readBy: [...msg.readBy, msg.senderId],
        });
      }
    }
  },
});