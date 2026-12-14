import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  X,
  Sparkles,
  CalendarCheck,
  RotateCcw,
} from "lucide-react";
import { previewCancelRefund, getMemberById } from "../store/skillswapStore.js";
import { formatDateTime } from "../utils/formatters.js";

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const isSuccess = toast.type === "success";
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl shadow-2xl border backdrop-blur-xl ${
                isSuccess
                  ? "bg-emerald-950/90 text-emerald-50 border-emerald-500/40"
                  : "bg-rose-950/90 text-rose-50 border-rose-500/40"
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <p className="text-xs sm:text-sm font-medium flex-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function BookingConfirmModal({ booking, state, onClose, onGoToSessions }) {
  if (!booking) return null;
  const mentor = getMemberById(state, booking.mentorId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-confirmed-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl glass-panel p-6 sm:p-7 text-center space-y-5 shadow-2xl"
      >
        <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-xl shadow-emerald-500/30">
          <Sparkles className="w-8 h-8" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block font-mono text-xs font-extrabold px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-teal-300 border border-indigo-500/30">
            Booking ID: {booking.id}
          </span>
          <h2
            id="booking-confirmed-title"
            className="text-2xl font-extrabold text-slate-900 dark:text-white pt-1"
          >
            Session Booked!
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {booking.creditCost} credits deducted from your wallet.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-white/10 p-4 text-left space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Skill</span>
            <span className="font-bold text-slate-900 dark:text-white text-right">
              {booking.skillTitle}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Mentor</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {mentor?.name}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Time</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {formatDateTime(booking.startTimeISO)}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white transition-colors"
          >
            Keep Browsing
          </button>
          <button
            type="button"
            onClick={onGoToSessions}
            className="flex-1 gradient-btn inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold"
          >
            <CalendarCheck className="w-4 h-4" />
            My Sessions
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function CancelConfirmModal({
  booking,
  effectiveNowMs,
  onClose,
  onConfirmCancel,
}) {
  if (!booking) return null;
  const preview = previewCancelRefund(booking, effectiveNowMs);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-dialog-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl glass-panel p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2
              id="cancel-dialog-title"
              className="text-lg font-extrabold text-slate-900 dark:text-white"
            >
              Cancel Session {booking.id}?
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {booking.skillTitle} • {formatDateTime(booking.startTimeISO)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200 dark:border-white/10 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              Original Cost
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {booking.creditCost} credits
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              Refund Policy
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-300 text-right">
              {preview.policyLabel}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-white/10">
            <span className="font-bold text-slate-700 dark:text-slate-200">
              Exact Refund Amount
            </span>
            <span
              data-testid="cancel-refund-amount"
              className="font-extrabold text-base text-emerald-600 dark:text-emerald-400"
            >
              +{preview.refundAmount} credit
              {preview.refundAmount === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white transition-colors"
          >
            Keep Session
          </button>
          <button
            type="button"
            onClick={() => onConfirmCancel(booking.id)}
            className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/25 transition-colors"
          >
            Confirm Cancel (+{preview.refundAmount} cr)
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export function ResetDemoModal({ open, onClose, onConfirmReset }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-demo-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl glass-panel p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <h2
              id="reset-demo-title"
              className="text-lg font-extrabold text-slate-900 dark:text-white"
            >
              Reset Demo Data?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              This clears your local changes in browser storage and restores the
              initial 5 demo members, 14 skill offers, and sample bookings.
            </p>
          </div>
        </div>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmReset}
            className="flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-500/25 transition-colors"
          >
            Restore Seed Data
          </button>
        </div>
      </motion.div>
    </div>
  );
}
