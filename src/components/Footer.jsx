import React from "react";
import { Coins, ShieldCheck } from "lucide-react";
import { ROLL_NUMBER, APP_NAME, APP_TAGLINE } from "../config.js";

export function Footer({ onTabChange }) {
  return (
    <footer className="mt-16 pb-24 md:pb-8 border-t border-slate-200/80 dark:border-white/10 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center">
            <Coins className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <span className="font-bold text-slate-900 dark:text-white">
              {APP_NAME}
            </span>{" "}
            — {APP_TAGLINE}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onTabChange("marketplace")}
            className="hover:text-indigo-600 dark:hover:text-teal-300 transition-colors"
          >
            Marketplace
          </button>
          <button
            type="button"
            onClick={() => onTabChange("wallet")}
            className="hover:text-indigo-600 dark:hover:text-teal-300 transition-colors"
          >
            Wallet
          </button>
          <button
            type="button"
            onClick={() => onTabChange("sessions")}
            className="hover:text-indigo-600 dark:hover:text-teal-300 transition-colors"
          >
            My Sessions
          </button>
          <button
            type="button"
            onClick={() => onTabChange("mentor")}
            className="hover:text-indigo-600 dark:hover:text-teal-300 transition-colors"
          >
            Mentor Desk
          </button>
        </div>

        <div
          data-testid="footer-roll-badge"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-gradient-to-r from-indigo-600/15 via-violet-600/15 to-teal-500/15 text-indigo-700 dark:text-teal-300 border border-indigo-500/25"
        >
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          Roll No: {ROLL_NUMBER}
        </div>
      </div>
    </footer>
  );
}
