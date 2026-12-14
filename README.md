# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **Tagline:** *Teach one hour. Learn one hour.*  
> **Tech Stack:** React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons, browser `localStorage` (no backend, no login).

## Features

- **Enrollment / Roll Number Single Constant (`src/config.js`)**: Configured via `ROLL_NUMBER` and displayed in the slim persistent top banner above the navbar on every page, in the landing hero section, in the page `<title>`, and in the footer.
- **5 Demo Members & Live Switcher**: Switch seamlessly between Aarav, Meera, Rohan, Sneha, and Kabir from the navbar dropdown (each starting at +10 credits in their ledger).
- **Module A — Skill Marketplace**: 14 seeded offers across 6 categories (`Programming`, `Design`, `Music`, `Languages`, `Academics`, `Productivity`), combined search + category/level filters + asc/desc sorting by rating or credits, `"Fully Booked"` badge & disabled booking for 0-slot offers, own-offer protection, and an Offer Detail Modal listing next-7-days slots with taken/past slots disabled.
- **Module B — Credit Wallet**: Animated balance counter computed strictly from the ledger (`Starting credits + sum(ledger)`), transaction ledger table, and **Export ledger as CSV**.
- **Module C — Strict Session Booking**: Blocks insufficient credits, taken/past slots, >3 active bookings, overlapping times, and own offers. Generates unique `SS-XXXXXX` booking IDs with an animated confirmation modal.
- **Module D — My Sessions**: List & Upcoming Timeline views, exact-refund cancellation preview modal (`>= 2h` = 100%, `< 2h` = `Math.floor(50%)`), interactive 1–5 star rating (once per Completed session), and blocks cancelling Completed/Cancelled sessions.
- **Module E — Mentor Desk**: Stats cards, strictly validated Create Offer form with future date-time slot picker, bookings sorted by start time, and completion gated by `now >= startTime` (credits transfer to mentor *only* on completion).
- **Bonus Features**: Recommended for you row, Mentor Leaderboard, Upcoming Timeline view, Dark/Light mode toggle, Dev Time & Session Helper, Reset Demo button.

## Local Setup

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Architecture

- `src/config.js` — Single source of truth for `ROLL_NUMBER` and app metadata.
- `src/store/skillswapStore.js` — All seed data, `localStorage` persistence, ledger balance calculation, validation, and state transitions (`bookSession`, `cancelBooking`, `completeBooking`, `rateBooking`, `createOffer`, `exportLedgerCsv`).
- `src/components/` — Modular, accessible UI views (`TopChrome`, `HeroSection`, `MarketplaceView`, `OfferDetailModal`, `WalletView`, `MySessionsView`, `MentorDeskView`, `ModalsAndToasts`, `Footer`).

## Deployment (Vercel / Netlify)

Includes `vercel.json` and `netlify.toml` for zero-config static deployment:

- **Vercel:** Connect the repo (or run `npx vercel --prod`), build command `npm run build`, output directory `dist`.
- **Netlify:** Connect the repo (or run `npx netlify deploy --prod --dir=dist`), build command `npm run build`, publish directory `dist`.

## Known Limitations

- All data is persisted locally in browser `localStorage` (`skillswap_state_v1`); clearing browser storage or switching browsers resets data unless exported as CSV.
- Simulated clock shifts via **Dev Tools** affect only the current client session for demoing time-sensitive cancellation and completion rules.
