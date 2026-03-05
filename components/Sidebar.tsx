"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageSquare, Users, LogOut, Plus } from "lucide-react";
import { SignOutButton } from "@clerk/nextjs";

export default function Sidebar() {
  const { user: clerkUser } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeConversationId = searchParams.get("id");

  const currentUser = useQuery(
    api.users.getByClerkId,
    clerkUser?.id ? { clerkId: clerkUser.id } : "skip",
  );

  const conversations = useQuery(
    api.conversations.getByUser,
    currentUser?._id ? { userId: currentUser._id } : "skip",
  );

  return (
    <div className="flex h-screen w-80 flex-col border-r border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background">
            <MessageSquare size={18} />
          </div>
          <span className="text-lg font-bold tracking-tight">Chats</span>
        </div>
        <button
          onClick={() => router.push("/browse")}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-colors cursor-pointer"
          title="Browse users"
        >
          <Plus size={20} />
        </button>
      </div>

      {currentUser && (
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          {currentUser.image ? (
            <img
              src={currentUser.image}
              alt={currentUser.name}
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-semibold">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {currentUser.email}
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {conversations === undefined ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <Users size={32} className="mb-3 text-muted-foreground" />
            <p className="text-sm font-medium">No conversations yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Browse users to start chatting
            </p>
            <button
              onClick={() => router.push("/browse")}
              className="mt-4 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-80 cursor-pointer"
            >
              Browse Users
            </button>
          </div>
        ) : (
          <div className="flex flex-col py-2">
            {conversations.map((conv) => {
              const isActive = activeConversationId === conv._id;
              return (
                <button
                  key={conv._id}
                  onClick={() => router.push(`/chat?id=${conv._id}`)}
                  className={`flex items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                    isActive ? "bg-muted" : "hover:bg-muted/50"
                  }`}
                >
                  {conv.otherUser?.image ? (
                    <img
                      src={conv.otherUser.image}
                      alt={conv.otherUser.name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                      {conv.otherUser?.name?.charAt(0)?.toUpperCase() ?? "?"}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {conv.otherUser?.name ?? "Unknown"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {conv.lastMessage?.body ?? "No messages yet"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-border p-4">
        <SignOutButton>
          <button className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer">
            <LogOut size={16} />
            Sign out
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}
