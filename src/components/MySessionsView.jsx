import React, { useMemo, useState } from "react";
import {
  CalendarCheck,
  Clock,
  Coins,
  Star,
  XCircle,
  LayoutList,
  CalendarDays,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  getMemberById,
  previewCancelRefund,
} from "../store/skillswapStore.js";
import { MemberAvatar } from "./MemberAvatar.jsx";
import { formatDateTime, formatRelativeWindow } from "../utils/formatters.js";

const STATUS_STYLES = {
  Booked:
    "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  Completed:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Cancelled:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

function InteractiveStarRater({ bookingId, onRate }) {
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
        Rate this session:
      </span>
      <div
        className="flex items-center gap-1"
        role="radiogroup"
        aria-label={`Rate booking ${bookingId}`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= (hovered || selected);
          return (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setSelected(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              className="p-1 rounded-lg hover:scale-110 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Star
                className={`w-4 h-4 ${
                  filled
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-400 dark:text-slate-600"
                }`}
              />
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={selected === 0}
        onClick={() => onRate(bookingId, selected)}
        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
          selected === 0
            ? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            : "gradient-btn"
        }`}
      >
        Submit Rating
      </button>
    </div>
  );
}

export function MySessionsView({
  state,
  activeMember,
  effectiveNowMs,
  onRequestCancel,
  onRateBooking,
  onExploreMarket,
}) {
  const [viewMode, setViewMode] = useState("list"); // "list" | "timeline"
  const [statusFilter, setStatusFilter] = useState("All");

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .slice()
      .sort(
        (a, b) =>
          new Date(b.startTimeISO).getTime() -
          new Date(a.startTimeISO).getTime()
      );
  }, [state.bookings, activeMember.id]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "All") return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  const upcomingTimeline = useMemo(() => {
    return myBookings
      .filter((b) => b.status === "Booked")
      .slice()
      .sort(
        (a, b) =>
          new Date(a.startTimeISO).getTime() -
          new Date(b.startTimeISO).getTime()
      );
  }, [myBookings]);

  const activeCount = myBookings.filter((b) => b.status === "Booked").length;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <CalendarCheck
              className="w-6 h-6 text-teal-500"
              aria-hidden="true"
            />
            {activeMember.shortName}&apos;s Learning Sessions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Active bookings: <strong>{activeCount}/3</strong> • Cancel ≥2h prior
            for 100% refund, or &lt;2h for 50% (floored).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status filter chips */}
          <div className="flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/70 p-1 rounded-xl border border-slate-200 dark:border-white/10 text-xs">
            {["All", "Booked", "Completed", "Cancelled"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  statusFilter === st
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/5"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* List vs Timeline view toggle */}
          <div className="flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/70 p-1 rounded-xl border border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "list"
                  ? "bg-teal-500 text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              aria-label="Upcoming timeline view"
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "timeline"
                  ? "bg-teal-500 text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {myBookings.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-teal-500/15 flex items-center justify-center text-teal-500">
            <Sparkles className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            No learning sessions yet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Browse the Skill Marketplace to book your first 30- or 60-minute
            session with a peer mentor.
          </p>
          <button
            type="button"
            onClick={onExploreMarket}
            className="mt-2 px-5 py-2.5 rounded-xl text-xs font-bold gradient-btn"
          >
            Explore Marketplace
          </button>
        </div>
      ) : viewMode === "timeline" ? (
        /* Upcoming Timeline View */
        <section className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-500" />
              Upcoming Sessions Timeline
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {upcomingTimeline.length} scheduled
            </span>
          </div>

          {upcomingTimeline.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              No upcoming Booked sessions on your timeline.
            </p>
          ) : (
            <div className="relative pl-6 border-l-2 border-indigo-500/30 space-y-5">
              {upcomingTimeline.map((booking) => {
                const mentor = getMemberById(state, booking.mentorId);
                const preview = previewCancelRefund(booking, effectiveNowMs);
                return (
                  <div key={booking.id} className="relative">
                    <span className="absolute -left-[31px] top-4 h-3.5 w-3.5 rounded-full bg-gradient-to-r from-indigo-500 to-teal-400 ring-4 ring-slate-100 dark:ring-slate-950" />
                    <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-indigo-600 dark:text-teal-300">
                            {booking.id}
                          </span>
                          <span className="text-slate-400">•</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {formatDateTime(booking.startTimeISO)}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold">
                            {formatRelativeWindow(
                              booking.startTimeISO,
                              effectiveNowMs
                            )}
                          </span>
                        </div>
                        <div className="font-extrabold text-base text-slate-900 dark:text-white">
                          {booking.skillTitle}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Mentor: {mentor?.name} • {booking.duration} min •{" "}
                          {booking.creditCost} credits
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRequestCancel(booking)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/30 transition-colors shrink-0"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel (Refund {preview.refundAmount} cr)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : filteredBookings.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No sessions with status &ldquo;{statusFilter}&rdquo;.
        </div>
      ) : (
        /* List Cards View */
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const mentor = getMemberById(state, booking.mentorId);
            const offer = state.offers.find((o) => o.id === booking.offerId);
            const submittedRating = offer?.ratings?.find(
              (r) => r.bookingId === booking.id
            );
            const isBooked = booking.status === "Booked";
            const isCompleted = booking.status === "Completed";
            const refundPreview = isBooked
              ? previewCancelRefund(booking, effectiveNowMs)
              : null;

            return (
              <article
                key={booking.id}
                className="glass-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <MemberAvatar member={mentor} size="md" />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                          {booking.id}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            STATUS_STYLES[booking.status]
                          }`}
                        >
                          {booking.status}
                        </span>
                        {isBooked && (
                          <span className="text-xs font-semibold text-teal-600 dark:text-teal-300">
                            {formatRelativeWindow(
                              booking.startTimeISO,
                              effectiveNowMs
                            )}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                        {booking.skillTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                        <span>Mentor: {mentor?.name}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {formatDateTime(booking.startTimeISO)} (
                          {booking.duration}m)
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-300">
                          <Coins className="w-3.5 h-3.5" />
                          {booking.creditCost} credits
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isBooked ? (
                      <button
                        type="button"
                        onClick={() => onRequestCancel(booking)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 border border-rose-500/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel Session ({refundPreview.refundAmount} cr refund)
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                        {booking.status === "Cancelled"
                          ? `Refunded ${booking.refundAmount ?? 0} cr`
                          : "Session completed"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Rating Section for Completed Sessions */}
                {isCompleted &&
                  (booking.rated || submittedRating ? (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10 text-xs text-emerald-600 dark:text-emerald-300 font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        You rated this session {submittedRating?.stars ?? "—"}/5
                        stars (one rating per session).
                      </span>
                    </div>
                  ) : (
                    <InteractiveStarRater
                      bookingId={booking.id}
                      onRate={onRateBooking}
                    />
                  ))}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
