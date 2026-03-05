import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/chat");
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <section className="relative flex flex-col items-center justify-center pt-32 pb-20 px-6 md:pt-48 md:pb-32 lg:px-12">
        <div className="container relative mx-auto max-w-5xl text-center">
          <h1 className="mt-8 text-5xl font-extrabold tracking-tight md:text-7xl lg:text-8xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Communicate <span className="text-blue-600">effortlessly</span> in
            real-time.
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg text-muted-foreground md:text-xl animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-100">
            LiveChat is a real-time messaging platform that allows users to
            communicate with each other in real-time.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
            <Link
              href="/sign-in"
              className="flex h-14 items-center gap-2 rounded-full bg-brand-primary px-8 text-lg font-semibold text-blue-600 shadow-xl shadow-brand-primary/20 transition-all hover:scale-105 hover:bg-brand-primary/90 active:scale-95"
            >
              Get Started for Free
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>

        <div className="text-center mt-16 mb-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
            Everything you need to{" "}
            <span className="text-brand-primary">grow.</span>
          </h2>
        </div>
      </section>
    </div>
  );
}
