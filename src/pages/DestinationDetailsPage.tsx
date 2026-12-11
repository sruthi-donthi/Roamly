import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Coins,
  Compass,
  Heart,
  Languages,
  MapPin,
  Star,
  Sun,
  Wallet,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { SafeImage } from '@/components/ui/SafeImage';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/StateViews';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { formatCurrency } from '@/utils/format';

export function DestinationDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { getDestinationBySlug, isWishlisted, toggleWishlist } = useTravel();
  const { success, info } = useToast();

  const destination = slug ? getDestinationBySlug(slug) : undefined;
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  if (!destination) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            title="Destination not found"
            description="We could not locate that destination guide. Browse all Roamly destinations instead."
            actionLabel="Explore Destinations"
            onAction={() => navigate('/explore')}
          />
        </div>
      </MainLayout>
    );
  }

  const saved = isWishlisted(destination.id);
  const activePhoto = destination.gallery[activePhotoIndex] || destination.heroImage;

  const handleToggleWishlist = () => {
    const nowSaved = toggleWishlist(destination.id);
    if (nowSaved) {
      success('Saved to wishlist', `${destination.name} is now in your saved places.`);
    } else {
      info('Removed from wishlist', `${destination.name} was removed from saved places.`);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Actions */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B6560] transition-colors hover:text-[#164E41]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>

          <div className="flex items-center gap-2.5">
            <Button
              variant={saved ? 'secondary' : 'outline'}
              size="sm"
              leftIcon={<Heart className={`h-4 w-4 ${saved ? 'fill-[#164E41]' : ''}`} />}
              onClick={handleToggleWishlist}
            >
              {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<CalendarPlus className="h-4 w-4" />}
              onClick={() => navigate(`/planner?destination=${destination.id}`)}
            >
              Plan a Trip
            </Button>
          </div>
        </div>

        {/* Title Header */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="sage">{destination.category}</Badge>
            <Badge variant="outline">{destination.region}</Badge>
            <Badge variant="accent">{destination.budgetTier} Budget</Badge>
          </div>
          <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-3xl font-extrabold text-[#242A27] sm:text-4xl lg:text-5xl">
                {destination.name}
              </h1>
              <p className="mt-1.5 flex items-center gap-2 text-base text-[#5B6560]">
                <MapPin className="h-4 w-4 text-[#164E41]" />
                {destination.country} • {destination.tagline}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E6EAE4] bg-white px-4 py-2 text-sm shadow-2xs">
              <Star className="h-4 w-4 fill-[#F49B55] text-[#F49B55]" />
              <span className="font-bold text-[#242A27]">{destination.rating.toFixed(1)}</span>
              <span className="text-[#5B6560]">({destination.reviewCount} reviews)</span>
            </div>
          </div>
        </div>

        {/* Large Image Gallery */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative h-80 overflow-hidden rounded-3xl sm:h-[430px] lg:col-span-8">
            <SafeImage
              src={activePhoto}
              alt={`${destination.name} gallery view`}
              className="h-full w-full"
            />
          </div>

          <div className="grid grid-cols-4 gap-3 lg:col-span-4 lg:grid-cols-2 lg:grid-rows-2">
            {destination.gallery.slice(0, 4).map((photo, idx) => {
              const isSelected = idx === activePhotoIndex;
              return (
                <button
                  key={photo + idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${destination.name}`}
                  className={`relative h-24 overflow-hidden rounded-2xl border-2 transition-all sm:h-28 lg:h-full cursor-pointer ${
                    isSelected
                      ? 'border-[#164E41] ring-2 ring-[#164E41]/25'
                      : 'border-transparent opacity-85 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={photo}
                    alt={`${destination.name} thumbnail ${idx + 1}`}
                    className="h-full w-full"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content + Sidebar */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-10 lg:col-span-8">
            {/* Overview */}
            <section>
              <h2 className="font-display text-2xl font-bold text-[#242A27]">Overview</h2>
              <p className="mt-3 text-base leading-relaxed text-[#454E49]">
                {destination.description}
              </p>

              <div className="mt-6 rounded-3xl border border-[#DCE9DF] bg-[#EDF4EE]/60 p-6">
                <h3 className="font-display text-base font-bold text-[#164E41]">
                  Signature Highlights
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {destination.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm text-[#242A27]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#164E41] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Popular Attractions */}
            <section>
              <h2 className="font-display text-2xl font-bold text-[#242A27]">
                Popular attractions
              </h2>
              <p className="mt-1 text-sm text-[#5B6560]">
                Landmarks, natural wonders, and neighborhood icons worth prioritizing.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                {destination.attractions.map((attr) => (
                  <div
                    key={attr.id}
                    className="overflow-hidden rounded-2xl border border-[#E6EAE4] bg-white p-3 shadow-xs"
                  >
                    <div className="h-36 overflow-hidden rounded-xl">
                      <SafeImage src={attr.image} alt={attr.name} className="h-full w-full" />
                    </div>
                    <div className="px-1 pt-3 pb-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#164E41]">
                        {attr.category}
                      </span>
                      <h3 className="mt-1 font-display text-base font-bold text-[#242A27]">
                        {attr.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5B6560]">
                        {attr.summary}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-[#F0F2EE] pt-2.5 text-xs text-[#5B6560]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {attr.duration}
                        </span>
                        <span className="font-semibold text-[#242A27]">
                          {attr.estimatedCost === 0
                            ? 'Free'
                            : formatCurrency(attr.estimatedCost)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Things to Do */}
            <section>
              <h2 className="font-display text-2xl font-bold text-[#242A27]">
                Things to do in {destination.name}
              </h2>
              <p className="mt-1 text-sm text-[#5B6560]">
                A balanced morning-to-evening rhythm curated by local experts.
              </p>

              <div className="mt-5 space-y-4">
                {destination.thingsToDo.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6EAE4] bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Badge variant="sage">{activity.timeOfDay}</Badge>
                        <Badge variant="neutral">{activity.category}</Badge>
                        <span className="text-xs text-[#5B6560]">• {activity.duration}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#242A27]">
                        {activity.title}
                      </h3>
                      <p className="text-sm text-[#5B6560]">{activity.description}</p>
                    </div>
                    <div className="shrink-0 text-left sm:text-right">
                      <p className="text-xs text-[#5B6560]">Est. cost</p>
                      <p className="font-display text-lg font-bold text-[#164E41]">
                        {activity.estimatedCost === 0
                          ? 'Free'
                          : formatCurrency(activity.estimatedCost)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Plan & Budget Card */}
              <div className="rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-md">
                <div className="flex items-baseline justify-between border-b border-[#F0F2EE] pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#5B6560]">
                      Avg daily spend
                    </span>
                    <p className="mt-0.5 font-display text-3xl font-extrabold text-[#164E41]">
                      {formatCurrency(destination.estimatedDailyBudget)}
                      <span className="text-sm font-normal text-[#5B6560]"> / day</span>
                    </p>
                  </div>
                  <Badge variant="accent">{destination.budgetTier}</Badge>
                </div>

                {/* Estimated Travel Budget Tiers */}
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#242A27]">
                    <Wallet className="h-4 w-4 text-[#164E41]" />
                    Estimated 6-day trip budget
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-[#FAF9F6] p-2.5">
                      <p className="text-[11px] text-[#5B6560]">Saver</p>
                      <p className="mt-0.5 text-sm font-bold text-[#242A27]">
                        {formatCurrency(destination.estimatedTotalBudget.low)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#DCE9DF] bg-[#EDF4EE] p-2.5">
                      <p className="text-[11px] font-medium text-[#164E41]">Balanced</p>
                      <p className="mt-0.5 text-sm font-bold text-[#164E41]">
                        {formatCurrency(destination.estimatedTotalBudget.mid)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F6] p-2.5">
                      <p className="text-[11px] text-[#5B6560]">Luxury</p>
                      <p className="mt-0.5 text-sm font-bold text-[#242A27]">
                        {formatCurrency(destination.estimatedTotalBudget.high)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Practical Travel Info */}
                <div className="mt-6 space-y-3.5 border-t border-[#F0F2EE] pt-5 text-sm">
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#164E41]" />
                    <div>
                      <p className="text-xs text-[#5B6560]">Best time to visit</p>
                      <p className="font-medium text-[#242A27]">{destination.bestTimeToVisit}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#164E41]" />
                    <div>
                      <p className="text-xs text-[#5B6560]">Ideal duration</p>
                      <p className="font-medium text-[#242A27]">{destination.idealDuration}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#164E41]" />
                    <div>
                      <p className="text-xs text-[#5B6560]">Climate</p>
                      <p className="font-medium text-[#242A27]">{destination.climate}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Languages className="mt-0.5 h-4 w-4 shrink-0 text-[#164E41]" />
                    <div>
                      <p className="text-xs text-[#5B6560]">Language</p>
                      <p className="font-medium text-[#242A27]">{destination.language}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Coins className="mt-0.5 h-4 w-4 shrink-0 text-[#164E41]" />
                    <div>
                      <p className="text-xs text-[#5B6560]">Local currency</p>
                      <p className="font-medium text-[#242A27]">{destination.currency}</p>
                    </div>
                  </div>
                </div>

                {/* Primary CTAs */}
                <div className="mt-6 space-y-2.5">
                  <Button
                    size="lg"
                    className="w-full"
                    leftIcon={<CalendarPlus className="h-4 w-4" />}
                    onClick={() => navigate(`/planner?destination=${destination.id}`)}
                  >
                    Plan a Trip Here
                  </Button>
                  <Button
                    variant={saved ? 'secondary' : 'outline'}
                    size="md"
                    className="w-full"
                    leftIcon={<Heart className={`h-4 w-4 ${saved ? 'fill-[#164E41]' : ''}`} />}
                    onClick={handleToggleWishlist}
                  >
                    {saved ? 'Saved to Wishlist' : 'Add to Wishlist'}
                  </Button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </MainLayout>
  );
}
