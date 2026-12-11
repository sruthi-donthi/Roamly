import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { MainLayout } from '@/layouts/MainLayout';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState } from '@/components/ui/StateViews';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { ActivityCategory, ItineraryActivity } from '@/types';
import { formatCurrency, formatDate, formatDateRange, getTripDurationDays } from '@/utils/format';
import { validateDateRange, validateRequired } from '@/utils/validation';

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Sightseeing',
  'Dining',
  'Nature',
  'Culture',
  'Stay',
  'Transit',
  'Leisure',
];

const CHART_COLORS = ['#164E41', '#F49B55', '#3C7A68', '#8BB59B', '#D97B38', '#5B6560', '#A4C4B0'];

interface ActivityFormState {
  time: string;
  title: string;
  category: ActivityCategory;
  location: string;
  cost: string;
  notes: string;
}

const EMPTY_ACTIVITY_FORM: ActivityFormState = {
  time: '09:30',
  title: '',
  category: 'Sightseeing',
  location: '',
  cost: '0',
  notes: '',
};

export function TripPlannerPage() {
  const { tripId } = useParams<{ tripId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    destinations,
    trips,
    getTripById,
    getDestinationById,
    createTrip,
    updateTrip,
    updateDayTitle,
    addActivity,
    updateActivity,
    deleteActivity,
  } = useTravel();
  const { success, error: toastError } = useToast();

  const existingTrip = tripId ? getTripById(tripId) : undefined;
  const preselectedDestId = searchParams.get('destination') || destinations[0]?.id || '';

  // Create Trip Form State
  const [createTitle, setCreateTitle] = useState('');
  const [createDestId, setCreateDestId] = useState(preselectedDestId);
  const [createStart, setCreateStart] = useState('2027-05-14');
  const [createEnd, setCreateEnd] = useState('2027-05-18');
  const [createTravellers, setCreateTravellers] = useState(2);
  const [createBudget, setCreateBudget] = useState('2200');
  const [createNotes, setCreateNotes] = useState('');
  const [createErrors, setCreateErrors] = useState<{
    title?: string | null;
    dates?: string | null;
    budget?: string | null;
  }>({});

  // Active Day & Editing States
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [editingDayTitle, setEditingDayTitle] = useState(false);
  const [dayTitleDraft, setDayTitleDraft] = useState('');

  // Activity Modal
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [activityForm, setActivityForm] = useState<ActivityFormState>(EMPTY_ACTIVITY_FORM);
  const [activityError, setActivityError] = useState<string | null>(null);

  // Edit Trip Metadata Modal
  const [editTripModalOpen, setEditTripModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editTravellers, setEditTravellers] = useState(2);
  const [editBudget, setEditBudget] = useState('0');
  const [editNotes, setEditNotes] = useState('');

  // Auto-fill title & suggested budget when destination changes in Create mode
  useEffect(() => {
    if (!existingTrip && createDestId) {
      const dest = getDestinationById(createDestId);
      if (dest) {
        setCreateTitle((prev) => (prev ? prev : `${dest.name} Escape`));
        const days = getTripDurationDays(createStart, createEnd);
        const suggested = Math.round(dest.estimatedDailyBudget * days * (createTravellers * 0.75));
        setCreateBudget(String(suggested));
      }
    }
  }, [createDestId, createStart, createEnd, createTravellers, existingTrip, getDestinationById]);

  useEffect(() => {
    setSelectedDayNum(1);
    setEditingDayTitle(false);
  }, [tripId]);

  const activeDestination = existingTrip
    ? getDestinationById(existingTrip.destinationId)
    : getDestinationById(createDestId);

  const activeDay = useMemo(() => {
    if (!existingTrip) return undefined;
    return (
      existingTrip.days.find((d) => d.dayNumber === selectedDayNum) || existingTrip.days[0]
    );
  }, [existingTrip, selectedDayNum]);

  const budgetAnalytics = useMemo(() => {
    if (!existingTrip) return { plannedSpend: 0, byCategory: [] as { name: string; value: number }[] };
    const map = new Map<string, number>();
    let total = 0;

    existingTrip.days.forEach((day) => {
      day.activities.forEach((act) => {
        total += act.cost || 0;
        map.set(act.category, (map.get(act.category) || 0) + (act.cost || 0));
      });
    });

    const byCategory = Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((entry) => entry.value > 0);

    return { plannedSpend: total, byCategory };
  }, [existingTrip]);

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    const titleErr = validateRequired(createTitle, 'Trip title');
    const dateErr = validateDateRange(createStart, createEnd);
    const parsedBudget = Number(createBudget);
    const budgetErr =
      Number.isNaN(parsedBudget) || parsedBudget <= 0
        ? 'Enter a valid trip budget.'
        : null;

    if (titleErr || dateErr || budgetErr) {
      setCreateErrors({ title: titleErr, dates: dateErr, budget: budgetErr });
      toastError('Check trip details', 'Please fix the highlighted fields.');
      return;
    }

    setCreateErrors({});
    const created = createTrip({
      title: createTitle,
      destinationId: createDestId,
      startDate: createStart,
      endDate: createEnd,
      travellers: createTravellers,
      budget: parsedBudget,
      notes: createNotes,
    });
    success('Trip created!', `${created.title} is ready for your daily itinerary.`);
    navigate(`/planner/${created.id}`);
  };

  const openAddActivityModal = () => {
    setEditingActivityId(null);
    setActivityForm({
      ...EMPTY_ACTIVITY_FORM,
      location: existingTrip?.destinationName || '',
    });
    setActivityError(null);
    setActivityModalOpen(true);
  };

  const openEditActivityModal = (activity: ItineraryActivity) => {
    setEditingActivityId(activity.id);
    setActivityForm({
      time: activity.time,
      title: activity.title,
      category: activity.category,
      location: activity.location,
      cost: String(activity.cost),
      notes: activity.notes,
    });
    setActivityError(null);
    setActivityModalOpen(true);
  };

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingTrip || !activeDay) return;

    if (!activityForm.title.trim()) {
      setActivityError('Activity title is required.');
      return;
    }
    const costNum = Math.max(0, Number(activityForm.cost) || 0);

    if (editingActivityId) {
      updateActivity(existingTrip.id, activeDay.dayNumber, editingActivityId, {
        time: activityForm.time,
        title: activityForm.title.trim(),
        category: activityForm.category,
        location: activityForm.location.trim() || existingTrip.destinationName,
        cost: costNum,
        notes: activityForm.notes.trim(),
      });
      success('Activity updated', 'Your daily schedule has been updated.');
    } else {
      addActivity(existingTrip.id, activeDay.dayNumber, {
        time: activityForm.time,
        title: activityForm.title.trim(),
        category: activityForm.category,
        location: activityForm.location.trim() || existingTrip.destinationName,
        cost: costNum,
        notes: activityForm.notes.trim(),
      });
      success('Activity added', `Added to Day ${activeDay.dayNumber}.`);
    }

    setActivityModalOpen(false);
  };

  const handleQuickAddSuggestion = (suggestionTitle: string, category: ActivityCategory, cost: number, notes: string, timeOfDay: string) => {
    if (!existingTrip || !activeDay) return;
    const defaultTime =
      timeOfDay === 'Morning' ? '09:00' : timeOfDay === 'Afternoon' ? '14:00' : '19:00';
    addActivity(existingTrip.id, activeDay.dayNumber, {
      time: defaultTime,
      title: suggestionTitle,
      category,
      location: existingTrip.destinationName,
      cost,
      notes,
    });
    success('Added from curated guide', `${suggestionTitle} added to Day ${activeDay.dayNumber}.`);
  };

  const openEditTripModal = () => {
    if (!existingTrip) return;
    setEditTitle(existingTrip.title);
    setEditStart(existingTrip.startDate);
    setEditEnd(existingTrip.endDate);
    setEditTravellers(existingTrip.travellers);
    setEditBudget(String(existingTrip.budget));
    setEditNotes(existingTrip.notes);
    setEditTripModalOpen(true);
  };

  const handleSaveTripMetadata = (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingTrip) return;
    const dateErr = validateDateRange(editStart, editEnd);
    if (!editTitle.trim() || dateErr) {
      toastError('Invalid trip details', dateErr || 'Trip title is required.');
      return;
    }
    updateTrip(existingTrip.id, {
      title: editTitle.trim(),
      startDate: editStart,
      endDate: editEnd,
      travellers: Math.max(1, editTravellers),
      budget: Math.max(100, Number(editBudget) || existingTrip.budget),
      notes: editNotes.trim(),
    });
    setEditTripModalOpen(false);
    success('Trip details saved', 'Your itinerary dates and budget have been updated.');
  };

  // Mode 1: Create New Trip (when /planner has no :tripId)
  if (!tripId) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="sage">Trip Planner</Badge>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-[#242A27] sm:text-4xl">
                Create a new trip
              </h1>
              <p className="mt-1.5 text-sm text-[#5B6560] sm:text-base">
                Choose your destination, dates, travellers, and budget—then organize every day.
              </p>
            </div>
            {trips.length > 0 && (
              <Link to="/my-trips">
                <Button variant="outline" size="sm">
                  View My Trips ({trips.length})
                </Button>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateTrip}
              className="space-y-5 rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
              noValidate
            >
              <Input
                label="Trip title"
                value={createTitle}
                onChange={(e) => {
                  setCreateTitle(e.target.value);
                  if (createErrors.title) setCreateErrors((p) => ({ ...p, title: null }));
                }}
                placeholder="e.g., Autumn in Kyoto"
                error={createErrors.title}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="trip-destination"
                  className="block text-sm font-medium text-[#242A27]"
                >
                  Destination
                </label>
                <select
                  id="trip-destination"
                  value={createDestId}
                  onChange={(e) => {
                    setCreateDestId(e.target.value);
                    const nextDest = getDestinationById(e.target.value);
                    if (nextDest) setCreateTitle(`${nextDest.name} Escape`);
                  }}
                  className="h-11 w-full rounded-xl border border-[#DCE1DA] bg-white px-3.5 text-sm text-[#242A27] focus:border-[#164E41] focus:outline-none focus:ring-2 focus:ring-[#164E41]/20 cursor-pointer"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}, {d.country} ({d.budgetTier} • ~{formatCurrency(d.estimatedDailyBudget)}/day)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Start date"
                  type="date"
                  value={createStart}
                  onChange={(e) => {
                    setCreateStart(e.target.value);
                    if (createErrors.dates) setCreateErrors((p) => ({ ...p, dates: null }));
                  }}
                />
                <Input
                  label="End date"
                  type="date"
                  min={createStart}
                  value={createEnd}
                  onChange={(e) => {
                    setCreateEnd(e.target.value);
                    if (createErrors.dates) setCreateErrors((p) => ({ ...p, dates: null }));
                  }}
                  error={createErrors.dates}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Number of travellers"
                  type="number"
                  min={1}
                  max={20}
                  value={createTravellers}
                  onChange={(e) =>
                    setCreateTravellers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                  }
                />
                <Input
                  label="Total budget (USD)"
                  type="number"
                  min={100}
                  step={50}
                  value={createBudget}
                  onChange={(e) => {
                    setCreateBudget(e.target.value);
                    if (createErrors.budget) setCreateErrors((p) => ({ ...p, budget: null }));
                  }}
                  error={createErrors.budget}
                />
              </div>

              <Textarea
                label="Trip notes (optional)"
                rows={3}
                value={createNotes}
                onChange={(e) => setCreateNotes(e.target.value)}
                placeholder="Neighborhoods to stay in, dietary preferences, or bucket-list sights..."
              />

              <Button type="submit" size="lg" className="w-full" leftIcon={<Plus className="h-4 w-4" />}>
                Create Trip & Build Itinerary
              </Button>
            </form>

            {/* Preview & Existing Trips */}
            <div className="space-y-6 lg:col-span-5">
              {activeDestination && (
                <div className="overflow-hidden rounded-3xl border border-[#E6EAE4] bg-white p-4 shadow-xs">
                  <div className="relative h-48 overflow-hidden rounded-2xl">
                    <SafeImage
                      src={activeDestination.heroImage}
                      alt={activeDestination.name}
                      className="h-full w-full"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge variant="outline" className="backdrop-blur-xs">
                        {activeDestination.category}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-4 px-1">
                    <p className="text-xs font-medium text-[#5B6560]">
                      {activeDestination.country} • Best time: {activeDestination.bestTimeToVisit}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#242A27]">
                      {activeDestination.name}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#5B6560]">{activeDestination.tagline}</p>
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-[#EDF4EE] px-3.5 py-2.5 text-xs font-medium text-[#164E41]">
                      <span>Duration: {getTripDurationDays(createStart, createEnd)} days</span>
                      <span>
                        Avg {formatCurrency(activeDestination.estimatedDailyBudget)}/day
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {trips.length > 0 && (
                <div className="rounded-3xl border border-[#E6EAE4] bg-white p-5 shadow-xs">
                  <h3 className="font-display text-base font-bold text-[#242A27]">
                    Jump into an existing itinerary
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {trips.slice(0, 3).map((t) => (
                      <Link
                        key={t.id}
                        to={`/planner/${t.id}`}
                        className="flex items-center justify-between rounded-2xl border border-[#F0F2EE] p-2.5 transition-colors hover:border-[#164E41]/40 hover:bg-[#FAF9F6]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={t.coverImage}
                            alt={t.title}
                            className="h-11 w-11 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#242A27]">
                              {t.title}
                            </p>
                            <p className="text-xs text-[#5B6560]">
                              {t.days.length} days • {t.destinationName}
                            </p>
                          </div>
                        </div>
                        <Badge variant={t.status === 'upcoming' ? 'sage' : 'neutral'}>
                          Open
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Mode 2: Trip ID requested but not found
  if (!existingTrip) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            title="Trip not found"
            description="This itinerary may have been deleted or moved. View your saved trips or start a new one."
            actionLabel="Go to My Trips"
            onAction={() => navigate('/my-trips')}
          />
        </div>
      </MainLayout>
    );
  }

  const budgetPercent = Math.min(
    100,
    Math.round((budgetAnalytics.plannedSpend / Math.max(1, existingTrip.budget)) * 100)
  );
  const overBudget = budgetAnalytics.plannedSpend > existingTrip.budget;

  return (
    <MainLayout>
      {/* Trip Hero Header */}
      <section className="border-b border-[#E6EAE4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-2xl">
                <SafeImage
                  src={existingTrip.coverImage}
                  alt={existingTrip.title}
                  className="h-full w-full"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={existingTrip.status === 'upcoming' ? 'sage' : 'neutral'}>
                    {existingTrip.status === 'upcoming' ? 'Upcoming Trip' : 'Completed'}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5B6560]">
                    <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
                    {existingTrip.destinationName}, {existingTrip.country}
                  </span>
                </div>
                <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#242A27] sm:text-3xl">
                  {existingTrip.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#5B6560] sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[#164E41]" />
                    {formatDateRange(existingTrip.startDate, existingTrip.endDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#164E41]" />
                    {existingTrip.travellers}{' '}
                    {existingTrip.travellers === 1 ? 'traveller' : 'travellers'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wallet className="h-4 w-4 text-[#164E41]" />
                    Budget: {formatCurrency(existingTrip.budget)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Edit3 className="h-4 w-4" />}
                onClick={openEditTripModal}
              >
                Edit Trip Details
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={openAddActivityModal}
              >
                Add Activity
              </Button>
            </div>
          </div>

          {existingTrip.notes && (
            <p className="mt-4 rounded-2xl bg-[#FAF9F6] px-4 py-3 text-sm text-[#5B6560]">
              <span className="font-semibold text-[#242A27]">Trip notes: </span>
              {existingTrip.notes}
            </p>
          )}
        </div>
      </section>

      {/* Main Itinerary Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Day Tabs & Timeline */}
          <div className="space-y-6 lg:col-span-8">
            {/* Day Selector Tabs */}
            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {existingTrip.days.map((day) => {
                const isActive = day.dayNumber === activeDay?.dayNumber;
                return (
                  <button
                    key={day.dayNumber}
                    type="button"
                    onClick={() => {
                      setSelectedDayNum(day.dayNumber);
                      setEditingDayTitle(false);
                    }}
                    className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#164E41] bg-[#164E41] text-white shadow-sm'
                        : 'border-[#E6EAE4] bg-white text-[#242A27] hover:border-[#164E41]/40'
                    }`}
                  >
                    <p className="text-xs font-bold uppercase tracking-wider opacity-85">
                      Day {day.dayNumber}
                    </p>
                    <p className="mt-0.5 text-xs opacity-90">{formatDate(day.date)}</p>
                    <p className="mt-1 text-[11px] opacity-75">
                      {day.activities.length}{' '}
                      {day.activities.length === 1 ? 'activity' : 'activities'}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Day Panel */}
            {activeDay && (
              <div className="rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F2EE] pb-4">
                  <div className="flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#164E41]">
                      Day {activeDay.dayNumber} • {formatDate(activeDay.date)}
                    </span>

                    {editingDayTitle ? (
                      <div className="mt-1.5 flex items-center gap-2">
                        <input
                          type="text"
                          value={dayTitleDraft}
                          onChange={(e) => setDayTitleDraft(e.target.value)}
                          className="h-9 flex-1 rounded-xl border border-[#164E41] px-3 text-base font-bold text-[#242A27] focus:outline-none"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          onClick={() => {
                            if (dayTitleDraft.trim()) {
                              updateDayTitle(
                                existingTrip.id,
                                activeDay.dayNumber,
                                dayTitleDraft.trim()
                              );
                            }
                            setEditingDayTitle(false);
                          }}
                          leftIcon={<Check className="h-3.5 w-3.5" />}
                        >
                          Save
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-1 flex items-center gap-2">
                        <h2 className="font-display text-xl font-bold text-[#242A27]">
                          {activeDay.title}
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            setDayTitleDraft(activeDay.title);
                            setEditingDayTitle(true);
                          }}
                          aria-label="Edit day title"
                          className="rounded-lg p-1 text-[#8A948E] hover:bg-[#FAF9F6] hover:text-[#164E41] cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={openAddActivityModal}
                  >
                    Add Activity
                  </Button>
                </div>

                {/* Activities List */}
                <div className="mt-6">
                  {activeDay.activities.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#D3DCD5] bg-[#FAF9F6] px-6 py-10 text-center">
                      <p className="font-display text-base font-semibold text-[#242A27]">
                        No activities planned for Day {activeDay.dayNumber} yet
                      </p>
                      <p className="mt-1 text-sm text-[#5B6560]">
                        Add a custom activity or pick from {existingTrip.destinationName} suggestions
                        on the right.
                      </p>
                      <Button
                        size="sm"
                        className="mt-4"
                        leftIcon={<Plus className="h-4 w-4" />}
                        onClick={openAddActivityModal}
                      >
                        Add first activity
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeDay.activities.map((act) => (
                        <div
                          key={act.id}
                          className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#ECEFE9] bg-[#FAF9F6] p-4 transition-colors hover:border-[#DCE9DF] hover:bg-white sm:flex-row sm:items-start"
                        >
                          <div className="flex gap-4">
                            <div className="flex h-11 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#DCE9DF] text-[#164E41]">
                              <Clock className="h-3.5 w-3.5 opacity-75" />
                              <span className="text-xs font-bold">{act.time}</span>
                            </div>

                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display text-base font-bold text-[#242A27]">
                                  {act.title}
                                </h3>
                                <Badge variant="neutral">{act.category}</Badge>
                              </div>
                              <p className="flex items-center gap-1 text-xs text-[#5B6560]">
                                <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
                                {act.location}
                                {act.cost > 0 && (
                                  <span className="ml-2 font-semibold text-[#242A27]">
                                    • {formatCurrency(act.cost)}
                                  </span>
                                )}
                              </p>
                              {act.notes && (
                                <p className="text-xs leading-relaxed text-[#5B6560]">
                                  {act.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-start">
                            <button
                              type="button"
                              onClick={() => openEditActivityModal(act)}
                              aria-label={`Edit ${act.title}`}
                              className="rounded-xl p-2 text-[#5B6560] transition-colors hover:bg-[#DCE9DF]/60 hover:text-[#164E41] cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteActivity(existingTrip.id, activeDay.dayNumber, act.id);
                                success('Activity removed', `${act.title} deleted.`);
                              }}
                              aria-label={`Delete ${act.title}`}
                              className="rounded-xl p-2 text-[#5B6560] transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Budget Analytics & Destination Suggestions */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Budget Tracker */}
            <div className="rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#242A27]">Budget Tracker</h3>
                <Badge variant={overBudget ? 'accent' : 'sage'}>
                  {overBudget ? 'Over budget' : `${budgetPercent}% allocated`}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#FAF9F6] p-3">
                  <p className="text-xs text-[#5B6560]">Planned Spend</p>
                  <p className="mt-0.5 font-display text-xl font-bold text-[#164E41]">
                    {formatCurrency(budgetAnalytics.plannedSpend)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] p-3">
                  <p className="text-xs text-[#5B6560]">Target Budget</p>
                  <p className="mt-0.5 font-display text-xl font-bold text-[#242A27]">
                    {formatCurrency(existingTrip.budget)}
                  </p>
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#ECEFE9]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    overBudget ? 'bg-[#F49B55]' : 'bg-[#164E41]'
                  }`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>

              {budgetAnalytics.byCategory.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6560]">
                    Spend by Category
                  </p>
                  <div className="mt-2 h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={budgetAnalytics.byCategory}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={38}
                          outerRadius={66}
                          paddingAngle={3}
                        >
                          {budgetAnalytics.byCategory.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number) => formatCurrency(value)}
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #E6EAE4',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {budgetAnalytics.byCategory.map((item, idx) => (
                      <span
                        key={item.name}
                        className="inline-flex items-center gap-1.5 text-xs text-[#5B6560]"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        />
                        {item.name}: {formatCurrency(item.value)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Add Suggestions */}
            {activeDestination && (
              <div className="rounded-3xl border border-[#DCE9DF] bg-[#EDF4EE]/70 p-6">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#F49B55]" />
                  <h3 className="font-display text-base font-bold text-[#164E41]">
                    Quick add for {activeDestination.name}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#5B6560]">
                  Tap to add directly to Day {activeDay?.dayNumber || 1}.
                </p>

                <div className="mt-4 space-y-2.5">
                  {activeDestination.thingsToDo.map((sug) => (
                    <div
                      key={sug.id}
                      className="flex items-start justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-2xs"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#164E41]">
                          {sug.timeOfDay} • {sug.category}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#242A27]">
                          {sug.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5B6560]">
                          Est. {sug.estimatedCost === 0 ? 'Free' : formatCurrency(sug.estimatedCost)}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          handleQuickAddSuggestion(
                            sug.title,
                            sug.category,
                            sug.estimatedCost,
                            sug.description,
                            sug.timeOfDay
                          )
                        }
                      >
                        Add
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Add / Edit Activity Modal */}
      <Modal
        isOpen={activityModalOpen}
        onClose={() => setActivityModalOpen(false)}
        title={editingActivityId ? 'Edit Activity' : `Add Activity to Day ${activeDay?.dayNumber || 1}`}
        description="Schedule a stop, meal, tour, or transit detail."
      >
        <form onSubmit={handleSaveActivity} className="space-y-4">
          {activityError && (
            <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {activityError}
            </div>
          )}

          <Input
            label="Activity title"
            value={activityForm.title}
            onChange={(e) => {
              setActivityForm((p) => ({ ...p, title: e.target.value }));
              if (activityError) setActivityError(null);
            }}
            placeholder="e.g., Morning walk along Pontocho Alley"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Time"
              type="time"
              value={activityForm.time}
              onChange={(e) => setActivityForm((p) => ({ ...p, time: e.target.value }))}
            />
            <div className="space-y-1.5">
              <label htmlFor="act-category" className="block text-sm font-medium text-[#242A27]">
                Category
              </label>
              <select
                id="act-category"
                value={activityForm.category}
                onChange={(e) =>
                  setActivityForm((p) => ({
                    ...p,
                    category: e.target.value as ActivityCategory,
                  }))
                }
                className="h-10.5 w-full rounded-xl border border-[#DCE1DA] bg-white px-3 text-sm text-[#242A27] focus:border-[#164E41] focus:outline-none"
              >
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Location"
              value={activityForm.location}
              onChange={(e) => setActivityForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="Neighborhood or venue"
            />
            <Input
              label="Estimated cost (USD)"
              type="number"
              min={0}
              value={activityForm.cost}
              onChange={(e) => setActivityForm((p) => ({ ...p, cost: e.target.value }))}
            />
          </div>

          <Textarea
            label="Notes"
            rows={2}
            value={activityForm.notes}
            onChange={(e) => setActivityForm((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Booking confirmation, dress code, or tips..."
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setActivityModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingActivityId ? 'Save Changes' : 'Add to Itinerary'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Trip Metadata Modal */}
      <Modal
        isOpen={editTripModalOpen}
        onClose={() => setEditTripModalOpen(false)}
        title="Edit Trip Details"
        description="Adjusting dates will automatically resize your daily itinerary."
      >
        <form onSubmit={handleSaveTripMetadata} className="space-y-4">
          <Input
            label="Trip title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start date"
              type="date"
              value={editStart}
              onChange={(e) => setEditStart(e.target.value)}
            />
            <Input
              label="End date"
              type="date"
              min={editStart}
              value={editEnd}
              onChange={(e) => setEditEnd(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Travellers"
              type="number"
              min={1}
              max={20}
              value={editTravellers}
              onChange={(e) => setEditTravellers(Math.max(1, Number(e.target.value) || 1))}
            />
            <Input
              label="Budget (USD)"
              type="number"
              min={100}
              value={editBudget}
              onChange={(e) => setEditBudget(e.target.value)}
            />
          </div>
          <Textarea
            label="Notes"
            rows={3}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditTripModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Details</Button>
          </div>
        </form>
      </Modal>
    </MainLayout>
  );
}
