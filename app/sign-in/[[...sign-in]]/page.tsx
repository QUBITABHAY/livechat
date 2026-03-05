"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { useState } from "react";

export default function AuthPage() {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background">
      <div className="flex gap-1 rounded-full bg-muted p-1">
        <button
          onClick={() => setMode("sign-in")}
          className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
            mode === "sign-in"
              ? "bg-foreground text-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setMode("sign-up")}
          className={`rounded-full px-6 py-2 text-sm font-medium transition-all ${
            mode === "sign-up"
              ? "bg-foreground text-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sign Up
        </button>
      </div>

      {mode === "sign-in" ? <SignIn /> : <SignUp />}
    </div>
  );
}
