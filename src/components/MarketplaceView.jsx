import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Star,
  Clock,
  Coins,
  Calendar,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  BookOpen,
  UserCheck,
  ArrowUpDown,
} from "lucide-react";
import {
  CATEGORIES,
  LEVELS,
  CATEGORY_STYLES,
  getMemberById,
  getOfferAverageRating,
  getOfferOpenSlots,
  getRecommendedOffers,
  getMentorLeaderboard,
} from "../store/skillswapStore.js";
import { MemberAvatar } from "./MemberAvatar.jsx";
import { HeroSection } from "./HeroSection.jsx";

export function MarketplaceView({
  state,
  activeMember,
  activeBalance,
  effectiveNowMs,
  onSelectOffer,
  onNavigateMentor,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [sortBy, setSortBy] = useState("rating_desc");

  const openOffersTotal = useMemo(
    () =>
      state.offers.filter(
        (o) => getOfferOpenSlots(o, effectiveNowMs).length > 0
      ).length,
    [state.offers, effectiveNowMs]
  );

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, activeMember.id, effectiveNowMs),
    [state, activeMember.id, effectiveNowMs]
  );

  const leaderboard = useMemo(() => getMentorLeaderboard(state), [state]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = state.offers.filter((offer) => {
      const mentor = getMemberById(state, offer.mentorId);
      const matchesSearch =
        !q ||
        offer.title.toLowerCase().includes(q) ||
        offer.description.toLowerCase().includes(q) ||
        (mentor && mentor.name.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === "All" || offer.category === selectedCategory;

      const matchesLevel =
        selectedLevel === "All" || offer.level === selectedLevel;

      return matchesSearch && matchesCategory && matchesLevel;
    });

    list.sort((a, b) => {
      if (sortBy === "cost_asc") return a.creditCost - b.creditCost;
      if (sortBy === "cost_desc") return b.creditCost - a.creditCost;
      if (sortBy === "rating_asc")
        return getOfferAverageRating(a) - getOfferAverageRating(b);
      return getOfferAverageRating(b) - getOfferAverageRating(a);
    });

    return list;
  }, [state, searchQuery, selectedCategory, selectedLevel, sortBy]);

  function scrollToCatalog() {
    const el = document.getElementById("marketplace-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="space-y-8">
      <HeroSection
        activeMember={activeMember}
        activeBalance={activeBalance}
        openOffersCount={openOffersTotal}
        onExploreClick={scrollToCatalog}
        onMentorClick={onNavigateMentor}
      />

      {/* Recommended for You + Top Mentors Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recommended for You */}
        <section className="xl:col-span-8 glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-500" aria-hidden="true" />
              Recommended for {activeMember.shortName}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Based on past bookings &amp; top ratings
            </span>
          </div>

          {recommendedOffers.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              No open offers from other mentors right now.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {recommendedOffers.map((offer) => {
                const mentor = getMemberById(state, offer.mentorId);
                const avg = getOfferAverageRating(offer);
                const catStyle =
                  CATEGORY_STYLES[offer.category] || CATEGORY_STYLES.Programming;
                return (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => onSelectOffer(offer.id)}
                    className="text-left rounded-2xl p-4 bg-white/70 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-white/10 hover:border-indigo-400/50 transition-all hover:-translate-y-0.5 shadow-sm flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${catStyle.badge}`}
                      >
                        {offer.category}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">
                        {offer.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/70 dark:border-white/10">
                      <span className="truncate font-medium">
                        {mentor?.shortName}
                      </span>
                      <span className="inline-flex items-center gap-2 font-bold shrink-0">
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {avg || "New"}
                        </span>
                        <span className="text-teal-600 dark:text-teal-300">
                          {offer.creditCost} cr
                        </span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Mentor Leaderboard */}
        <section className="xl:col-span-4 glass-panel rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" aria-hidden="true" />
              Mentor Leaderboard
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              By completed
            </span>
          </div>
          <div className="space-y-2.5">
            {leaderboard.slice(0, 4).map((row, idx) => (
              <div
                key={row.member.id}
                className="flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/60 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/10"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 text-center text-xs font-extrabold text-indigo-600 dark:text-teal-300">
                    #{idx + 1}
                  </span>
                  <MemberAvatar member={row.member} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {row.member.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.completedCount} completed •{" "}
                      {row.avgRating > 0 ? `★ ${row.avgRating}` : "New"}
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shrink-0">
                  +{row.earnedCredits} cr
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Filter & Search Toolbar */}
      <section id="marketplace-catalog" className="space-y-5">
        <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Skill Marketplace
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Showing {filteredOffers.length} of {state.offers.length} peer
                mentoring offers
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full md:w-auto">
              {/* Search */}
              <div className="relative">
                <label htmlFor="market-search" className="sr-only">
                  Search offers by skill or mentor
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="market-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search skill or mentor..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Category Filter */}
              <div className="relative">
                <label htmlFor="market-category" className="sr-only">
                  Filter by category
                </label>
                <SlidersHorizontal
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="market-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Level Filter */}
              <div>
                <label htmlFor="market-level" className="sr-only">
                  Filter by level
                </label>
                <select
                  id="market-level"
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Levels</option>
                  {LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="relative">
                <label htmlFor="market-sort" className="sr-only">
                  Sort offers
                </label>
                <ArrowUpDown
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="market-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white/90 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="rating_desc">Rating: High → Low</option>
                  <option value="rating_asc">Rating: Low → High</option>
                  <option value="cost_asc">Credits: Low → High</option>
                  <option value="cost_desc">Credits: High → Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Empty State or Offer Cards Grid */}
        {filteredOffers.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center space-y-3">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-indigo-500/15 flex items-center justify-center text-indigo-500">
              <BookOpen className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No matching skill offers found
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Try clearing your search query or switching category and level
              filters to explore all peer mentoring sessions.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
                setSelectedLevel("All");
              }}
              className="mt-2 px-4 py-2 rounded-xl text-xs font-bold gradient-btn"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOffers.map((offer, idx) => {
              const mentor = getMemberById(state, offer.mentorId);
              const openSlots = getOfferOpenSlots(offer, effectiveNowMs);
              const avgRating = getOfferAverageRating(offer);
              const isOwnOffer = offer.mentorId === activeMember.id;
              const isFullyBooked = openSlots.length === 0;
              const catStyle =
                CATEGORY_STYLES[offer.category] || CATEGORY_STYLES.Programming;

              return (
                <motion.article
                  key={offer.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(idx * 0.03, 0.24),
                  }}
                  whileHover={{ y: -4 }}
                  onClick={() => onSelectOffer(offer.id)}
                  className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${catStyle.badge}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${catStyle.dot}`}
                        />
                        {offer.category}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                          {offer.level}
                        </span>
                        {isFullyBooked && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30">
                            Fully Booked
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                        {offer.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {offer.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3.5 pt-3 border-t border-slate-200/70 dark:border-white/10">
                    {/* Mentor Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MemberAvatar member={mentor} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {mentor?.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {openSlots.length} open slot
                            {openSlots.length === 1 ? "" : "s"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300 text-xs font-bold shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{avgRating > 0 ? avgRating : "New"}</span>
                        {offer.ratings.length > 0 && (
                          <span className="text-[10px] opacity-75">
                            ({offer.ratings.length})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer Action Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {offer.duration}m
                        </span>
                        <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-300 font-bold">
                          <Coins className="w-3.5 h-3.5" />
                          {offer.creditCost} cr
                        </span>
                      </div>

                      {isOwnOffer ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOffer(offer.id);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          Your Offer
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isFullyBooked}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectOffer(offer.id);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            isFullyBooked
                              ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed"
                              : "gradient-btn"
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {isFullyBooked ? "Fully Booked" : "View & Book"}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
