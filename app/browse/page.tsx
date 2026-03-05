"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Users, Circle } from "lucide-react";

export default function Browse() {
  const { user: clerkUser, isLoaded } = useUser();
  const allUsers = useQuery(api.users.getAll);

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

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-2xl px-6 py-16">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground text-background">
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
          <div className="rounded-2xl border border-border bg-muted/30 p-12 text-center">
            <Users size={40} className="mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium">No other users yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to invite someone!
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
                  <img
                    src={user.image}
                    alt={user.name}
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
