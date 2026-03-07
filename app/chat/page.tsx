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
        <div className="flex h-screen items-center justify-center bg-background">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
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
    <div className="flex h-screen bg-background">
      <div
        className={`${
          showSidebar ? "flex" : "hidden"
        } md:flex w-full md:w-80 shrink-0 border-r border-border h-screen flex-col`}
      >
        <Sidebar onSelectConversation={() => setShowSidebar(false)} />
      </div>

      <div
        className={`${
          !showSidebar ? "flex" : "hidden"
        } md:flex flex-1 flex-col h-screen min-w-0 relative`}
      >
        {!conversationId ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <button
              onClick={() => setShowSidebar(true)}
              className="md:hidden absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted transition-colors"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-5">
              <MessageSquarePlus size={36} className="text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              Welcome to LiveChat
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-xs leading-relaxed">
              Select a conversation from the sidebar to start messaging, or
              browse users to begin a new chat.
            </p>
            <button
              onClick={() => router.push("/browse")}
              className="mt-6 flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80 cursor-pointer"
            >
              Start a Conversation
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <button
                onClick={() => {
                  setShowSidebar(true);
                }}
                className="md:hidden flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-colors shrink-0"
              >
                <ArrowLeft size={20} />
              </button>

              <div className="relative">
                {activeConv?.otherUser?.image ? (
                  <Image
                    src={activeConv.otherUser.image}
                    alt={activeConv.otherUser.name}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                    {activeConv?.otherUser?.name?.charAt(0)?.toUpperCase() ??
                      "?"}
                  </div>
                )}
                {activeConv?.otherUser?.isOnline && (
                  <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">
                  {activeConv?.otherUser?.name ?? "Chat"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {activeConv?.otherUser?.isOnline ? "Online" : "Offline"}
                </p>
              </div>
            </div>

            {/* ── Messages display ── */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="relative flex-1 overflow-y-auto p-4 md:p-6 space-y-4"
            >
              {messages === undefined ? (
                <div className="flex items-center justify-center h-full">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                    <SmilePlus size={28} className="text-muted-foreground" />
                  </div>
                  <p className="text-sm font-semibold">No messages yet</p>
                  <p className="mt-1.5 text-xs text-muted-foreground max-w-[220px] leading-relaxed">
                    Send the first message to start the conversation with{" "}
                    <span className="font-medium text-foreground">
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
                      className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${
                          isOwn
                            ? "bg-foreground text-background rounded-br-sm"
                            : "bg-muted rounded-bl-sm"
                        }`}
                      >
                        {message.body}
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 px-1">
                        {formatMessageTime(message._creationTime)}
                      </span>
                    </div>
                  );
                })
              )}
              {/* Typing indicator */}
              {typingUsers && typingUsers.length > 0 && (
                <div className="flex items-center gap-2 px-2 pt-1">
                  <div className="flex items-center gap-1 rounded-2xl bg-muted px-4 py-2.5">
                    <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground animate-[typing-dot_1.4s_ease-in-out_infinite]" />
                    <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground animate-[typing-dot_1.4s_ease-in-out_0.2s_infinite]" />
                    <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground animate-[typing-dot_1.4s_ease-in-out_0.4s_infinite]" />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {typingUsers.join(", ")}
                    {typingUsers.length === 1 ? " is" : " are"} typing
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {hasNewMessages && (
              <button
                onClick={scrollToBottom}
                className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background shadow-lg transition-opacity hover:opacity-90 cursor-pointer"
              >
                <ChevronDown size={14} />
                New messages
              </button>
            )}

            {/* ── Message input ── */}
            <div className="border-t border-border p-3 md:p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (e.target.value.trim()) handleTyping();
                  }}
                  placeholder="Type a message..."
                  className="flex-1 h-12 rounded-full border border-border bg-muted/50 px-5 text-sm outline-none focus:border-foreground transition-colors"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-80 disabled:opacity-30 cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
