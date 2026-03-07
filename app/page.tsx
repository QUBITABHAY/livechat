import Link from "next/link";
import {
  ArrowRight,
  MessageSquare,
  Zap,
  ShieldCheck,
  Sparkles,
  Globe,
  AtSign,
  Share2,
} from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/chat");
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col font-sans text-slate-900 dark:text-slate-100 overflow-x-hidden bg-[#f6f6f8] dark:bg-[#0c0b14]">
      <header className="sticky top-0 z-50 w-full border-b border-black/5 dark:border-white/5 bg-[#f6f6f8]/80 dark:bg-[#0c0b14]/80 backdrop-blur-md px-6 md:px-20 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-[#2513ec] p-1.5 rounded-lg flex items-center justify-center">
            <MessageSquare size={20} className="text-white" />
          </div>
          <h2 className="text-slate-900 dark:text-slate-100 text-xl font-extrabold tracking-tight">
            LiveChat
          </h2>
        </div>
        <div className="flex items-center gap-8 border-l border-transparent md:border-black/10 md:dark:border-white/10 md:pl-8">
          <nav className="hidden md:flex items-center gap-10">
            <a
              className="text-slate-600 dark:text-slate-300 hover:text-[#2513ec] dark:hover:text-[#2513ec] transition-colors text-sm font-semibold"
              href="#features"
            >
              Features
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <Link
              className="hidden sm:block text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-sm font-semibold px-4 py-2 transition-colors"
              href="/sign-in"
            >
              Log In
            </Link>
            <Link
              href="/sign-in"
              className="flex items-center justify-center bg-[#2513ec] hover:bg-[#2513ec]/90 text-white text-sm font-bold h-10 px-6 rounded-full shadow-lg shadow-[#2513ec]/20 transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative px-6 py-20 md:py-32 flex flex-col items-center text-center max-w-5xl mx-auto">
          <h1 className="text-slate-900 dark:text-white text-5xl md:text-7xl font-extrabold leading-[1.1] tracking-tight mb-8 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
            Communicate{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              effortlessly
            </span>{" "}
            in real-time
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl font-normal leading-relaxed max-w-2xl mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            Experience the next generation of messaging with our premium
            real-time chat platform designed for seamless connection and
            enterprise-grade security.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
            <Link
              href="/sign-in"
              className="flex items-center justify-center gap-2 bg-[#2513ec] hover:bg-[#2513ec]/90 text-white text-lg font-bold h-14 px-10 rounded-full shadow-2xl shadow-[#2513ec]/40 transition-all group"
            >
              <span>Get Started for Free</span>
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>
        </section>

        <section
          className="px-6 py-24 md:px-20 bg-slate-100 dark:bg-slate-900/20"
          id="features"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col gap-4 mb-16 items-center text-center">
              <h2 className="text-[#2513ec] font-bold text-sm tracking-widest uppercase">
                Features
              </h2>
              <h3 className="text-slate-900 dark:text-white text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
                Everything you need to connect
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-lg font-normal leading-normal max-w-2xl">
                Our platform provides the industrial-strength tools you need to
                communicate faster, smarter and more securely than ever before.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white/50 dark:bg-white/5 backdrop-blur-md border border-black/5 dark:border-white/10 shadow-sm flex flex-col gap-6 p-8 rounded-2xl hover:bg-white dark:hover:bg-white/10 transition-colors group">
                <div className="bg-[#2513ec]/10 dark:bg-[#2513ec]/20 w-12 h-12 rounded-xl flex items-center justify-center text-[#2513ec] group-hover:scale-110 transition-transform">
                  <Zap size={28} />
                </div>
                <div className="flex flex-col gap-3">
                  <h4 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                    Lightning Fast
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 text-base font-normal leading-relaxed">
                    Instant message delivery with zero latency across all your
                    devices using our global edge network.
                  </p>
                </div>
              </div>
              <div className="bg-white/50 dark:bg-white/5 backdrop-blur-md border border-black/5 dark:border-white/10 shadow-sm flex flex-col gap-6 p-8 rounded-2xl hover:bg-white dark:hover:bg-white/10 transition-colors group">
                <div className="bg-[#2513ec]/10 dark:bg-[#2513ec]/20 w-12 h-12 rounded-xl flex items-center justify-center text-[#2513ec] group-hover:scale-110 transition-transform">
                  <ShieldCheck size={28} />
                </div>
                <div className="flex flex-col gap-3">
                  <h4 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                    Secure
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 text-base font-normal leading-relaxed">
                    Military-grade end-to-end encryption ensuring your private
                    conversations stay truly private.
                  </p>
                </div>
              </div>
              <div className="bg-white/50 dark:bg-white/5 backdrop-blur-md border border-black/5 dark:border-white/10 shadow-sm flex flex-col gap-6 p-8 rounded-2xl hover:bg-white dark:hover:bg-white/10 transition-colors group">
                <div className="bg-[#2513ec]/10 dark:bg-[#2513ec]/20 w-12 h-12 rounded-xl flex items-center justify-center text-[#2513ec] group-hover:scale-110 transition-transform">
                  <Sparkles size={28} />
                </div>
                <div className="flex flex-col gap-3">
                  <h4 className="text-slate-900 dark:text-white text-xl font-bold leading-tight">
                    Beautiful UI
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 text-base font-normal leading-relaxed">
                    A stunning glassmorphism interface meticulously designed for
                    clarity and aesthetic pleasure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-24 md:py-32">
          <div className="max-w-4xl mx-auto rounded-3xl bg-[#2513ec] relative overflow-hidden p-10 md:p-20 text-center shadow-2xl shadow-indigo-500/20">
            <div className="relative z-10">
              <h2 className="text-white text-3xl md:text-5xl font-extrabold leading-tight tracking-tight mb-6">
                Ready to transform your communication?
              </h2>
              <p className="text-indigo-100 text-lg md:text-xl font-normal leading-relaxed mb-10 max-w-2xl mx-auto">
                Join over 2 million teams and individuals using LiveChat to keep
                their conversations organized and accessible.
              </p>
              <div className="flex justify-center">
                <Link
                  href="/sign-in"
                  className="flex items-center justify-center bg-white text-[#2513ec] hover:bg-slate-100 text-lg font-bold h-14 px-12 rounded-full transition-all transform hover:scale-105 shadow-xl"
                >
                  Get Started for Free
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5 dark:border-white/5 bg-white dark:bg-[#0c0b14] px-6 py-12 md:px-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex flex-col gap-4 items-center md:items-start">
            <div className="flex items-center gap-2">
              <div className="bg-[#2513ec]/10 dark:bg-[#2513ec]/20 p-1.5 rounded-lg flex items-center justify-center">
                <MessageSquare size={20} className="text-[#2513ec]" />
              </div>
              <h2 className="text-slate-900 dark:text-white text-lg font-bold">
                LiveChat
              </h2>
            </div>
            <p className="text-slate-500 text-sm max-w-xs text-center md:text-left">
              The world's most advanced real-time communication platform for
              modern teams.
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-xs">
            © 2026 LiveChat. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              href="#"
            >
              <Globe size={20} />
            </a>
            <a
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              href="#"
            >
              <AtSign size={20} />
            </a>
            <a
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              href="#"
            >
              <Share2 size={20} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
