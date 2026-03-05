"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

export default function SyncUser() {
  const { user, isLoaded } = useUser();
  const upsert = useMutation(api.users.upsert);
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

  return null;
}
