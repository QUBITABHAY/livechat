"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

export default function SyncUser() {
  const { user, isLoaded } = useUser();
  const upsert = useMutation(api.users.upsert);
  const setOnline = useMutation(api.users.setOnline);
  const setOffline = useMutation(api.users.setOffline);
  const synced = useRef(false);

  useEffect(() => {
    if (!isLoaded || !user || synced.current) return;

    synced.current = true;
    upsert({
      clerkId: user.id,
      name: user.fullName ?? user.username ?? "User",
      email: user.primaryEmailAddress?.emailAddress ?? "",
      image: user.imageUrl,
    });
  }, [isLoaded, user, upsert]);

  // Handle online/offline presence
  useEffect(() => {
    if (!isLoaded || !user) return;

    const clerkId = user.id;

    const goOnline = () => setOnline({ clerkId });
    const goOffline = () => setOffline({ clerkId });

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        goOnline();
      } else {
        goOffline();
      }
    };

    // Set online when component mounts
    goOnline();

    window.addEventListener("beforeunload", goOffline);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("beforeunload", goOffline);
      document.removeEventListener("visibilitychange", handleVisibility);
      goOffline();
    };
  }, [isLoaded, user, setOnline, setOffline]);

  return null;
}
