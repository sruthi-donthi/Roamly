import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { DESTINATIONS } from '@/data/destinations';
import { SEED_TRIPS, SEED_WISHLIST_IDS } from '@/data/seedTrips';
import { readStorage, writeStorage } from '@/services/storage';
import {
  Destination,
  ItineraryActivity,
  ItineraryDay,
  Trip,
  TripStatus,
} from '@/types';
import { addDaysToDate, generateId, getTripDurationDays } from '@/utils/format';

const TRIPS_STORAGE_KEY = 'roamly_trips_v1';
const WISHLIST_STORAGE_KEY = 'roamly_wishlist_v1';

export interface CreateTripInput {
  title: string;
  destinationId: string;
  startDate: string;
  endDate: string;
  travellers: number;
  budget: number;
  notes?: string;
}

interface TravelContextValue {
  destinations: Destination[];
  trips: Trip[];
  wishlistIds: string[];
  wishlistDestinations: Destination[];
  isWishlisted: (destinationId: string) => boolean;
  toggleWishlist: (destinationId: string) => boolean;
  removeFromWishlist: (destinationId: string) => void;
  getDestinationBySlug: (slug: string) => Destination | undefined;
  getDestinationById: (id: string) => Destination | undefined;
  getTripById: (id: string) => Trip | undefined;
  createTrip: (input: CreateTripInput) => Trip;
  updateTrip: (tripId: string, updates: Partial<Omit<Trip, 'id' | 'createdAt'>>) => void;
  deleteTrip: (tripId: string) => void;
  toggleTripStatus: (tripId: string) => TripStatus;
  updateDayTitle: (tripId: string, dayNumber: number, title: string) => void;
  addActivity: (tripId: string, dayNumber: number, activity: Omit<ItineraryActivity, 'id'>) => void;
  updateActivity: (
    tripId: string,
    dayNumber: number,
    activityId: string,
    updates: Partial<Omit<ItineraryActivity, 'id'>>
  ) => void;
  deleteActivity: (tripId: string, dayNumber: number, activityId: string) => void;
}

export const TravelContext = createContext<TravelContextValue | undefined>(undefined);

function buildInitialDays(
  destination: Destination | undefined,
  startDate: string,
  endDate: string
): ItineraryDay[] {
  const totalDays = getTripDurationDays(startDate, endDate);
  const days: ItineraryDay[] = [];

  for (let i = 0; i < totalDays; i++) {
    const dayNumber = i + 1;
    const date = addDaysToDate(startDate, i);
    const suggested = destination?.thingsToDo[i % (destination.thingsToDo.length || 1)];

    days.push({
      dayNumber,
      date,
      title:
        dayNumber === 1
          ? `Arrival in ${destination?.name || 'Destination'}`
          : dayNumber === totalDays
          ? 'Leisure & Departure'
          : `Exploring ${destination?.name || 'Highlights'}`,
      activities:
        dayNumber === 1 && suggested
          ? [
              {
                id: generateId('act'),
                time: '10:00',
                title: suggested.title,
                category: suggested.category,
                location: destination?.name || 'City Center',
                cost: suggested.estimatedCost,
                notes: suggested.description,
              },
            ]
          : [],
    });
  }

  return days;
}

