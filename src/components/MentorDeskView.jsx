import React, { useMemo, useState } from "react";
import {
  GraduationCap,
  Coins,
  CheckCircle2,
  CalendarClock,
  Plus,
  Trash2,
  AlertCircle,
  Clock,
  Ban,
} from "lucide-react";
import {
  CATEGORIES,
  LEVELS,
  CATEGORY_STYLES,
  getMemberById,
  validateOfferInput,
} from "../store/skillswapStore.js";
import { MemberAvatar } from "./MemberAvatar.jsx";
import {
  formatDateTime,
  formatRelativeWindow,
  toLocalDateTimeInputValue,
} from "../utils/formatters.js";

const STATUS_BADGE = {
  Booked:
    "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  Completed:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Cancelled:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

export function MentorDeskView({
  state,
  activeMember,
  effectiveNowMs,
  onCreateOffer,
  onCompleteBooking,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [slotInput, setSlotInput] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000))
  );
  const [slots, setSlots] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});

  const mentorOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .slice()
      .sort(
        (a, b) =>
          new Date(a.startTimeISO).getTime() -
          new Date(b.startTimeISO).getTime()
      );
  }, [state.bookings, activeMember.id]);

  const stats = useMemo(() => {
    const completed = mentorBookings.filter((b) => b.status === "Completed");
    const upcoming = mentorBookings.filter(
      (b) =>
        b.status === "Booked" &&
        new Date(b.startTimeISO).getTime() >= effectiveNowMs
    );
    const totalEarned = state.ledger
      .filter((l) => l.memberId === activeMember.id && l.type === "Earning")
      .reduce((sum, l) => sum + l.amount, 0);

    return {
      totalEarned,
      completedCount: completed.length,
      upcomingCount: upcoming.length,
    };
  }, [mentorBookings, state.ledger, activeMember.id, effectiveNowMs]);

  function handleAddSlot() {
    if (!slotInput) {
      setFieldErrors((prev) => ({
        ...prev,
        slots: "Pick a valid date and time before adding a slot.",
      }));
      return;
    }
    const ts = new Date(slotInput).getTime();
    if (Number.isNaN(ts) || ts <= effectiveNowMs) {
      setFieldErrors((prev) => ({
        ...prev,
        slots: "Slot time must be strictly in the future.",
      }));
      return;
    }
    if (slots.some((s) => new Date(s).getTime() === ts)) {
      setFieldErrors((prev) => ({
        ...prev,
        slots: "That exact date and time is already added.",
      }));
      return;
    }
    setSlots((prev) =>
      [...prev, new Date(ts).toISOString()].sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime()
      )
    );
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.slots;
      return next;
    });
  }

  function handleRemoveSlot(iso) {
    setSlots((prev) => prev.filter((s) => s !== iso));
  }

  function handleSubmitOffer(e) {
    e.preventDefault();
    const payload = {
      mentorId: activeMember.id,
      title,
      description,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      slotDateTimes: slots,
    };

    const validation = validateOfferInput(payload, effectiveNowMs);
    if (!validation.valid) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    const res = onCreateOffer(payload);
    if (!res.ok) {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      return;
    }

    setTitle("");
    setDescription("");
    setSlots([]);
    setFieldErrors({});
  }

  return (
    <div className="space-y-6">
      {/* Mentor Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Earned
            </div>
            <div
              className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1"
              data-testid="mentor-total-earned"
            >
              +{stats.totalEarned} cr
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Credited on completion
            </div>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <Coins className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sessions Completed
            </div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {stats.completedCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Across {mentorOffers.length} offer
              {mentorOffers.length === 1 ? "" : "s"}
            </div>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Upcoming Sessions
            </div>
            <div className="text-3xl font-extrabold text-teal-600 dark:text-teal-300 mt-1">
              {stats.upcomingCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Scheduled learner bookings
            </div>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-teal-500/15 text-teal-500 flex items-center justify-center">
            <CalendarClock className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Offer Form */}
        <section className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Create Skill Offer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mentoring as {activeMember.name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitOffer} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFieldErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder="e.g. Docker & CI/CD Fundamentals"
                aria-invalid={Boolean(fieldErrors.title)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
              >
                Short Description
              </label>
              <textarea
                id="offer-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners build or practice?"
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-rose-500">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Category *
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Level *
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Duration (min) *
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Credit Cost (1–5) *
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {fieldErrors.creditCost && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.creditCost}
                  </p>
                )}
              </div>
            </div>

            {/* Future Time Slots */}
            <div className="space-y-2">
              <label
                htmlFor="offer-slot-picker"
                className="block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Available Time Slots (Future) *
              </label>
              <div className="flex gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs sm:text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-500/30 transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add Slot
                </button>
              </div>

              {fieldErrors.slots && (
                <p className="text-xs text-rose-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {fieldErrors.slots}
                </p>
              )}

              {slots.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {slots.map((iso) => (
                    <li
                      key={iso}
                      className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-200"
                    >
                      <span>{formatDateTime(iso)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(iso)}
                        aria-label="Remove slot"
                        className="text-rose-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              className="w-full gradient-btn py-2.5 px-4 rounded-xl text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Bookings on Mentor's Offers */}
        <section className="lg:col-span-7 space-y-5">
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Bookings on Your Offers
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sorted by start time • Credits transfer only when marked
                  Completed after start time.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                {mentorBookings.length} total
              </span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 text-center text-sm text-slate-500 dark:text-slate-400">
                No learners have booked your offers yet.
              </div>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((booking) => {
                  const learner = getMemberById(state, booking.learnerId);
                  const startMs = new Date(booking.startTimeISO).getTime();
                  const hasStarted = effectiveNowMs >= startMs;
                  const isBooked = booking.status === "Booked";
                  const isCancelled = booking.status === "Cancelled";

                  return (
                    <div
                      key={booking.id}
                      className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <MemberAvatar member={learner} size="md" />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                              {booking.id}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-bold border ${
                                STATUS_BADGE[booking.status]
                              }`}
                            >
                              {booking.status}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {formatRelativeWindow(
                                booking.startTimeISO,
                                effectiveNowMs
                              )}
                            </span>
                          </div>

                          <div className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                            {booking.skillTitle}
                          </div>

                          <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>Learner: {learner?.name}</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-indigo-500" />
                              {formatDateTime(booking.startTimeISO)}
                            </span>
                            <span className="font-bold text-teal-600 dark:text-teal-300">
                              {booking.creditCost} cr
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isBooked ? (
                          <button
                            type="button"
                            onClick={() => onCompleteBooking(booking.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                              hasStarted
                                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                                : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-300"
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {hasStarted
                              ? `Mark Completed (+${booking.creditCost} cr)`
                              : "Complete (Starts Later)"}
                          </button>
                        ) : isCancelled ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500">
                            <Ban className="w-3.5 h-3.5" /> Cancelled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Earned +
                            {booking.creditCost} cr
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mentor's Active Offers Summary */}
          <div className="glass-panel rounded-3xl p-6 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your Published Offers ({mentorOffers.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {mentorOffers.map((offer) => {
                const catStyle =
                  CATEGORY_STYLES[offer.category] ||
                  CATEGORY_STYLES.Programming;
                const openCount = offer.slots.filter(
                  (s) =>
                    !s.bookedByBookingId &&
                    new Date(s.startTimeISO).getTime() > effectiveNowMs
                ).length;
                return (
                  <div
                    key={offer.id}
                    className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${catStyle.badge}`}
                      >
                        {offer.category}
                      </span>
                      <span className="text-xs font-bold text-teal-600 dark:text-teal-300">
                        {offer.creditCost} cr • {offer.duration}m
                      </span>
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {offer.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {openCount} open / {offer.slots.length} total slot
                      {offer.slots.length === 1 ? "" : "s"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
