import React, { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  CheckCircle2,
  ReceiptText,
} from "lucide-react";
import {
  getMemberBalance,
  getMemberLedger,
  exportLedgerCsv,
} from "../store/skillswapStore.js";
import { formatDateTime } from "../utils/formatters.js";

function AnimatedCounter({ value }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const start = displayValue;
    const end = value;
    if (start === end) return;

    const duration = 380;
    const startTime = performance.now();
    let frameId;

    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span>{displayValue}</span>;
}

const TYPE_STYLES = {
  "Starting credits":
    "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  Earning:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Refund:
    "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
  Booking:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

export function WalletView({ state, activeMember, onNotify }) {
  const balance = getMemberBalance(state, activeMember.id);
  const ledger = useMemo(
    () => getMemberLedger(state, activeMember.id),
    [state, activeMember.id]
  );

  const summary = useMemo(() => {
    let earned = 0;
    let spent = 0;
    let refunded = 0;
    let starting = 0;

    for (const entry of ledger) {
      if (entry.type === "Starting credits") starting += entry.amount;
      else if (entry.type === "Earning") earned += entry.amount;
      else if (entry.type === "Booking") spent += Math.abs(entry.amount);
      else if (entry.type === "Refund") refunded += entry.amount;
    }

    return { starting, earned, spent, refunded };
  }, [ledger]);

  function handleExportCsv() {
    const csv = exportLedgerCsv(state, activeMember.id);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `skillswap-ledger-${activeMember.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify("success", `Exported ${ledger.length} ledger rows as CSV.`);
  }

  return (
    <div className="space-y-6">
      {/* Header & Balance Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div
            className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-gradient-to-br from-indigo-500/25 to-teal-400/25 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Wallet className="w-4 h-4 text-teal-500" aria-hidden="true" />
                {activeMember.shortName}&apos;s Time-Credit Balance
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                Ledger Synced
              </span>
            </div>

            <div
              className="text-5xl sm:text-6xl font-extrabold gradient-text tracking-tight"
              data-testid="wallet-balance"
            >
              <AnimatedCounter value={balance} />{" "}
              <span className="text-2xl font-bold text-slate-500 dark:text-slate-400">
                credits
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Single source of truth: {summary.starting} starting +{" "}
              {summary.earned} earned + {summary.refunded} refunded −{" "}
              {summary.spent} booked = <strong>{balance} cr</strong>
            </p>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {ledger.length} ledger transaction{ledger.length === 1 ? "" : "s"}
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              className="gradient-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export ledger as CSV
            </button>
          </div>
        </div>

        {/* Summary Stat Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Starting Grant
              </span>
              <Sparkles className="w-4 h-4 text-indigo-500" aria-hidden="true" />
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                +{summary.starting}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Initial peer credit balance
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Earned &amp; Refunded
              </span>
              <ArrowDownLeft
                className="w-4 h-4 text-emerald-500"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                +{summary.earned + summary.refunded}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {summary.earned} earned • {summary.refunded} refunded
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Booked
              </span>
              <ArrowUpRight
                className="w-4 h-4 text-rose-500"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
                −{summary.spent}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Spent on learning sessions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full Ledger Table */}
      <section className="glass-panel rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-indigo-500" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Credit Ledger
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Newest entries first
          </span>
        </div>

        {ledger.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No ledger transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100/60 dark:bg-slate-900/40">
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Booking ID</th>
                  <th className="px-6 py-3.5">Details</th>
                  <th className="px-6 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/5 text-sm">
                {ledger.map((entry) => {
                  const isPositive = entry.amount > 0;
                  const isZero = entry.amount === 0;
                  const typeStyle =
                    TYPE_STYLES[entry.type] || TYPE_STYLES["Starting credits"];
                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-slate-100/50 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="px-6 py-3.5 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                        {formatDateTime(entry.dateISO)}
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${typeStyle}`}
                        >
                          {entry.type}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap font-mono text-xs text-slate-600 dark:text-slate-300">
                        {entry.bookingId || "—"}
                      </td>
                      <td className="px-6 py-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        {entry.note}
                      </td>
                      <td
                        className={`px-6 py-3.5 whitespace-nowrap text-right font-extrabold ${
                          isPositive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : isZero
                            ? "text-slate-500 dark:text-slate-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