export function TravelProvider({ children }: { children: React.ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>(() =>
    readStorage<Trip[]>(TRIPS_STORAGE_KEY, SEED_TRIPS)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(WISHLIST_STORAGE_KEY, SEED_WISHLIST_IDS)
  );

  useEffect(() => {
    writeStorage(TRIPS_STORAGE_KEY, trips);
  }, [trips]);

  useEffect(() => {
    writeStorage(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  const isWishlisted = useCallback(
    (destinationId: string) => wishlistIds.includes(destinationId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (destinationId: string) => {
      const currentlySaved = wishlistIds.includes(destinationId);
      setWishlistIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== destinationId) : [...prev, destinationId]
      );
      return !currentlySaved;
    },
    [wishlistIds]
  );

  const removeFromWishlist = useCallback((destinationId: string) => {
    setWishlistIds((prev) => prev.filter((id) => id !== destinationId));
  }, []);

  const wishlistDestinations = useMemo(
    () => DESTINATIONS.filter((dest) => wishlistIds.includes(dest.id)),
    [wishlistIds]
  );

  const getDestinationBySlug = useCallback(
    (slug: string) => DESTINATIONS.find((dest) => dest.slug === slug),
    []
  );

  const getDestinationById = useCallback(
    (id: string) => DESTINATIONS.find((dest) => dest.id === id),
    []
  );

  const getTripById = useCallback(
    (id: string) => trips.find((trip) => trip.id === id),
    [trips]
  );

  const createTrip = useCallback((input: CreateTripInput): Trip => {
    const dest = DESTINATIONS.find((d) => d.id === input.destinationId);
    const now = new Date().toISOString();
    const isPast = new Date(input.endDate) < new Date(new Date().toISOString().slice(0, 10));

    const newTrip: Trip = {
      id: generateId('trip'),
      title: input.title.trim() || `${dest?.name || 'Custom'} Getaway`,
      destinationId: input.destinationId,
      destinationName: dest?.name || 'Custom Destination',
      country: dest?.country || 'Global',
      coverImage:
        dest?.heroImage ||
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      startDate: input.startDate,
      endDate: input.endDate,
      travellers: input.travellers,
      budget: input.budget,
      status: isPast ? 'completed' : 'upcoming',
      notes: input.notes?.trim() || '',
      days: buildInitialDays(dest, input.startDate, input.endDate),
      createdAt: now,
      updatedAt: now,
    };

    setTrips((prev) => [newTrip, ...prev]);
    return newTrip;
  }, []);

  const updateTrip = useCallback(
    (tripId: string, updates: Partial<Omit<Trip, 'id' | 'createdAt'>>) => {
      setTrips((prev) =>
        prev.map((trip) => {
          if (trip.id !== tripId) return trip;

          let updatedDays = updates.days ?? trip.days;
          const nextStart = updates.startDate ?? trip.startDate;
          const nextEnd = updates.endDate ?? trip.endDate;

          if (updates.startDate || updates.endDate) {
            const neededCount = getTripDurationDays(nextStart, nextEnd);
            const resized: ItineraryDay[] = [];
            for (let i = 0; i < neededCount; i++) {
              const existingDay = updatedDays[i];
              resized.push({
                dayNumber: i + 1,
                date: addDaysToDate(nextStart, i),
                title: existingDay?.title || `Day ${i + 1}`,
                activities: existingDay?.activities || [],
              });
            }
            updatedDays = resized;
          }

          let nextDestMeta = {};
          if (updates.destinationId && updates.destinationId !== trip.destinationId) {
            const dest = DESTINATIONS.find((d) => d.id === updates.destinationId);
            if (dest) {
              nextDestMeta = {
                destinationName: dest.name,
                country: dest.country,
                coverImage: dest.heroImage,
              };
            }
          }

          return {
            ...trip,
            ...updates,
            ...nextDestMeta,
            days: updatedDays,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    []
  );

  const deleteTrip = useCallback((tripId: string) => {
    setTrips((prev) => prev.filter((trip) => trip.id !== tripId));
  }, []);

  const toggleTripStatus = useCallback(
    (tripId: string): TripStatus => {
      let nextStatus: TripStatus = 'upcoming';
      setTrips((prev) =>
        prev.map((trip) => {
          if (trip.id !== tripId) return trip;
          nextStatus = trip.status === 'upcoming' ? 'completed' : 'upcoming';
          return { ...trip, status: nextStatus, updatedAt: new Date().toISOString() };
        })
      );
      return nextStatus;
    },
    []
  );

  const updateDayTitle = useCallback((tripId: string, dayNumber: number, title: string) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        return {
          ...trip,
          updatedAt: new Date().toISOString(),
          days: trip.days.map((day) =>
            day.dayNumber === dayNumber ? { ...day, title } : day
          ),
        };
      })
    );
  }, []);

  const addActivity = useCallback(
    (tripId: string, dayNumber: number, activity: Omit<ItineraryActivity, 'id'>) => {
      const newActivity: ItineraryActivity = {
        ...activity,
        id: generateId('act'),
      };
      setTrips((prev) =>
        prev.map((trip) => {
          if (trip.id !== tripId) return trip;
          return {
            ...trip,
            updatedAt: new Date().toISOString(),
            days: trip.days.map((day) =>
              day.dayNumber === dayNumber
                ? {
                    ...day,
                    activities: [...day.activities, newActivity].sort((a, b) =>
                      a.time.localeCompare(b.time)
                    ),
                  }
                : day
            ),
          };
        })
      );
    },
    []
  );

  const updateActivity = useCallback(
    (
      tripId: string,
      dayNumber: number,
      activityId: string,
      updates: Partial<Omit<ItineraryActivity, 'id'>>
    ) => {
      setTrips((prev) =>
        prev.map((trip) => {
          if (trip.id !== tripId) return trip;
          return {
            ...trip,
            updatedAt: new Date().toISOString(),
            days: trip.days.map((day) =>
              day.dayNumber === dayNumber
                ? {
                    ...day,
                    activities: day.activities
                      .map((act) => (act.id === activityId ? { ...act, ...updates } : act))
                      .sort((a, b) => a.time.localeCompare(b.time)),
                  }
                : day
            ),
          };
        })
      );
    },
    []
  );

  const deleteActivity = useCallback((tripId: string, dayNumber: number, activityId: string) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        return {
          ...trip,
          updatedAt: new Date().toISOString(),
          days: trip.days.map((day) =>
            day.dayNumber === dayNumber
              ? {
                  ...day,
                  activities: day.activities.filter((act) => act.id !== activityId),
                }
              : day
          ),
        };
      })
    );
  }, []);

  return (
    <TravelContext.Provider
      value={{
        destinations: DESTINATIONS,
        trips,
        wishlistIds,
        wishlistDestinations,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        getDestinationBySlug,
        getDestinationById,
        getTripById,
        createTrip,
        updateTrip,
        deleteTrip,
        toggleTripStatus,
        updateDayTitle,
        addActivity,
        updateActivity,
        deleteActivity,
      }}
    >
      {children}
    </TravelContext.Provider>
  );
}
