import { useNavigate } from 'react-router-dom';
import { CalendarPlus, Compass, Heart, MapPin, Star, Trash2 } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState } from '@/components/ui/StateViews';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { formatCurrency } from '@/utils/format';

export function WishlistPage() {
  const { wishlistDestinations, removeFromWishlist } = useTravel();
  const { info } = useToast();
  const navigate = useNavigate();

  const handleRemove = (id: string, name: string) => {
    removeFromWishlist(id);
    info('Removed from wishlist', `${name} was removed from your saved places.`);
  };

  return (
    <MainLayout>
      <section className="border-b border-[#E6EAE4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="sage">
                <Heart className="h-3.5 w-3.5 fill-[#164E41]" />
                Saved Places
              </Badge>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-[#242A27] sm:text-4xl">
                Your Travel Wishlist
              </h1>
              <p className="mt-1.5 text-sm text-[#5B6560] sm:text-base">
                Keep track of dream destinations and turn any saved spot into a personalized trip.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Compass className="h-4 w-4" />}
              onClick={() => navigate('/explore')}
            >
              Discover More Places
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {wishlistDestinations.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-7 w-7" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any destination while exploring to save places for future trips."
            actionLabel="Explore Destinations"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlistDestinations.map((dest) => (
              <div
                key={dest.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E6EAE4] bg-white p-3.5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div
                  onClick={() => navigate(`/destinations/${dest.slug}`)}
                  className="relative h-52 cursor-pointer overflow-hidden rounded-2xl"
                >
                  <SafeImage
                    src={dest.heroImage}
                    alt={dest.name}
                    className="h-full w-full transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="outline" className="backdrop-blur-xs">
                      {dest.category}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-1 pt-4 pb-1">
                  <div className="flex items-center justify-between text-xs text-[#5B6560]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
                      {dest.country}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#242A27]">
                      <Star className="h-3.5 w-3.5 fill-[#F49B55] text-[#F49B55]" />
                      {dest.rating.toFixed(1)}
                    </span>
                  </div>

                  <h2 className="mt-1.5 font-display text-xl font-bold text-[#242A27]">
                    {dest.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-[#5B6560]">
                    {dest.tagline}
                  </p>
                  <p className="mt-3 text-xs text-[#5B6560]">
                    Best time: <span className="font-medium text-[#242A27]">{dest.bestTimeToVisit}</span> •{' '}
                    <span className="font-semibold text-[#164E41]">
                      {formatCurrency(dest.estimatedDailyBudget)}/day
                    </span>
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#F0F2EE] pt-4">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate(`/destinations/${dest.slug}`)}
                    >
                      View Details
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      title="Plan a trip here"
                      aria-label={`Plan a trip to ${dest.name}`}
                      onClick={() => navigate(`/planner?destination=${dest.id}`)}
                    >
                      <CalendarPlus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      title="Remove from wishlist"
                      aria-label={`Remove ${dest.name} from wishlist`}
                      onClick={() => handleRemove(dest.id, dest.name)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
