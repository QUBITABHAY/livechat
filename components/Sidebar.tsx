"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageSquare, Users, LogOut, Plus } from "lucide-react";
import Image from "next/image";
import { SignOutButton } from "@clerk/nextjs";

interface SidebarProps {
  onSelectConversation?: () => void;
}

export default function Sidebar({ onSelectConversation }: SidebarProps) {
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
    <div className="flex h-full w-full flex-col bg-slate-50 dark:bg-[#0c0b14] font-sans text-slate-900 dark:text-slate-100">
      <div className="flex items-center justify-between p-6">
        <h1 className="text-xl font-bold dark:text-white">Messages</h1>
        <button
          onClick={() => router.push("/browse")}
          className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all cursor-pointer"
          title="Browse users"
        >
          <Plus size={20} />
        </button>
      </div>

      {currentUser && (
        <div className="flex items-center gap-3 px-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="relative shrink-0">
            {currentUser.image ? (
              <Image
                src={currentUser.image}
                alt={currentUser.name}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover border-2 border-white dark:border-[#0c0b14] shadow-sm"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-sm font-semibold border-2 border-white dark:border-[#0c0b14] shadow-sm">
                {currentUser.name?.charAt(0)?.toUpperCase()}
              </div>
            )}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-[#0c0b14]"></div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm dark:text-slate-100 truncate">
              {currentUser.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {currentUser.email}
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent">
        {conversations === undefined ? (
          <div className="flex items-center justify-center py-12 text-slate-400">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 mb-4 border border-slate-200/50 dark:border-white/10 shadow-sm">
              <Users size={28} className="text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No conversations yet
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-[200px]">
              Start a new conversation by browsing users.
            </p>
            <button
              onClick={() => router.push("/browse")}
              className="mt-5 rounded-full bg-indigo-500 px-6 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600 cursor-pointer transition-colors shadow-md shadow-indigo-500/20"
            >
              Browse Users
            </button>
          </div>
        ) : (
          <div className="flex flex-col space-y-1">
            {conversations.map((conv) => {
              const isActive = activeConversationId === conv._id;
              return (
                <button
                  key={conv._id}
                  onClick={() => {
                    router.push(`/chat?id=${conv._id}`);
                    onSelectConversation?.();
                  }}
                  className={`flex items-center gap-4 p-3 rounded-xl transition-all cursor-pointer w-full text-left group ${
                    isActive
                      ? "bg-indigo-500/10 border border-indigo-500/20 shadow-sm dark:bg-indigo-500/10 dark:border-indigo-500/20"
                      : "border border-transparent hover:bg-slate-100 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="relative shrink-0">
                    {conv.otherUser?.image ? (
                      <Image
                        src={conv.otherUser.image}
                        alt={conv.otherUser.name}
                        width={48}
                        height={48}
                        className={`h-12 w-12 rounded-full object-cover border-2 shadow-sm transition-transform group-hover:scale-105 ${
                          isActive
                            ? "border-indigo-100 dark:border-indigo-900"
                            : "border-white dark:border-[#0c0b14]"
                        }`}
                      />
                    ) : (
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full shadow-sm text-sm font-semibold border-2 transition-transform group-hover:scale-105 ${
                          isActive
                            ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-500 border-white dark:border-[#0c0b14]"
                        }`}
                      >
                        {conv.otherUser?.name?.charAt(0)?.toUpperCase() ?? "?"}
                      </div>
                    )}
                    {conv.otherUser?.isOnline && (
                      <span
                        className={`absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 ${
                          isActive
                            ? "border-indigo-50 dark:border-[#100f1c]"
                            : "border-white dark:border-[#0c0b14]"
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <h3
                        className={`font-semibold text-sm truncate ${isActive ? "text-indigo-900 dark:text-indigo-100" : "text-slate-900 dark:text-slate-100"}`}
                      >
                        {conv.otherUser?.name ?? "Unknown"}
                      </h3>
                      {conv.lastMessage && (
                        <span
                          className={`text-[10px] shrink-0 ml-2 ${
                            isActive
                              ? "text-indigo-500 font-medium"
                              : "text-slate-400"
                          }`}
                        >
                          {new Date(
                            conv.lastMessage._creationTime,
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <p
                        className={`text-xs truncate ${isActive ? "text-indigo-700 dark:text-indigo-300" : "text-slate-500 dark:text-slate-400"}`}
                      >
                        {conv.lastMessage?.body ?? "No messages yet"}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="shrink-0 ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-white shadow-sm">
                          {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-[81px] p-4 border-t border-slate-200 dark:border-slate-800 shrink-0 flex flex-col justify-center">
        <SignOutButton>
          <button className="flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer group">
            <LogOut
              size={16}
              className="group-hover:translate-x-[-2px] transition-transform"
            />
            Sign out
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}
