import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck2,
  Clock,
  Compass,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { SearchWidget } from '@/components/SearchWidget';
import { DestinationCard } from '@/components/DestinationCard';
import { SafeImage } from '@/components/ui/SafeImage';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useTravel } from '@/hooks/useTravel';
import { FEATURED_EXPERIENCES, TESTIMONIALS } from '@/data/experiences';
import { formatCurrency } from '@/utils/format';

const WHY_ROAMLY = [
  {
    icon: Compass,
    title: 'Curated, never overwhelming',
    description:
      'Skip endless tabs and outdated forums. Every destination guide highlights the best seasons, neighborhoods, and authentic local spots.',
  },
  {
    icon: CalendarCheck2,
    title: 'Day-by-day itinerary clarity',
    description:
      'Organize morning walks, dining reservations, and coastal excursions into clean daily schedules you can adjust in seconds.',
  },
  {
    icon: Wallet,
    title: 'Transparent trip budgeting',
    description:
      'Compare realistic daily estimates before you book, track planned activity costs, and stay comfortably within your travel budget.',
  },
  {
    icon: HeartHandshake,
    title: 'Wishlist to trip in one click',
    description:
      'Save inspiring places as you browse and convert any favourite destination directly into a customizable trip plan.',
  },
];

export function LandingPage() {
  const { destinations } = useTravel();
  const navigate = useNavigate();

  const popularDestinations = destinations.filter((d) => d.isPopular).slice(0, 6);
  const trendingDestinations = destinations.filter((d) => d.isTrending).slice(0, 4);

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-5 pb-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#164E41] shadow-2xl">
          <div className="absolute inset-0">
            <SafeImage
              src="https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1800&q=85"
              alt="Sunlit coastal bay and mountains"
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0E2F27]/70 via-[#0E2F27]/45 to-[#0E2F27]/85" />
          </div>

          <div className="relative z-10 flex min-h-[540px] flex-col justify-between px-6 py-12 sm:px-12 sm:py-16 lg:min-h-[600px] lg:px-16">
            <div className="max-w-3xl pt-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F49B55]" />
                <span>Discover places. Create memories.</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]"
              >
                Your next adventure starts here.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg"
              >
                Explore handpicked destinations across the globe, bookmark places that move you, and
                build thoughtful day-by-day itineraries in minutes.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="mt-10"
            >
              <SearchWidget />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/85">
                <span className="font-medium text-white/70">Quick ideas:</span>
                {['Amalfi Coast', 'Kyoto', 'Lauterbrunnen', 'Oaxaca City'].map((place) => (
                  <button
                    key={place}
                    type="button"
                    onClick={() => navigate(`/explore?q=${encodeURIComponent(place)}`)}
                    className="rounded-full bg-white/15 px-3 py-1 font-medium backdrop-blur-xs transition-colors hover:bg-white/25 cursor-pointer"
                  >
                    {place}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="sage">Curated Picks</Badge>
            <h2 className="mt-2.5 font-display text-2xl font-bold text-[#242A27] sm:text-3xl">
              Popular destinations
            </h2>
            <p className="mt-1.5 text-sm text-[#5B6560] sm:text-base">
              Beloved cities, coastal escapes, and alpine valleys loved by Roamly travelers.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#164E41] hover:underline"
          >
            View all destinations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popularDestinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              showTrendingBadge={false}
            />
          ))}
        </div>
      </section>

      {/* Trending Destinations */}
      <section className="bg-[#EDF4EE]/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="accent">
                <Sparkles className="h-3 w-3" />
                Rising This Season
              </Badge>
              <h2 className="mt-2.5 font-display text-2xl font-bold text-[#242A27] sm:text-3xl">
                Trending right now
              </h2>
              <p className="mt-1.5 text-sm text-[#5B6560] sm:text-base">
                Places seeing the highest trip saves and shoulder-season itineraries.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/explore')}>
              Browse all regions
            </Button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {trendingDestinations.map((dest) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className="group relative flex h-80 flex-col justify-end overflow-hidden rounded-3xl bg-[#164E41] p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="absolute inset-0">
                  <SafeImage
                    src={dest.heroImage}
                    alt={dest.name}
                    className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2E26]/90 via-[#0D2E26]/30 to-transparent" />
                </div>

                <div className="relative z-10 text-white">
                  <div className="flex items-center justify-between text-xs text-white/85">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#F49B55]" />
                      {dest.country}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star className="h-3.5 w-3.5 fill-[#F49B55] text-[#F49B55]" />
                      {dest.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-bold">{dest.name}</h3>
                  <p className="mt-1 text-xs text-white/80">
                    Best time: {dest.bestTimeToVisit}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Travel Experiences */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="sage">Signature Experiences</Badge>
            <h2 className="mt-2.5 font-display text-2xl font-bold text-[#242A27] sm:text-3xl">
              Featured travel experiences
            </h2>
            <p className="mt-1.5 text-sm text-[#5B6560] sm:text-base">
              Add memorable local workshops, scenic sails, and guided hikes straight to your trip.
            </p>
          </div>
          <Button
            variant="ghost"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/planner')}
          >
            Open Trip Planner
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_EXPERIENCES.map((exp) => (
            <Link
              key={exp.id}
              to={`/destinations/${exp.destinationSlug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6EAE4] bg-white p-3 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <SafeImage
                  src={exp.image}
                  alt={exp.title}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="outline" className="backdrop-blur-xs">
                    {exp.category}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-1 flex-col px-1.5 pt-3.5 pb-1.5">
                <p className="text-xs font-medium text-[#5B6560]">{exp.location}</p>
                <h3 className="mt-1 font-display text-base font-bold leading-snug text-[#242A27] group-hover:text-[#164E41]">
                  {exp.title}
                </h3>
                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-[#5B6560]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {exp.duration}
                  </span>
                  <span className="font-semibold text-[#242A27]">
                    From {formatCurrency(exp.price)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose Roamly */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-[#DCE9DF] bg-white p-8 shadow-xs sm:p-12">
          <div className="max-w-2xl">
            <Badge variant="sage">Why Choose Roamly</Badge>
            <h2 className="mt-3 font-display text-2xl font-bold text-[#242A27] sm:text-3xl">
              Designed for calm, intentional travel planning
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5B6560] sm:text-base">
              Everything you need to go from early inspiration to a well-paced daily itinerary—all
              in one serene workspace.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_ROAMLY.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#ECEFE9] bg-[#FAF9F6] p-5 transition-colors hover:border-[#DCE9DF] hover:bg-[#EDF4EE]/55"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-[#164E41]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#242A27]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5B6560]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="sage">Traveler Stories</Badge>
          <h2 className="mt-2.5 font-display text-2xl font-bold text-[#242A27] sm:text-3xl">
            Loved by modern explorers
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#5B6560] sm:text-base">
            Real stories from travelers who traded chaotic spreadsheets for Roamly.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-1 text-[#F49B55]">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#242A27]">“{item.quote}”</p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[#F0F2EE] pt-4">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-[#242A27]">{item.name}</p>
                  <p className="text-xs text-[#5B6560]">
                    {item.tripTitle} • {item.location}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-[#164E41] px-8 py-12 text-white shadow-xl sm:flex-row sm:items-center sm:px-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F49B55]">
              <ShieldCheck className="h-4 w-4" />
              Ready in minutes
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Start crafting your next unforgettable journey.
            </h2>
            <p className="mt-2 text-sm text-[#DCE9DF]/90">
              Create your free Roamly account or jump straight into the interactive Trip Planner.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="accent" size="lg" onClick={() => navigate('/planner')}>
              Create a Trip
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/10 text-white hover:border-white hover:bg-white hover:text-[#164E41]"
              onClick={() => navigate('/explore')}
            >
              Explore Places
            </Button>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
