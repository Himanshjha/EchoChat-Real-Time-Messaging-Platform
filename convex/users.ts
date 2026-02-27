import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/* =====================================================
   CREATE / UPSERT USER (Clerk → Convex Sync)
===================================================== */

export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    email: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },

  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) =>
        q.eq("clerkId", args.clerkId)
      )
      .unique();

    /* ---------- UPDATE EXISTING ---------- */
    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        imageUrl: args.imageUrl,
        isOnline: true,
        lastSeen: Date.now(),
      });

      return existing._id;
    }

    /* ---------- CREATE NEW ---------- */
    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      name: args.name,
      email: args.email ?? "",
      imageUrl: args.imageUrl,
      isOnline: true,
      lastSeen: Date.now(),
    });
  },
});

/* =====================================================
   GET USER BY CLERK ID
===================================================== */

export const getUserByClerkId = query({
  args: { clerkId: v.string() },

  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) =>
        q.eq("clerkId", args.clerkId)
      )
      .unique();
  },
});

/* =====================================================
   GET USER BY ID
===================================================== */

export const getUserById = query({
  args: { id: v.id("users") },

  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/* =====================================================
   ONLINE / OFFLINE STATUS (Feature 7)
===================================================== */

export const setUserOnlineStatus = mutation({
  args: {
    clerkId: v.string(),
    isOnline: v.boolean(),
  },

  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) =>
        q.eq("clerkId", args.clerkId)
      )
      .unique();

    if (!user) return;

    await ctx.db.patch(user._id, {
      isOnline: args.isOnline,
      lastSeen: Date.now(),
    });
  },
});

/* =====================================================
   SEARCH USERS (Feature 2)
===================================================== */

export const searchUsers = query({
  args: {
    search: v.string(),
    currentUserId: v.id("users"),
  },

  handler: async (ctx, args) => {
    const users = await ctx.db.query("users").collect();

    const searchLower = args.search.toLowerCase();

    return users
      .filter((u) => u._id !== args.currentUserId)
      .filter((u) =>
        u.name.toLowerCase().includes(searchLower)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  },
});