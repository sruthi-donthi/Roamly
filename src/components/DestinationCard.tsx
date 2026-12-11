import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MapPin, Star, Sparkles } from 'lucide-react';
import { Destination } from '@/types';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { SafeImage } from './ui/SafeImage';
import { Badge } from './ui/Badge';
import { formatCurrency } from '@/utils/format';

interface DestinationCardProps {
  destination: Destination;
  showTrendingBadge?: boolean;
}

export function DestinationCard({ destination, showTrendingBadge = true }: DestinationCardProps) {
  const { isWishlisted, toggleWishlist } = useTravel();
  const { success, info } = useToast();
  const saved = isWishlisted(destination.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleWishlist(destination.id);
    if (nowSaved) {
      success('Saved to wishlist', `${destination.name} added to your favourites.`);
    } else {
      info('Removed from wishlist', `${destination.name} removed from your favourites.`);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6EAE4] bg-white p-3 shadow-xs transition-shadow duration-300 hover:shadow-lg"
    >
      <Link
        to={`/destinations/${destination.slug}`}
        className="flex flex-1 flex-col focus:outline-none"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
          <SafeImage
            src={destination.heroImage}
            alt={`${destination.name}, ${destination.country}`}
            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"
          />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <Badge variant="outline" className="backdrop-blur-xs shadow-xs">
              {destination.category}
            </Badge>
            {showTrendingBadge && destination.isTrending && (
              <Badge variant="accent" className="shadow-xs">
                <Sparkles className="h-3 w-3" />
                Trending
              </Badge>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlistClick}
            aria-label={
              saved
                ? `Remove ${destination.name} from wishlist`
                : `Save ${destination.name} to wishlist`
            }
            className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer shadow-xs ${
              saved
                ? 'bg-[#164E41] text-white'
                : 'bg-white/90 text-[#242A27] hover:bg-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        <div className="flex flex-1 flex-col px-1.5 pt-3.5 pb-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5B6560]">
            <span className="inline-flex items-center gap-1 font-medium">
              <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
              {destination.country}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#242A27]">
              <Star className="h-3.5 w-3.5 fill-[#F49B55] text-[#F49B55]" />
              {destination.rating.toFixed(1)}
              <span className="font-normal text-[#8A948E]">({destination.reviewCount})</span>
            </span>
          </div>

          <h3 className="mt-1.5 font-display text-lg font-bold text-[#242A27] transition-colors group-hover:text-[#164E41]">
            {destination.name}
          </h3>

          <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-[#5B6560]">
            {destination.tagline}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-[#F0F2EE] pt-3">
            <div>
              <span className="text-sm font-bold text-[#242A27]">
                {formatCurrency(destination.estimatedDailyBudget)}
              </span>
              <span className="text-xs text-[#5B6560]"> / day avg</span>
            </div>
            <Badge variant={destination.budgetTier === 'Luxury' ? 'neutral' : 'sage'}>
              {destination.budgetTier}
            </Badge>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
