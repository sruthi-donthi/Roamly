import { FeaturedExperience, Testimonial } from '@/types';

export const FEATURED_EXPERIENCES: FeaturedExperience[] = [
  {
    id: 'exp-1',
    title: 'Private Wooden Boat & Hidden Coves of Capri',
    location: 'Amalfi Coast, Italy',
    category: 'On the Water',
    duration: '6 hours',
    price: 185,
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1534445867742-43195f401b6c?auto=format&fit=crop&w=900&q=80',
    destinationSlug: 'amalfi-coast-italy',
  },
  {
    id: 'exp-2',
    title: 'Dawn Shrine Walk & Uji Tea Ceremony',
    location: 'Kyoto, Japan',
    category: 'Cultural Immersion',
    duration: '4 hours',
    price: 92,
    rating: 4.95,
    image:
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=80',
    destinationSlug: 'kyoto-japan',
  },
  {
    id: 'exp-3',
    title: 'Market-to-Table Oaxacan Mole Workshop',
    location: 'Oaxaca City, Mexico',
    category: 'Culinary Craft',
    duration: '3.5 hours',
    price: 64,
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=80',
    destinationSlug: 'oaxaca-mexico',
  },
  {
    id: 'exp-4',
    title: 'Glacier Ridge Hike & Alpine Chalet Lunch',
    location: 'Lauterbrunnen, Switzerland',
    category: 'Alpine Trails',
    duration: '5 hours',
    price: 140,
    rating: 4.88,
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
    destinationSlug: 'lauterbrunnen-switzerland',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Elena Vance',
    location: 'San Francisco, USA',
    tripTitle: '7 Days in Kyoto & Uji',
    quote:
      'Roamly turned 40 scattered bookmarks into a calm, day-by-day itinerary. Having realistic budgets and morning-to-evening pacing made every single day effortless.',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80',
    rating: 5,
  },
  {
    id: 'test-2',
    name: 'Marcus Lindqvist',
    location: 'Stockholm, Sweden',
    tripTitle: 'Amalfi & Ravello Escape',
    quote:
      'Most trip planners feel like spreadsheets. Roamly actually feels inspiring—we saved coastal towns to our wishlist, built our 5-day route in minutes, and stuck to our budget.',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80',
    rating: 5,
  },
  {
    id: 'test-3',
    name: 'Priya Nair',
    location: 'London, UK',
    tripTitle: 'Oaxaca Culinary Week',
    quote:
      'From finding the best shoulder-season window to organizing cooking classes and day trips by day, Roamly made planning our group trip genuinely enjoyable.',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80',
    rating: 5,
  },
];
