import React from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Coins,
  ArrowRight,
  GraduationCap,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import {
  ROLL_NUMBER,
  APP_NAME,
  APP_SUBTITLE,
  APP_TAGLINE,
} from "../config.js";

export function HeroSection({
  activeMember,
  activeBalance,
  openOffersCount,
  onExploreClick,
  onMentorClick,
}) {
  return (
    <section className="relative overflow-hidden rounded-3xl glass-panel p-6 sm:p-10 mb-8">
      {/* Decorative gradient orbs */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-500/25 via-violet-500/20 to-teal-400/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-gradient-to-tr from-teal-500/20 to-indigo-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-5">
          {/* Prominent Enrollment / Roll Number Badge + Tagline Chip */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              data-testid="hero-roll-badge"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold tracking-wide text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 shadow-lg shadow-indigo-500/30 ring-1 ring-white/25"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Roll No: {ROLL_NUMBER}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 dark:bg-white/10 text-indigo-700 dark:text-teal-300 border border-indigo-500/20 dark:border-white/10">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {APP_SUBTITLE}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              <span className="gradient-text">{APP_NAME}</span> —{" "}
              <span className="block sm:inline">{APP_TAGLINE}</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Exchange 30- or 60-minute peer mentoring sessions using time credits.
              Teach what you love, earn credits on completion, and book sessions
              across programming, design, music, languages, and academics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onExploreClick}
              className="gradient-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Browse {openOffersCount} Open Offers
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onMentorClick}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 text-slate-800 dark:text-white border border-slate-200 dark:border-white/15 shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <GraduationCap className="w-4 h-4 text-teal-500" aria-hidden="true" />
              Share a Skill
            </button>

            <div className="ml-auto sm:ml-2 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm">
              <span className="text-slate-500 dark:text-slate-400">
                Signed in as{" "}
                <strong className="text-slate-900 dark:text-white">
                  {activeMember?.shortName}
                </strong>
              </span>
              <span className="text-slate-400">•</span>
              <span className="font-bold text-teal-600 dark:text-teal-300">
                {activeBalance} credits
              </span>
            </div>
          </div>
        </div>

        {/* Animated Coin / Clock Graphic */}
        <div className="lg:col-span-4 flex justify-center">
          <div className="relative h-52 w-52 sm:h-60 sm:w-60 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-dashed border-indigo-400/40 dark:border-teal-400/35"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              className="absolute inset-4 rounded-full border border-indigo-500/25 dark:border-indigo-400/25"
            />
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative h-36 w-36 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 p-[2px] shadow-2xl shadow-indigo-500/35"
            >
              <div className="h-full w-full rounded-[22px] bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center text-white p-4 text-center">
                <div className="relative mb-2">
                  <Clock className="w-10 h-10 text-teal-300" aria-hidden="true" />
                  <motion.div
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity }}
                    className="absolute -bottom-1.5 -right-2.5 h-6 w-6 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center shadow-md"
                  >
                    <Coins className="w-3.5 h-3.5 text-slate-950" aria-hidden="true" />
                  </motion.div>
                </div>
                <span className="text-xs uppercase tracking-widest text-teal-300 font-bold">
                  1 Hr = 1–5 Cr
                </span>
                <span className="text-[11px] text-slate-300 mt-0.5">
                  Time-Banked Peers
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
