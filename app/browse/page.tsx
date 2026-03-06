"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Users, Circle, MessageSquare, ArrowLeft } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";

export default function Browse() {
  const { user: clerkUser, isLoaded } = useUser();
  const allUsers = useQuery(api.users.getAll);
  const currentUser = useQuery(
    api.users.getByClerkId,
    clerkUser?.id ? { clerkId: clerkUser.id } : "skip",
  );
  const createConversation = useMutation(api.conversations.getOrCreate);
  const router = useRouter();

  if (!isLoaded || allUsers === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Loading users...
        </div>
      </div>
    );
  }

  const otherUsers = allUsers.filter((u) => u.clerkId !== clerkUser?.id);

  const handleChat = async (otherUserId: Id<"users">) => {
    if (!currentUser) return;
    const conversationId = await createConversation({
      participantA: currentUser._id,
      participantB: otherUserId,
    });
    router.push(`/chat?id=${conversationId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-2xl px-4 py-8 md:px-6 md:py-16">
        <div className="mb-8 flex items-center gap-3">
          <button
            onClick={() => router.push("/chat")}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors cursor-pointer shrink-0"
            title="Back to chats"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background shrink-0">
            <Users size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Browse Users</h1>
            <p className="text-sm text-muted-foreground">
              {otherUsers.length} user{otherUsers.length !== 1 ? "s" : ""} on
              the platform
            </p>
          </div>
        </div>

        {otherUsers.length === 0 ? (
          <div className="rounded-2xl border border-border bg-muted/30 p-8 md:p-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mx-auto mb-4">
              <Users size={28} className="text-muted-foreground" />
            </div>
            <p className="text-lg font-semibold">No other users yet</p>
            <p className="mt-1.5 text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
              You&apos;re the first one here! Share the app with friends to
              start chatting.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {otherUsers.map((user) => (
              <div
                key={user._id}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/50"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-lg font-semibold text-muted-foreground">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{user.name}</p>
                  <p className="text-sm text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <Circle
                      size={8}
                      fill="currentColor"
                      className={
                        user.isOnline ? "text-emerald-500" : "text-zinc-400"
                      }
                    />
                    {user.isOnline ? "Online" : "Offline"}
                  </div>

                  <button
                    onClick={() => handleChat(user._id)}
                    className="flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-80 cursor-pointer"
                  >
                    <MessageSquare size={14} />
                    Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
