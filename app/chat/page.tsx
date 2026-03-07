"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import {
  Send,
  MessageSquarePlus,
  ArrowLeft,
  SmilePlus,
  ChevronDown,
} from "lucide-react";
import Image from "next/image";
import Sidebar from "@/components/Sidebar";

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-[#0c0b14]">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}

function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();

  const timeStr = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) return timeStr;

  const isSameYear = date.getFullYear() === now.getFullYear();

  const dateStr = date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    ...(isSameYear ? {} : { year: "numeric" }),
  });

  return `${dateStr}, ${timeStr}`;
}

function ChatContent() {
  const { user } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const conversationId = searchParams.get("id") as Id<"conversations"> | null;
  const [input, setInput] = useState("");
  const [showSidebar, setShowSidebar] = useState(true);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(0);

  const messages = useQuery(
    api.message.getMessages,
    conversationId ? { conversationId } : "skip",
  );

  const currentUser = useQuery(
    api.users.getByClerkId,
    user?.id ? { clerkId: user.id } : "skip",
  );

  const conversations = useQuery(
    api.conversations.getByUser,
    currentUser?._id ? { userId: currentUser._id } : "skip",
  );

  const sendMessage = useMutation(api.message.createMessage);
  const setTyping = useMutation(api.typing.setTyping);
  const clearTyping = useMutation(api.typing.clearTyping);
  const markAsRead = useMutation(api.conversations.markAsRead);

  const typingUsers = useQuery(
    api.typing.getTyping,
    conversationId && currentUser
      ? { conversationId, userId: currentUser._id }
      : "skip",
  );

  useEffect(() => {
    if (conversationId && currentUser) {
      markAsRead({ userId: currentUser._id, conversationId });
    }
  }, [conversationId, currentUser, markAsRead, messages]);

  useEffect(() => {
    if (!messages) return;
    const count = messages.length;
    if (count > prevMessageCount.current) {
      if (prevMessageCount.current === 0 || isNearBottom) {
        bottomRef.current?.scrollIntoView();
      } else {
        setHasNewMessages(true);
      }
    }
    prevMessageCount.current = count;
  }, [messages, isNearBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
    setIsNearBottom(nearBottom);
    if (nearBottom) setHasNewMessages(false);
  }, []);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setHasNewMessages(false);
  }, []);

  const handleTyping = useCallback(() => {
    if (!conversationId || !currentUser) return;
    setTyping({ conversationId, userId: currentUser._id });

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      clearTyping({ conversationId, userId: currentUser._id });
    }, 2000);
  }, [conversationId, currentUser, setTyping, clearTyping]);

  useEffect(() => {
    return () => {
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim() || !conversationId || !currentUser) return;

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    clearTyping({ conversationId, userId: currentUser._id });

    await sendMessage({
      body: input.trim(),
      conversationId,
      senderId: currentUser._id,
      type: "text",
    });
    setInput("");
  };

  const activeConv = conversations?.find((c) => c._id === conversationId);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0c0b14] font-sans text-slate-900 dark:text-slate-100 overflow-hidden">
      <div
        className={`${
          showSidebar ? "flex" : "hidden"
        } md:flex w-full md:w-80 shrink-0 border-r border-slate-200 dark:border-slate-800 flex-col bg-slate-50 dark:bg-[#0c0b14] shadow-xl z-20`}
      >
        <Sidebar onSelectConversation={() => setShowSidebar(false)} />
      </div>

      <div
        className={`${
          !showSidebar ? "flex" : "hidden"
        } md:flex flex-1 flex-col h-screen min-w-0 relative bg-slate-50 dark:bg-[#0c0b14]`}
      >
        {!conversationId ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <button
              onClick={() => setShowSidebar(true)}
              className="md:hidden absolute top-6 left-6 flex h-10 w-10 items-center justify-center rounded-full bg-slate-200/50 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-500/10 mb-6 border border-indigo-500/20">
              <MessageSquarePlus size={40} className="text-indigo-500" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome to LiveChat
            </h2>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Select a conversation from the sidebar to start messaging, or
              browse users to begin a new chat.
            </p>
            <button
              onClick={() => router.push("/browse")}
              className="mt-8 flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 hover:shadow-indigo-500/40 cursor-pointer"
            >
              Start a Conversation
            </button>
          </div>
        ) : (
          <>
            <header className="h-16 md:h-20 shrink-0 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 bg-white/80 dark:bg-[#0c0b14]/80 backdrop-blur-md z-10 sticky top-0">
              <div className="flex items-center gap-3 md:gap-4 min-w-0">
                <button
                  onClick={() => setShowSidebar(true)}
                  className="md:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                >
                  <ArrowLeft size={20} />
                </button>

                <div className="relative shrink-0">
                  {activeConv?.otherUser?.image ? (
                    <Image
                      src={activeConv.otherUser.image}
                      alt={activeConv.otherUser.name}
                      width={44}
                      height={44}
                      className="h-10 w-10 md:h-11 md:w-11 rounded-full object-cover border-2 border-white dark:border-[#0c0b14] shadow-sm"
                    />
                  ) : (
                    <div className="flex h-10 w-10 md:h-11 md:w-11 items-center justify-center rounded-full bg-indigo-500/10 text-lg font-bold text-indigo-500 border-2 border-white dark:border-[#0c0b14] shadow-sm">
                      {activeConv?.otherUser?.name?.charAt(0)?.toUpperCase() ??
                        "?"}
                    </div>
                  )}
                  {activeConv?.otherUser?.isOnline && (
                    <span className="absolute bottom-0 right-0 block h-3 w-3 md:h-3.5 md:w-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0c0b14]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold md:text-lg leading-none text-slate-900 dark:text-white truncate">
                    {activeConv?.otherUser?.name ?? "Chat"}
                  </h2>
                  <p className="text-[11px] md:text-xs font-medium mt-1 md:mt-1.5 flex items-center gap-1.5 truncate">
                    {activeConv?.otherUser?.isOnline ? (
                      <>
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-emerald-500">Active Now</span>
                      </>
                    ) : (
                      <span className="text-slate-400">Offline</span>
                    )}
                  </p>
                </div>
              </div>
            </header>

            {/* ── Messages display ── */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="relative flex-1 overflow-y-auto p-4 md:p-8 space-y-6 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-indigo-500/20 hover:[&::-webkit-scrollbar-thumb]:bg-indigo-500/40 [&::-webkit-scrollbar-track]:bg-transparent"
            >
              {messages === undefined ? (
                <div className="flex items-center justify-center h-full">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-sm mb-6 shadow-xl">
                    <SmilePlus size={32} className="text-indigo-500" />
                  </div>
                  <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                    Say hello!
                  </p>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-[260px] leading-relaxed">
                    Send the first message to start the conversation with{" "}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {activeConv?.otherUser?.name ?? "this user"}
                    </span>
                    .
                  </p>
                </div>
              ) : (
                [...messages].reverse().map((message) => {
                  const isOwn = message.senderId === currentUser?._id;
                  return (
                    <div
                      key={message._id}
                      className={`flex gap-3 md:gap-4 max-w-[85%] md:max-w-[75%] ${
                        isOwn ? "flex-row-reverse ml-auto items-end" : ""
                      }`}
                    >
                      {!isOwn && (
                        <div className="shrink-0 mt-auto mb-5 hidden sm:block">
                          {activeConv?.otherUser?.image ? (
                            <Image
                              src={activeConv.otherUser.image}
                              alt=""
                              width={28}
                              height={28}
                              className="h-7 w-7 rounded-full object-cover"
                            />
                          ) : (
                            <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                              {activeConv?.otherUser?.name?.charAt(0) ?? "?"}
                            </div>
                          )}
                        </div>
                      )}

                      <div
                        className={`space-y-1 flex flex-col ${isOwn ? "items-end" : "items-start"} min-w-0 w-full`}
                      >
                        <div
                          className={`px-4 py-3 text-[14px] md:text-sm leading-relaxed shadow-sm break-words whitespace-pre-wrap ${
                            isOwn
                              ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl rounded-br-sm shadow-indigo-500/20"
                              : "bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 backdrop-blur-md text-slate-800 dark:text-slate-200 rounded-2xl rounded-bl-sm shadow-sm"
                          }`}
                        >
                          {message.body}
                        </div>
                        <div
                          className={`flex items-center gap-1.5 px-1 ${isOwn ? "flex-row-reverse" : ""}`}
                        >
                          <span className="text-[10px] text-slate-400 font-medium">
                            {formatMessageTime(message._creationTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {/* Typing indicator */}
              {typingUsers && typingUsers.length > 0 && (
                <div className="flex gap-4 items-center max-w-[75%]">
                  <div className="shrink-0 hidden sm:block">
                    {activeConv?.otherUser?.image ? (
                      <Image
                        src={activeConv.otherUser.image}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {activeConv?.otherUser?.name?.charAt(0) ?? "?"}
                      </div>
                    )}
                  </div>
                  <div className="bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 backdrop-blur-md px-4 py-3 rounded-2xl flex gap-1 items-center shadow-sm">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                  </div>
                  <span className="text-[10px] text-slate-400 ml-1">
                    {typingUsers.join(", ")}
                    {typingUsers.length === 1 ? " is" : " are"} typing
                  </span>
                </div>
              )}
              <div ref={bottomRef} className="h-4" />
            </div>

            {hasNewMessages && (
              <button
                onClick={scrollToBottom}
                className="absolute bottom-24 md:bottom-28 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-xl shadow-indigo-500/30 transition-all hover:scale-105 hover:bg-indigo-600 focus:outline-none"
              >
                <ChevronDown size={14} className="animate-bounce" />
                New messages
              </button>
            )}

            {/* ── Message input ── */}
            <footer className="h-[81px] p-4 bg-white/80 dark:bg-[#0c0b14]/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shrink-0 flex flex-col justify-center">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="mx-auto w-full flex items-center gap-2 md:gap-3 relative max-w-5xl"
              >
                <div className="flex-1 relative flex items-center">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (e.target.value.trim()) handleTyping();
                    }}
                    placeholder="Type your message here..."
                    className="w-full bg-slate-100 dark:bg-white/5 border border-transparent dark:border-white/10 rounded-full py-3 md:py-3.5 pl-5 md:pl-6 pr-10 md:pr-12 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent outline-none transition-all shadow-inner placeholder:text-slate-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="flex h-11 w-11 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 hover:shadow-indigo-500/40 disabled:opacity-50 disabled:hover:scale-100 disabled:shadow-none focus:outline-none"
                >
                  <Send size={18} className="ml-0.5" />
                </button>
              </form>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
