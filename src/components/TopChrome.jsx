import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Store,
  Wallet,
  CalendarCheck,
  GraduationCap,
  Sun,
  Moon,
  ChevronDown,
  RotateCcw,
  Clock,
  Sparkles,
  Check,
  Coins,
  Wrench,
} from "lucide-react";
import { ROLL_NUMBER, APP_NAME } from "../config.js";
import { MemberAvatar } from "./MemberAvatar.jsx";
import { getMemberBalance } from "../store/skillswapStore.js";

export const NAV_ITEMS = [
  { id: "marketplace", label: "Marketplace", icon: Store },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "sessions", label: "My Sessions", icon: CalendarCheck },
  { id: "mentor", label: "Mentor Desk", icon: GraduationCap },
];

export function TopChrome({
  activeTab,
  onTabChange,
  state,
  activeMember,
  activeBalance,
  onSelectMember,
  onToggleTheme,
  onResetDemo,
  onShiftTime,
  onCreateDevSession,
  effectiveNowMs,
}) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const switcherRef = useRef(null);
  const devRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setSwitcherOpen(false);
      }
      if (devRef.current && !devRef.current.contains(e.target)) {
        setDevOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const isTimeShifted = (state.timeOffsetMs || 0) !== 0;
  const shiftedHours = Math.round((state.timeOffsetMs || 0) / 3600000);

  return (
    <>
      <div className="sticky top-0 z-50 w-full">
        {/* MANDATORY Slim always-visible top enrollment/roll number strip above navbar */}
        <div className="w-full bg-slate-100/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 px-3 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="inline-flex items-center gap-1.5 px-3.5 py-0.5 rounded-full font-bold tracking-wide text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-500 shadow-md shadow-indigo-500/30 ring-1 ring-white/25 whitespace-nowrap"
                data-testid="top-roll-badge"
              >
                <Sparkles className="w-3 h-3 shrink-0 animate-pulse" aria-hidden="true" />
                Roll No: {ROLL_NUMBER}
              </motion.span>
              <span className="hidden sm:inline text-slate-600 dark:text-slate-400 truncate">
                {APP_NAME} — Peer Time-Credit Exchange
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isTimeShifted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-medium">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  Sim: {shiftedHours >= 0 ? `+${shiftedHours}h` : `${shiftedHours}h`}
                </span>
              )}
              <div className="relative" ref={devRef}>
                <button
                  type="button"
                  onClick={() => setDevOpen((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  aria-expanded={devOpen}
                  aria-label="Developer time and demo helper"
                >
                  <Wrench className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden xs:inline">Dev Tools</span>
                </button>
                {devOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl glass-panel p-3.5 shadow-2xl z-50 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Dev Time &amp; Session Helper
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(effectiveNowMs).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-slate-500 dark:text-slate-400">
                        Simulate clock shift (tests 2h cancel &amp; completion rules):
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 4].map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() => onShiftTime(hrs * 3600000)}
                            className="px-2 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 font-semibold transition-colors"
                          >
                            +{hrs}h
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => onShiftTime(0, true)}
                          className="px-2 py-1.5 rounded-lg bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                        >
                          Real
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-slate-200 dark:border-white/10 pt-2.5">
                      <p className="text-slate-500 dark:text-slate-400">
                        Quick test bookings for {activeMember?.shortName}:
                      </p>
                      <div className="flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onCreateDevSession("soon_1h");
                            setDevOpen(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 font-medium transition-colors"
                        >
                          + Create session starting in ~55 min
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onCreateDevSession("past_due");
                            setDevOpen(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-700 dark:text-violet-300 font-medium transition-colors"
                        >
                          + Create session started 15 min ago
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                title="Restore seed demo data"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset Demo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Main Navbar */}
        <header className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            {/* Brand */}
            <button
              type="button"
              onClick={() => onTabChange("marketplace")}
              className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl p-1 -ml-1"
            >
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/30">
                <Coins className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight gradient-text block leading-none">
                  {APP_NAME}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                  Time-Credit Exchange
                </span>
              </div>
            </button>

            {/* Desktop Nav Tabs */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/70 p-1 rounded-2xl border border-slate-200/70 dark:border-white/10"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-500 shadow-md shadow-indigo-500/25"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="w-4 h-4 relative z-10" aria-hidden="true" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Theme Toggle + Member Switcher */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  state.theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {state.theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                )}
              </button>

              {/* Member Switcher Dropdown */}
              <div className="relative" ref={switcherRef}>
                <button
                  type="button"
                  onClick={() => setSwitcherOpen((o) => !o)}
                  aria-haspopup="listbox"
                  aria-expanded={switcherOpen}
                  aria-label="Switch active demo member"
                  data-testid="member-switcher-btn"
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-white/10 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <MemberAvatar member={activeMember} size="sm" />
                  <div className="text-left leading-tight">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {activeMember?.shortName}
                    </div>
                    <div
                      className="text-[11px] font-semibold text-teal-600 dark:text-teal-300 flex items-center gap-1"
                      data-testid="navbar-balance"
                    >
                      <Coins className="w-3 h-3" aria-hidden="true" />
                      {activeBalance} cr
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      switcherOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {switcherOpen && (
                  <div
                    role="listbox"
                    aria-label="Demo Members"
                    className="absolute right-0 mt-2 w-72 rounded-2xl glass-panel p-2 shadow-2xl z-50"
                  >
                    <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Switch Demo Member
                    </div>
                    <div className="space-y-1 mt-1">
                      {state.members.map((member) => {
                        const bal = getMemberBalance(state, member.id);
                        const isSelected = member.id === activeMember?.id;
                        return (
                          <button
                            key={member.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onSelectMember(member.id);
                              setSwitcherOpen(false);
                            }}
                            className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors ${
                              isSelected
                                ? "bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border border-indigo-500/30"
                                : "hover:bg-slate-200/60 dark:hover:bg-white/5 text-slate-800 dark:text-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <MemberAvatar member={member} size="sm" />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold truncate">
                                  {member.name}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {member.role}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-teal-500/15 text-teal-700 dark:text-teal-300">
                                {bal} cr
                              </span>
                              {isSelected && (
                                <Check
                                  className="w-4 h-4 text-indigo-500"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 px-2 py-1.5 shadow-2xl"
      >
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-semibold transition-all ${
                  active
                    ? "text-white bg-gradient-to-r from-indigo-600 to-teal-500 shadow-sm"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
