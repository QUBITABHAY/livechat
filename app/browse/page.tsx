"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import {
  Users,
  Circle,
  MessageSquare,
  ArrowLeft,
  Search,
  Filter,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";

export default function Browse() {
  const { user: clerkUser, isLoaded } = useUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "online" | "offline"
  >("all");
  const allUsers = useQuery(api.users.getAll);
  const currentUser = useQuery(
    api.users.getByClerkId,
    clerkUser?.id ? { clerkId: clerkUser.id } : "skip",
  );
  const createConversation = useMutation(api.conversations.getOrCreate);
  const router = useRouter();

  if (!isLoaded || allUsers === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0b14]">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          Loading users...
        </div>
      </div>
    );
  }

  const otherUsers = allUsers.filter((u) => {
    if (u.clerkId === clerkUser?.id) return false;

    const matchesSearch =
      (u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
      (u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "online" && u.isOnline) ||
      (statusFilter === "offline" && !u.isOnline);

    return matchesSearch && matchesStatus;
  });

  const handleChat = async (otherUserId: Id<"users">) => {
    if (!currentUser) return;
    const conversationId = await createConversation({
      participantA: currentUser._id,
      participantB: otherUserId,
    });
    router.push(`/chat?id=${conversationId}`);
  };

  return (
    <div className="min-h-screen bg-[#f6f6f8] dark:bg-[#0c0b14] font-sans text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Sticky Header Section */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#0c0b14]/80 backdrop-blur-md border-b border-black/5 dark:border-white/5 px-4 md:px-10 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 md:gap-6">
            <button
              onClick={() => router.push("/chat")}
              className="flex items-center justify-center h-10 w-10 shrink-0 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowLeft
                size={20}
                className="text-slate-900 dark:text-slate-100"
              />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                Browse Users
              </h1>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse relative">
                  <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-50 animate-ping" />
                </span>
                <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-medium">
                  {otherUsers.length} user{otherUsers.length !== 1 ? "s" : ""}{" "}
                  on the platform
                </p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="relative flex items-center">
              <Search size={18} className="absolute left-3 text-slate-400" />
              <input
                className="bg-black/5 dark:bg-white/5 border-none focus:ring-1 focus:ring-[#2513ec] rounded-xl pl-10 pr-4 py-2 w-64 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 outline-none"
                placeholder="Search members..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              onClick={() => {
                setStatusFilter((prev) =>
                  prev === "all"
                    ? "online"
                    : prev === "online"
                      ? "offline"
                      : "all",
                );
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border cursor-pointer ${
                statusFilter !== "all"
                  ? "bg-[#2513ec]/10 border-[#2513ec]/30 text-[#2513ec] dark:text-indigo-400"
                  : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border-transparent dark:border-white/5"
              }`}
            >
              <Filter size={16} />
              {statusFilter === "all"
                ? "Filter Status"
                : statusFilter === "online"
                  ? "Online Only"
                  : "Offline Only"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full p-6 md:p-10">
        {otherUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/5 dark:bg-white/5 mx-auto mb-4 border border-black/10 dark:border-white/10">
              <Users size={28} className="text-slate-400" />
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              No other users yet
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              You're the first one here! Share the app with friends to start
              chatting.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {otherUsers.map((user) => (
              <div
                key={user._id}
                className="bg-white/50 dark:bg-white/5 backdrop-blur-md rounded-xl p-6 flex flex-col items-center text-center border border-black/5 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-lg dark:hover:border-[#2513ec]/40 group"
              >
                <div className="relative mb-4">
                  <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-white/50 dark:border-white/10 shadow-sm group-hover:border-[#2513ec]/50 transition-colors">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name}
                        width={96}
                        height={96}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-slate-200 dark:bg-slate-800 text-2xl font-bold text-slate-500">
                        {user.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  {/* Status Indicator */}
                  <div className="absolute bottom-1 right-1 h-5 w-5 bg-[#f6f6f8] dark:bg-[#0c0b14] rounded-full flex items-center justify-center">
                    <span
                      className={`block h-3.5 w-3.5 rounded-full ${user.isOnline ? "bg-emerald-500" : "bg-slate-400"}`}
                    />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-0.5 truncate w-full px-2">
                  {user.name}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 truncate w-full px-2">
                  {user.email || "No email provided"}
                </p>

                <button
                  onClick={() => handleChat(user._id)}
                  className="w-full py-2.5 rounded-lg text-white font-bold text-sm flex items-center justify-center gap-2 bg-linear-to-br from-[#2513ec] to-purple-600 shadow-md shadow-[#2513ec]/30 hover:scale-[1.02] hover:shadow-lg hover:shadow-[#2513ec]/50 transition-all cursor-pointer"
                >
                  <MessageSquare size={16} />
                  Chat Now
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
