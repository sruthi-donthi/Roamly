export type DestinationCategory =
  | 'Coastal'
  | 'Alpine'
  | 'Cultural'
  | 'Culinary'
  | 'Island'
  | 'Urban'
  | 'Wellness';

export type BudgetTier = 'Budget' | 'Moderate' | 'Luxury';

export type ActivityCategory =
  | 'Sightseeing'
  | 'Dining'
  | 'Nature'
  | 'Culture'
  | 'Stay'
  | 'Transit'
  | 'Leisure';

export interface Attraction {
  id: string;
  name: string;
  category: string;
  duration: string;
  summary: string;
  estimatedCost: number;
  image: string;
}

export interface ActivitySuggestion {
  id: string;
  title: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  duration: string;
  category: ActivityCategory;
  description: string;
  estimatedCost: number;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: string;
  tagline: string;
  description: string;
  category: DestinationCategory;
  budgetTier: BudgetTier;
  estimatedDailyBudget: number;
  estimatedTotalBudget: {
    low: number;
    mid: number;
    high: number;
  };
  rating: number;
  reviewCount: number;
  bestTimeToVisit: string;
  idealDuration: string;
  language: string;
  currency: string;
  climate: string;
  isPopular: boolean;
  isTrending: boolean;
  heroImage: string;
  gallery: string[];
  highlights: string[];
  attractions: Attraction[];
  thingsToDo: ActivitySuggestion[];
}

export interface FeaturedExperience {
  id: string;
  title: string;
  location: string;
  category: string;
  duration: string;
  price: number;
  rating: number;
  image: string;
  destinationSlug: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  tripTitle: string;
  quote: string;
  avatar: string;
  rating: number;
}

export interface ItineraryActivity {
  id: string;
  time: string;
  title: string;
  category: ActivityCategory;
  location: string;
  cost: number;
  notes: string;
}

export interface ItineraryDay {
  dayNumber: number;
  date: string;
  title: string;
  activities: ItineraryActivity[];
}

export type TripStatus = 'upcoming' | 'completed';

export interface Trip {
  id: string;
  title: string;
  destinationId: string;
  destinationName: string;
  country: string;
  coverImage: string;
  startDate: string;
  endDate: string;
  travellers: number;
  budget: number;
  status: TripStatus;
  notes: string;
  days: ItineraryDay[];
  createdAt: string;
  updatedAt: string;
}

export interface TravelPreferences {
  travelStyles: string[];
  preferredBudget: BudgetTier;
  currency: 'USD' | 'EUR' | 'GBP';
  pace: 'Relaxed' | 'Balanced' | 'Fast-paced';
  notifications: {
    tripReminders: boolean;
    destinationDrops: boolean;
    weeklyDigest: boolean;
  };
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  homeCity: string;
  bio: string;
  avatar: string;
  memberSince: string;
  preferences: TravelPreferences;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
