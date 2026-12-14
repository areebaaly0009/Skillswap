import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Clock,
  Coins,
  Star,
  Calendar,
  AlertCircle,
  Lock,
  CheckCircle2,
  UserCheck,
} from "lucide-react";
import {
  CATEGORY_STYLES,
  getMemberById,
  getOfferAverageRating,
} from "../store/skillswapStore.js";
import { MemberAvatar } from "./MemberAvatar.jsx";
import { formatDateTime, formatRelativeWindow } from "../utils/formatters.js";

export function OfferDetailModal({
  offer,
  state,
  activeMemberId,
  activeBalance,
  effectiveNowMs,
  onClose,
  onBookSlot,
}) {
  useEffect(() => {
    if (!offer) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [offer, onClose]);

  if (!offer) return null;

  const mentor = getMemberById(state, offer.mentorId);
  const avgRating = getOfferAverageRating(offer);
  const isOwnOffer = offer.mentorId === activeMemberId;
  const catStyle = CATEGORY_STYLES[offer.category] || CATEGORY_STYLES.Programming;
  const sevenDaysMs = effectiveNowMs + 7 * 24 * 60 * 60 * 1000;

  // Show slots within next 7 days (plus recent past slots on this offer so disabled past slots are visible)
  const sortedSlots = [...offer.slots]
    .filter((s) => new Date(s.startTimeISO).getTime() <= sevenDaysMs)
    .sort(
      (a, b) =>
        new Date(a.startTimeISO).getTime() - new Date(b.startTimeISO).getTime()
    );

  const openSlotsCount = sortedSlots.filter(
    (s) =>
      !s.bookedByBookingId && new Date(s.startTimeISO).getTime() > effectiveNowMs
  ).length;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-modal-title"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel p-6 sm:p-7 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${catStyle.badge}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`} />
                  {offer.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                  {offer.level}
                </span>
                {openSlotsCount === 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30">
                    Fully Booked
                  </span>
                )}
              </div>
              <h2
                id="offer-modal-title"
                className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white"
              >
                {offer.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close offer details"
              className="p-2 rounded-xl bg-slate-200/70 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {offer.description}
          </p>

          {/* Mentor & Metrics */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-white/10">
              <MemberAvatar member={mentor} size="md" />
              <div className="min-w-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Mentor
                </div>
                <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                  {mentor?.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {mentor?.role}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-white/10 text-center">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-teal-500" /> Cost
                </div>
                <div className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5">
                  {offer.creditCost} cr
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" /> Length
                </div>
                <div className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5">
                  {offer.duration}m
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400" /> Rating
                </div>
                <div className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5">
                  {avgRating > 0 ? avgRating : "New"}
                </div>
              </div>
            </div>
          </div>

          {/* Own Offer or Balance Warning */}
          {isOwnOffer && (
            <div className="mt-4 flex items-center gap-2.5 p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-700 dark:text-indigo-200 text-sm font-medium">
              <UserCheck className="w-4 h-4 shrink-0" />
              This is your own offer. You cannot book your own session — manage bookings in Mentor Desk.
            </div>
          )}

          {!isOwnOffer && activeBalance < offer.creditCost && (
            <div className="mt-4 flex items-center gap-2.5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-200 text-sm font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Your current balance is {activeBalance} credits (this session requires {offer.creditCost} credits).
            </div>
          )}

          {/* Slots List (Next 7 Days) */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-500" />
                Time Slots (Next 7 Days)
              </h3>
              <span className="text-xs font-semibold text-teal-600 dark:text-teal-300">
                {openSlotsCount} open slot{openSlotsCount === 1 ? "" : "s"}
              </span>
            </div>

            {sortedSlots.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 text-center text-sm text-slate-500 dark:text-slate-400">
                No time slots scheduled within the next 7 days.
              </div>
            ) : (
              <div className="space-y-2.5">
                {sortedSlots.map((slot) => {
                  const slotMs = new Date(slot.startTimeISO).getTime();
                  const isPast = slotMs <= effectiveNowMs;
                  const isTaken = Boolean(slot.bookedByBookingId);
                  const disabled = isOwnOffer || isPast || isTaken;

                  let statusText = "Available";
                  let statusBadge =
                    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                  if (isTaken) {
                    statusText = "Taken";
                    statusBadge =
                      "bg-rose-500/15 text-rose-700 dark:text-rose-300";
                  } else if (isPast) {
                    statusText = "Past";
                    statusBadge =
                      "bg-slate-500/15 text-slate-600 dark:text-slate-400";
                  }

                  return (
                    <div
                      key={slot.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-colors ${
                        disabled
                          ? "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200/70 dark:border-white/5 opacity-75"
                          : "bg-white/90 dark:bg-slate-800/70 border-slate-200 dark:border-white/15 hover:border-indigo-400/50"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{formatDateTime(slot.startTimeISO)}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${statusBadge}`}
                          >
                            {statusText}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {formatRelativeWindow(slot.startTimeISO, effectiveNowMs)} •{" "}
                          {offer.duration} min session
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onBookSlot(offer.id, slot.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          disabled
                            ? "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed"
                            : "gradient-btn"
                        }`}
                      >
                        {disabled ? (
                          <>
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            {isOwnOffer
                              ? "Own Offer"
                              : isTaken
                              ? "Slot Taken"
                              : "Slot Passed"}
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Book ({offer.creditCost} cr)
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
