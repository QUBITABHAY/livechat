"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Send } from "lucide-react";
import Sidebar from "@/components/Sidebar";

export default function ChatPage() {
  const { user } = useUser();
  const searchParams = useSearchParams();
  const conversationId = searchParams.get("id") as Id<"conversations"> | null;
  const [input, setInput] = useState("");

  const messages = useQuery(
    api.message.getMessages,
    conversationId ? { conversationId } : "skip",
  );

  const currentUser = useQuery(
    api.users.getByClerkId,
    user?.id ? { clerkId: user.id } : "skip",
  );

  const sendMessage = useMutation(api.message.createMessage);

  const handleSend = async () => {
    if (!input.trim() || !conversationId || !currentUser) return;

    await sendMessage({
      body: input.trim(),
      conversationId,
      senderId: currentUser._id,
      type: "text",
    });
    setInput("");
  };

  if (!conversationId) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">
            Select a conversation to start chatting.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        {/* Messages display */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages === undefined ? (
            <div className="flex items-center justify-center h-full">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No messages yet. Say hello!
            </div>
          ) : (
            [...messages].reverse().map((message) => {
              const isOwn = message.senderId === currentUser?._id;
              return (
                <div
                  key={message._id}
                  className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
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
                </div>
              );
            })
          )}
        </div>

        {/* Message input */}
        <div className="border-t border-border p-4">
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
              onChange={(e) => setInput(e.target.value)}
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
      </div>
    </div>
  );
}
