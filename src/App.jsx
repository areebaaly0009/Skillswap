import React, { useEffect, useMemo, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ROLL_NUMBER, APP_NAME } from "./config.js";
import {
  loadState,
  saveState,
  createSeedState,
  getEffectiveNow,
  getMemberBalance,
  getMemberById,
  bookSession,
  cancelBooking,
  completeBooking,
  rateBooking,
  createOffer,
  createDevTestSession,
} from "./store/skillswapStore.js";
import { TopChrome } from "./components/TopChrome.jsx";
import { MarketplaceView } from "./components/MarketplaceView.jsx";
import { WalletView } from "./components/WalletView.jsx";
import { MySessionsView } from "./components/MySessionsView.jsx";
import { MentorDeskView } from "./components/MentorDeskView.jsx";
import { OfferDetailModal } from "./components/OfferDetailModal.jsx";
import {
  ToastContainer,
  BookingConfirmModal,
  CancelConfirmModal,
  ResetDemoModal,
} from "./components/ModalsAndToasts.jsx";
import { Footer } from "./components/Footer.jsx";

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState("marketplace");
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [cancelTargetBooking, setCancelTargetBooking] = useState(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [realNowMs, setRealNowMs] = useState(() => Date.now());

  // Persist state on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync page <title> from single ROLL_NUMBER constant
  useEffect(() => {
    document.title = `${APP_NAME} | ${ROLL_NUMBER}`;
  }, []);

  // Sync dark/light theme class
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.theme]);

  // Keep current time ticking for accurate past/future & 2h checks
  useEffect(() => {
    const timer = setInterval(() => setRealNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const notify = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const effectiveNowMs = useMemo(
    () => getEffectiveNow(state, realNowMs),
    [state, realNowMs]
  );

  const activeMember = useMemo(
    () => getMemberById(state, state.activeMemberId) || state.members[0],
    [state]
  );

  const activeBalance = useMemo(
    () => getMemberBalance(state, activeMember.id),
    [state, activeMember.id]
  );

  const selectedOffer = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) || null,
    [state.offers, selectedOfferId]
  );

  function handleSelectMember(memberId) {
    setState((prev) => ({ ...prev, activeMemberId: memberId }));
    const m = state.members.find((x) => x.id === memberId);
    if (m) notify("success", `Switched active member to ${m.name}.`);
  }

  function handleToggleTheme() {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }

  function handleShiftTime(deltaMs, reset = false) {
    setState((prev) => ({
      ...prev,
      timeOffsetMs: reset ? 0 : (prev.timeOffsetMs || 0) + deltaMs,
    }));
    notify(
      "success",
      reset
        ? "Clock reset to real current time."
        : `Simulated time shifted by +${Math.round(deltaMs / 3600000)} hour(s).`
    );
  }

  function handleCreateDevSession(kind) {
    const res = createDevTestSession(
      state,
      { kind, learnerId: activeMember.id },
      effectiveNowMs
    );
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setState(res.state);
    notify(
      "success",
      `Created test booking ${res.booking.id} (${
        kind === "past_due" ? "started 15m ago" : "starting in ~55m"
      }).`
    );
  }

  function handleBookSlot(offerId, slotId) {
    const res = bookSession(
      state,
      { learnerId: activeMember.id, offerId, slotId },
      effectiveNowMs
    );
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setState(res.state);
    setSelectedOfferId(null);
    setConfirmedBooking(res.booking);
    notify(
      "success",
      `Booked "${res.booking.skillTitle}" (${res.booking.id}).`
    );
  }

  function handleConfirmCancel(bookingId) {
    const res = cancelBooking(
      state,
      { bookingId, actorId: activeMember.id },
      effectiveNowMs
    );
    setCancelTargetBooking(null);
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setState(res.state);
    notify(
      "success",
      `Session ${bookingId} cancelled. Refunded ${res.refundAmount} credit${
        res.refundAmount === 1 ? "" : "s"
      }.`
    );
  }

  function handleCompleteBooking(bookingId) {
    const res = completeBooking(
      state,
      { bookingId, mentorId: activeMember.id },
      effectiveNowMs
    );
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setState(res.state);
    notify(
      "success",
      `Session ${bookingId} marked Completed! +${res.earnedCredits} credits added to your wallet.`
    );
  }

  function handleRateBooking(bookingId, stars) {
    const res = rateBooking(
      state,
      { bookingId, learnerId: activeMember.id, stars },
      effectiveNowMs
    );
    if (!res.ok) {
      notify("error", res.error);
      return;
    }
    setState(res.state);
    notify("success", `Submitted ${stars}-star rating for ${bookingId}.`);
  }

  function handleCreateOffer(payload) {
    const res = createOffer(state, payload, effectiveNowMs);
    if (!res.ok) {
      notify("error", res.error);
      return res;
    }
    setState(res.state);
    notify("success", `Published skill offer "${res.offer.title}".`);
    return res;
  }

  function handleConfirmReset() {
    const fresh = createSeedState(Date.now());
    setState({ ...fresh, theme: state.theme });
    setResetModalOpen(false);
    setSelectedOfferId(null);
    setConfirmedBooking(null);
    setCancelTargetBooking(null);
    setRealNowMs(Date.now());
    notify("success", "Demo data restored to initial seed state.");
  }

  return (
    <div className="min-h-screen flex flex-col ambient-mesh">
      <TopChrome
        activeTab={activeTab}
        onTabChange={setActiveTab}
        state={state}
        activeMember={activeMember}
        activeBalance={activeBalance}
        onSelectMember={handleSelectMember}
        onToggleTheme={handleToggleTheme}
        onResetDemo={() => setResetModalOpen(true)}
        onShiftTime={handleShiftTime}
        onCreateDevSession={handleCreateDevSession}
        effectiveNowMs={effectiveNowMs}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.12 }}
          >
            {activeTab === "marketplace" && (
              <MarketplaceView
                state={state}
                activeMember={activeMember}
                activeBalance={activeBalance}
                effectiveNowMs={effectiveNowMs}
                onSelectOffer={setSelectedOfferId}
                onNavigateMentor={() => setActiveTab("mentor")}
              />
            )}

            {activeTab === "wallet" && (
              <WalletView
                state={state}
                activeMember={activeMember}
                onNotify={notify}
              />
            )}

            {activeTab === "sessions" && (
              <MySessionsView
                state={state}
                activeMember={activeMember}
                effectiveNowMs={effectiveNowMs}
                onRequestCancel={setCancelTargetBooking}
                onRateBooking={handleRateBooking}
                onExploreMarket={() => setActiveTab("marketplace")}
              />
            )}

            {activeTab === "mentor" && (
              <MentorDeskView
                state={state}
                activeMember={activeMember}
                effectiveNowMs={effectiveNowMs}
                onCreateOffer={handleCreateOffer}
                onCompleteBooking={handleCompleteBooking}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onTabChange={setActiveTab} />

      {/* Modals */}
      <OfferDetailModal
        offer={selectedOffer}
        state={state}
        activeMemberId={activeMember.id}
        activeBalance={activeBalance}
        effectiveNowMs={effectiveNowMs}
        onClose={() => setSelectedOfferId(null)}
        onBookSlot={handleBookSlot}
      />

      <BookingConfirmModal
        booking={confirmedBooking}
        state={state}
        onClose={() => setConfirmedBooking(null)}
        onGoToSessions={() => {
          setConfirmedBooking(null);
          setActiveTab("sessions");
        }}
      />

      <CancelConfirmModal
        booking={cancelTargetBooking}
        effectiveNowMs={effectiveNowMs}
        onClose={() => setCancelTargetBooking(null)}
        onConfirmCancel={handleConfirmCancel}
      />

      <ResetDemoModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirmReset={handleConfirmReset}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
