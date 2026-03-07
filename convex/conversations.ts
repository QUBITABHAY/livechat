import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreate = mutation({
  args: {
    participantA: v.id("users"),
    participantB: v.id("users"),
  },
  handler: async (ctx, args) => {
    const allConversations = await ctx.db.query("conversations").collect();

    const existing = allConversations.find(
      (c) =>
        !c.isGroup &&
        c.participants.length === 2 &&
        c.participants.includes(args.participantA) &&
        c.participants.includes(args.participantB),
    );

    if (existing) return existing._id;

    return await ctx.db.insert("conversations", {
      participants: [args.participantA, args.participantB],
      isGroup: false,
      lastMessageAt: Date.now(),
    });
  },
});

export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const allConversations = await ctx.db.query("conversations").collect();

    const userConversations = allConversations.filter((c) =>
      c.participants.includes(args.userId),
    );

    const withDetails = await Promise.all(
      userConversations.map(async (conv) => {
        const otherParticipantId = conv.participants.find(
          (id) => id !== args.userId,
        );
        const otherUser = otherParticipantId
          ? await ctx.db.get(otherParticipantId)
          : null;

        const lastMessage = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) => q.eq("conversationId", conv._id))
          .order("desc")
          .first();

        const readStatus = await ctx.db
          .query("readStatus")
          .withIndex("by_user_conversation", (q) =>
            q.eq("userId", args.userId).eq("conversationId", conv._id),
          )
          .unique();

        const lastReadAt = readStatus?.lastReadAt ?? 0;

        const allMessages = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) => q.eq("conversationId", conv._id))
          .collect();

        const unreadCount = allMessages.filter(
          (m) => m._creationTime > lastReadAt && m.senderId !== args.userId,
        ).length;

        return {
          ...conv,
          otherUser,
          lastMessage,
          unreadCount,
        };
      }),
    );

    return withDetails.sort(
      (a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0),
    );
  },
});

export const markAsRead = mutation({
  args: {
    userId: v.id("users"),
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("readStatus")
      .withIndex("by_user_conversation", (q) =>
        q.eq("userId", args.userId).eq("conversationId", args.conversationId),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { lastReadAt: Date.now() });
    } else {
      await ctx.db.insert("readStatus", {
        userId: args.userId,
        conversationId: args.conversationId,
        lastReadAt: Date.now(),
      });
    }
  },
});
