import { describe, it, expect, beforeEach } from "vitest";
import { ROLL_NUMBER } from "../../config.js";
import {
  createSeedState,
  getMemberBalance,
  getOfferAverageRating,
  bookSession,
  cancelBooking,
  completeBooking,
  rateBooking,
  createOffer,
  exportLedgerCsv,
} from "../skillswapStore.js";

describe("SkillSwap Store & Business Logic", () => {
  const BASE_NOW = new Date("2026-12-14T12:00:00.000Z").getTime();
  let state;

  beforeEach(() => {
    state = createSeedState(BASE_NOW);
  });

  it("exposes single ROLL_NUMBER constant", () => {
    expect(ROLL_NUMBER).toBe("2601010002");
  });

  it("computes every demo member balance strictly from ledger starting at +10", () => {
    expect(getMemberBalance(state, "aarav")).toBe(10);
    for (const member of state.members) {
      const startEntry = state.ledger.find(
        (l) => l.memberId === member.id && l.type === "Starting credits"
      );
      expect(startEntry).toBeDefined();
      expect(startEntry.amount).toBe(10);
      const sum = state.ledger
        .filter((l) => l.memberId === member.id)
        .reduce((acc, l) => acc + l.amount, 0);
      expect(getMemberBalance(state, member.id)).toBe(sum);
    }
  });

  it("books with 10 credits (cost 3 -> balance 7) and updates slot & ledger", () => {
    const res = bookSession(
      state,
      { learnerId: "aarav", offerId: "offer-notion", slotId: "slot-not-1" },
      BASE_NOW
    );
    expect(res.ok).toBe(true);
    expect(res.booking.id).toMatch(/^SS-\d{6}$/);
    expect(getMemberBalance(res.state, "aarav")).toBe(7);

    // Mentor Kabir should NOT receive credits on booking (only on completion)
    expect(getMemberBalance(res.state, "kabir")).toBe(2);
  });

  it("blocks booking when insufficient credits", () => {
    // Kabir has 2 credits in seed state; offer-calculus costs 5
    const res = bookSession(
      state,
      { learnerId: "kabir", offerId: "offer-calculus", slotId: "slot-calc-1" },
      BASE_NOW
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Insufficient credits/i);
  });

  it("blocks booking own offer", () => {
    const res = bookSession(
      state,
      { learnerId: "aarav", offerId: "offer-react", slotId: "slot-react-2" },
      BASE_NOW
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/own offer/i);
  });

  it("blocks booking a taken slot and a past slot", () => {
    const takenRes = bookSession(
      state,
      { learnerId: "rohan", offerId: "offer-figma", slotId: "slot-figma-1" },
      BASE_NOW
    );
    expect(takenRes.ok).toBe(false);
    expect(takenRes.error).toMatch(/already taken/i);

    const pastRes = bookSession(
      state,
      { learnerId: "aarav", offerId: "offer-musicprod", slotId: "slot-lofi-1" },
      BASE_NOW
    );
    expect(pastRes.ok).toBe(false);
    expect(pastRes.error).toMatch(/past/i);
  });

  it("blocks 4th active booking when learner already has 3 Booked sessions", () => {
    // Aarav starts with 2 Booked sessions (SS-100101, SS-100102)
    const third = bookSession(
      state,
      { learnerId: "aarav", offerId: "offer-notion", slotId: "slot-not-1" },
      BASE_NOW
    );
    expect(third.ok).toBe(true);

    const fourth = bookSession(
      third.state,
      { learnerId: "aarav", offerId: "offer-japanese", slotId: "slot-jp-1" },
      BASE_NOW
    );
    expect(fourth.ok).toBe(false);
    expect(fourth.error).toMatch(/3 active/i);
  });

  it("blocks booking an overlapping session time", () => {
    // Aarav has SS-100102 at BASE_NOW + 5h; slot-figma-2 is also at BASE_NOW + 5h
    const res = bookSession(
      state,
      { learnerId: "aarav", offerId: "offer-figma", slotId: "slot-figma-2" },
      BASE_NOW
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/overlap/i);
  });

  it("cancels 5h before for full refund and frees slot", () => {
    // SS-100102 starts in 5h, cost 2
    const res = cancelBooking(
      state,
      { bookingId: "SS-100102", actorId: "aarav" },
      BASE_NOW
    );
    expect(res.ok).toBe(true);
    expect(res.refundAmount).toBe(2);
    expect(getMemberBalance(res.state, "aarav")).toBe(12);

    const spanOffer = res.state.offers.find((o) => o.id === "offer-spanish");
    const freedSlot = spanOffer.slots.find((s) => s.id === "slot-span-1");
    expect(freedSlot.bookedByBookingId).toBeNull();
  });

  it("cancels 1h before (cost 3 -> refund 1 via Math.floor)", () => {
    // SS-100101 starts in 1h, cost 3
    const res = cancelBooking(
      state,
      { bookingId: "SS-100101", actorId: "aarav" },
      BASE_NOW
    );
    expect(res.ok).toBe(true);
    expect(res.refundAmount).toBe(1);
    expect(getMemberBalance(res.state, "aarav")).toBe(11);
  });

  it("blocks cancelling Completed or Cancelled sessions", () => {
    const compRes = cancelBooking(
      state,
      { bookingId: "SS-100100", actorId: "aarav" },
      BASE_NOW
    );
    expect(compRes.ok).toBe(false);
    expect(compRes.error).toMatch(/Completed/i);

    const cancelled = cancelBooking(
      state,
      { bookingId: "SS-100102", actorId: "aarav" },
      BASE_NOW
    );
    const secondCancel = cancelBooking(
      cancelled.state,
      { bookingId: "SS-100102", actorId: "aarav" },
      BASE_NOW
    );
    expect(secondCancel.ok).toBe(false);
    expect(secondCancel.error).toMatch(/Cancelled/i);
  });

  it("blocks completing before start time, allows completing after start time, and blocks completing Cancelled", () => {
    // SS-100104 starts in 3h (Aarav is mentor)
    const earlyRes = completeBooking(
      state,
      { bookingId: "SS-100104", mentorId: "aarav" },
      BASE_NOW
    );
    expect(earlyRes.ok).toBe(false);
    expect(earlyRes.error).toMatch(/before the scheduled start time/i);

    // SS-100103 started 30m ago (Aarav is mentor, cost 4)
    const okRes = completeBooking(
      state,
      { bookingId: "SS-100103", mentorId: "aarav" },
      BASE_NOW
    );
    expect(okRes.ok).toBe(true);
    expect(okRes.earnedCredits).toBe(4);
    expect(getMemberBalance(okRes.state, "aarav")).toBe(14);

    // Cancelled session cannot be completed
    const cancelledByLearner = cancelBooking(
      state,
      { bookingId: "SS-100102", actorId: "aarav" },
      BASE_NOW
    );
    const compCancelled = completeBooking(
      cancelledByLearner.state,
      { bookingId: "SS-100102", mentorId: "rohan" },
      BASE_NOW + 6 * 3600000
    );
    expect(compCancelled.ok).toBe(false);
    expect(compCancelled.error).toMatch(/Cancelled/i);
  });

  it("allows rating Completed session once, updates average rating, and blocks second rating", () => {
    const offerBefore = state.offers.find((o) => o.id === "offer-python");
    expect(getOfferAverageRating(offerBefore)).toBe(5);

    const firstRate = rateBooking(
      state,
      { bookingId: "SS-100100", learnerId: "aarav", stars: 3 },
      BASE_NOW
    );
    expect(firstRate.ok).toBe(true);

    const offerAfter = firstRate.state.offers.find(
      (o) => o.id === "offer-python"
    );
    expect(getOfferAverageRating(offerAfter)).toBe(4);

    const secondRate = rateBooking(
      firstRate.state,
      { bookingId: "SS-100100", learnerId: "aarav", stars: 1 },
      BASE_NOW
    );
    expect(secondRate.ok).toBe(false);
    expect(secondRate.error).toMatch(/already submitted/i);
  });

  it("validates createOffer: rejects no slots and past slots, accepts valid offer", () => {
    const noSlots = createOffer(
      state,
      {
        mentorId: "aarav",
        title: "Docker Basics",
        description: "Containers 101",
        category: "Programming",
        level: "Beginner",
        duration: 60,
        creditCost: 3,
        slotDateTimes: [],
      },
      BASE_NOW
    );
    expect(noSlots.ok).toBe(false);
    expect(noSlots.fieldErrors.slots).toBeDefined();

    const pastSlot = createOffer(
      state,
      {
        mentorId: "aarav",
        title: "Docker Basics",
        description: "Containers 101",
        category: "Programming",
        level: "Beginner",
        duration: 60,
        creditCost: 3,
        slotDateTimes: [new Date(BASE_NOW - 3600000).toISOString()],
      },
      BASE_NOW
    );
    expect(pastSlot.ok).toBe(false);
    expect(pastSlot.fieldErrors.slots).toMatch(/future/i);

    const valid = createOffer(
      state,
      {
        mentorId: "aarav",
        title: "Docker Basics",
        description: "Containers 101",
        category: "Programming",
        level: "Beginner",
        duration: 60,
        creditCost: 3,
        slotDateTimes: [new Date(BASE_NOW + 86400000).toISOString()],
      },
      BASE_NOW
    );
    expect(valid.ok).toBe(true);
    expect(valid.state.offers.length).toBe(state.offers.length + 1);
  });

  it("exports valid CSV for a member ledger", () => {
    const csv = exportLedgerCsv(state, "aarav");
    expect(csv).toContain("Date,Type,Amount,Booking ID,Note");
    expect(csv).toContain("Starting credits,+10");
  });
});
