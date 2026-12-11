import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Globe, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { DestinationCard } from '@/components/DestinationCard';
import { EmptyState, LoadingCardGrid } from '@/components/ui/StateViews';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BUDGET_TIERS, DESTINATION_CATEGORIES } from '@/data/destinations';
import { useTravel } from '@/hooks/useTravel';

type SortOption = 'recommended' | 'rating' | 'budget-asc' | 'budget-desc';

export function ExplorePage() {
  const { destinations } = useTravel();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => searchParams.get('category') || 'All'
  );
  const [selectedCountry, setSelectedCountry] = useState<string>(
    () => searchParams.get('country') || 'All'
  );
  const [selectedBudget, setSelectedBudget] = useState<string>(
    () => searchParams.get('budget') || 'All'
  );
  const [onlyPopular, setOnlyPopular] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 240);
    return () => window.clearTimeout(timer);
  }, []);

  // Keep local state in sync if URL params change externally (e.g. footer category link)
  useEffect(() => {
    const urlCat = searchParams.get('category');
    const urlQuery = searchParams.get('q');
    if (urlCat) setSelectedCategory(urlCat);
    if (urlQuery !== null) setQuery(urlQuery);
  }, [searchParams]);

  const countries = useMemo(() => {
    const unique = Array.from(new Set(destinations.map((d) => d.country))).sort();
    return ['All', ...unique];
  }, [destinations]);

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = destinations.filter((dest) => {
      const matchesQuery =
        !q ||
        dest.name.toLowerCase().includes(q) ||
        dest.country.toLowerCase().includes(q) ||
        dest.region.toLowerCase().includes(q) ||
        dest.tagline.toLowerCase().includes(q) ||
        dest.category.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'All' || dest.category === selectedCategory;
      const matchesCountry =
        selectedCountry === 'All' || dest.country === selectedCountry;
      const matchesBudget =
        selectedBudget === 'All' || dest.budgetTier === selectedBudget;
      const matchesPopular = !onlyPopular || dest.isPopular;

      return (
        matchesQuery &&
        matchesCategory &&
        matchesCountry &&
        matchesBudget &&
        matchesPopular
      );
    });

    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    if (sortBy === 'budget-asc') {
      return [...list].sort((a, b) => a.estimatedDailyBudget - b.estimatedDailyBudget);
    }
    if (sortBy === 'budget-desc') {
      return [...list].sort((a, b) => b.estimatedDailyBudget - a.estimatedDailyBudget);
    }
    return list;
  }, [
    destinations,
    query,
    selectedCategory,
    selectedCountry,
    selectedBudget,
    onlyPopular,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedCountry !== 'All' ||
    selectedBudget !== 'All' ||
    onlyPopular;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedCountry('All');
    setSelectedBudget('All');
    setOnlyPopular(false);
    setSortBy('recommended');
    setSearchParams({});
  };

  const urlDates = searchParams.get('start') && searchParams.get('end')
    ? `${searchParams.get('start')} to ${searchParams.get('end')}`
    : null;
  const urlTravellers = searchParams.get('travellers');

  return (
    <MainLayout>
      {/* Header Banner */}
      <section className="border-b border-[#E6EAE4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <Badge variant="sage">
                <Globe className="h-3.5 w-3.5" />
                Explore Destinations
              </Badge>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold text-[#242A27] sm:text-4xl">
                Find your next unforgettable place
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#5B6560] sm:text-base">
                Browse curated destinations by travel style, country, and daily budget. Save
                favourites to your wishlist or launch straight into a personalized trip plan.
              </p>
              {(urlDates || urlTravellers) && (
                <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-full bg-[#EDF4EE] px-3.5 py-1.5 text-xs font-medium text-[#164E41]">
                  <span>Search context:</span>
                  {urlDates && <span>{urlDates}</span>}
                  {urlTravellers && <span>• {urlTravellers} travellers</span>}
                </div>
              )}
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-96">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#5B6560]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city, country, or vibe..."
                  aria-label="Search destinations"
                  className="h-12 w-full rounded-2xl border border-[#DCE1DA] bg-[#FAF9F6] pr-10 pl-11 text-sm text-[#242A27] placeholder:text-[#8A948E] focus:border-[#164E41] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#164E41]/15"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#5B6560] hover:bg-[#E6EAE4] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-7 flex flex-wrap items-center gap-2">
            {DESTINATION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                    active
                      ? 'bg-[#164E41] text-white shadow-xs'
                      : 'border border-[#E6EAE4] bg-[#FAF9F6] text-[#242A27] hover:border-[#164E41]/40 hover:bg-[#DCE9DF]/45'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Secondary Filters Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#F0F2EE] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-[#5B6560]" />
                <label htmlFor="country-filter" className="text-xs font-semibold text-[#5B6560]">
                  Country
                </label>
                <select
                  id="country-filter"
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="h-9 rounded-xl border border-[#DCE1DA] bg-white px-3 text-xs font-medium text-[#242A27] focus:border-[#164E41] focus:outline-none cursor-pointer"
                >
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country === 'All' ? 'All countries' : country}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#5B6560]">Budget:</span>
                {BUDGET_TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedBudget(tier)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selectedBudget === tier
                        ? 'bg-[#DCE9DF] text-[#164E41] font-semibold'
                        : 'bg-[#FAF9F6] text-[#5B6560] hover:bg-[#ECEFE9]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOnlyPopular((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  onlyPopular
                    ? 'bg-[#FEF0E4] text-[#B85D19] border border-[#F49B55]/40'
                    : 'bg-[#FAF9F6] text-[#5B6560] hover:bg-[#ECEFE9]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Popular only
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#5B6560]" />
                <select
                  aria-label="Sort destinations"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 rounded-xl border border-[#DCE1DA] bg-white px-3 text-xs font-medium text-[#242A27] focus:border-[#164E41] focus:outline-none cursor-pointer"
                >
                  <option value="recommended">Recommended</option>
                  <option value="rating">Highest rated</option>
                  <option value="budget-asc">Budget: Low to High</option>
                  <option value="budget-desc">Budget: High to Low</option>
                </select>
              </div>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Reset
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-[#5B6560]">
            Showing{' '}
            <span className="font-semibold text-[#242A27]">{filteredDestinations.length}</span>{' '}
            {filteredDestinations.length === 1 ? 'destination' : 'destinations'}
          </p>
        </div>

        {isLoading ? (
          <LoadingCardGrid count={6} />
        ) : filteredDestinations.length === 0 ? (
          <EmptyState
            title="No destinations match those filters"
            description="Try widening your budget range, switching countries, or clearing your search query."
            actionLabel="Reset all filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </section>
    </MainLayout>
  );
}
