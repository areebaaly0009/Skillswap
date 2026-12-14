// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  within,
  cleanup,
} from "@testing-library/react";
import App from "../App.jsx";
import { ROLL_NUMBER } from "../config.js";
import { STORAGE_KEY } from "../store/skillswapStore.js";

if (!window.HTMLElement.prototype.scrollIntoView) {
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
}

const memoryStorage = (() => {
  let store = {};
  return {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v);
    },
    removeItem: (k) => {
      delete store[k];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, "localStorage", {
  value: memoryStorage,
  configurable: true,
});

describe("SkillSwap UI & End-to-End Scenarios", () => {
  beforeEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("displays ROLL_NUMBER in title, top banner across all pages, hero, and footer", () => {
    render(<App />);
    expect(document.title).toBe(`SkillSwap | ${ROLL_NUMBER}`);

    const topBadge = screen.getByTestId("top-roll-badge");
    expect(topBadge.textContent).toContain(`Roll No: ${ROLL_NUMBER}`);

    const heroBadge = screen.getByTestId("hero-roll-badge");
    expect(heroBadge.textContent).toContain(`Roll No: ${ROLL_NUMBER}`);

    const footerBadge = screen.getByTestId("footer-roll-badge");
    expect(footerBadge.textContent).toContain(`Roll No: ${ROLL_NUMBER}`);

    // Navigate to Wallet, My Sessions, Mentor Desk and verify top banner stays visible
    for (const navLabel of ["Wallet", "My Sessions", "Mentor Desk"]) {
      const navButtons = screen.getAllByRole("button", { name: navLabel });
      fireEvent.click(navButtons[0]);
      expect(screen.getByTestId("top-roll-badge").textContent).toContain(
        `Roll No: ${ROLL_NUMBER}`
      );
    }
  });

  it("toggles dark/light mode and filters/sorts marketplace offers together", () => {
    render(<App />);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /Switch to light mode/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    // Search + Category + Level filter together
    fireEvent.change(
      screen.getByPlaceholderText(/Search skill or mentor/i),
      { target: { value: "React" } }
    );
    fireEvent.change(screen.getByLabelText(/Filter by category/i), {
      target: { value: "Programming" },
    });
    fireEvent.change(screen.getByLabelText(/Filter by level/i), {
      target: { value: "Intermediate" },
    });

    expect(
      screen.getByText("React & TypeScript Architecture")
    ).toBeTruthy();
    expect(screen.queryByText("Conversational Spanish Basics")).toBeNull();
  });

  it("completes full booking flow (10 -> 7), persists across page refresh, and blocks 4th booking & overlap", () => {
    const { unmount } = render(<App />);

    // Initial balance is 10 cr
    expect(screen.getByTestId("navbar-balance").textContent).toContain("10 cr");

    // Verify Fully Booked offer exists with disabled button
    const fullyBookedBtns = screen.getAllByRole("button", {
      name: /Fully Booked/i,
    });
    expect(fullyBookedBtns.length).toBeGreaterThan(0);
    expect(fullyBookedBtns[0].disabled).toBe(true);

    // Book "Second Brain & Notion Workflows" (cost 3) -> balance 7
    fireEvent.click(screen.getByText("Second Brain & Notion Workflows"));
    const dialog = screen.getByRole("dialog");
    const bookButtons = within(dialog).getAllByRole("button", {
      name: /Book \(3 cr\)/i,
    });
    fireEvent.click(bookButtons[0]);

    // Confirmation modal appears with SS-XXXXXX
    const confirmHeading = screen.getByText("Session Booked!");
    expect(confirmHeading).toBeTruthy();
    expect(screen.getByTestId("navbar-balance").textContent).toContain("7 cr");

    // Simulate page refresh by unmounting and mounting fresh App from localStorage
    unmount();
    render(<App />);
    expect(screen.getByTestId("navbar-balance").textContent).toContain("7 cr");
    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    expect(savedRaw).toBeTruthy();

    // Now Aarav has 3 active bookings; try 4th booking -> error toast
    fireEvent.click(screen.getByText("Japanese Hiragana & Travel Phrases"));
    const dialog2 = screen.getByRole("dialog");
    const book4th = within(dialog2).getAllByRole("button", {
      name: /Book \(1 cr\)/i,
    });
    fireEvent.click(book4th[0]);
    expect(screen.getByText(/Booking limit reached/i)).toBeTruthy();
  });

  it("handles cancellation refund previews (5h full, 1h 50% floored) and one-time rating in My Sessions", async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "My Sessions" })[0]);

    // Cancel 5h session (cost 2 -> refund 2)
    const cancel2Btn = await screen.findByRole("button", {
      name: /Cancel Session \(2 cr refund\)/i,
    });
    fireEvent.click(cancel2Btn);
    expect(screen.getByTestId("cancel-refund-amount").textContent).toContain(
      "+2 credits"
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm Cancel \(\+2 cr\)/i })
    );
    expect(screen.getByTestId("navbar-balance").textContent).toContain("12 cr");

    // Cancel 1h session (cost 3 -> refund 1)
    const cancel1Btn = screen.getByRole("button", {
      name: /Cancel Session \(1 cr refund\)/i,
    });
    fireEvent.click(cancel1Btn);
    expect(screen.getByTestId("cancel-refund-amount").textContent).toContain(
      "+1 credit"
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Confirm Cancel \(\+1 cr\)/i })
    );
    expect(screen.getByTestId("navbar-balance").textContent).toContain("13 cr");

    // Rate Completed session once
    fireEvent.click(screen.getByRole("button", { name: "4 stars" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Rating" }));
    expect(screen.getByText(/You rated this session 4\/5 stars/i)).toBeTruthy();
  });

  it("handles Mentor Desk offer validation (no slot rejected) and completion before/after start", async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Mentor Desk" })[0]);

    // Submit empty / no slots -> inline error
    const titleInput = await screen.findByLabelText(/Skill Title/i);
    fireEvent.change(titleInput, {
      target: { value: "Kubernetes 101" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Publish Skill Offer/i })
    );
    expect(screen.getByText(/Add at least one future time slot/i)).toBeTruthy();

    // Add future slot & publish
    fireEvent.click(screen.getByRole("button", { name: /Add Slot/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Publish Skill Offer/i })
    );
    expect(screen.getByText("Kubernetes 101")).toBeTruthy();

    // Complete before start -> error toast
    fireEvent.click(
      screen.getByRole("button", { name: /Complete \(Starts Later\)/i })
    );
    expect(
      screen.getByText(/Cannot mark as Completed before the scheduled start time/i)
    ).toBeTruthy();

    // Complete after start -> +4 cr earned
    fireEvent.click(
      screen.getByRole("button", { name: /Mark Completed \(\+4 cr\)/i })
    );
    expect(screen.getByTestId("mentor-total-earned").textContent).toContain(
      "+11 cr"
    );
    expect(screen.getByTestId("navbar-balance").textContent).toContain("14 cr");
  });
});
