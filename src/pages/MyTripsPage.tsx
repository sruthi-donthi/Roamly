import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Compass,
  Edit3,
  MapPin,
  Plus,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MainLayout } from '@/layouts/MainLayout';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState } from '@/components/ui/StateViews';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { Trip } from '@/types';
import { formatCurrency, formatDateRange } from '@/utils/format';
import { validateDateRange } from '@/utils/validation';

type FilterTab = 'all' | 'upcoming' | 'completed';

export function MyTripsPage() {
  const { trips, updateTrip, deleteTrip, toggleTripStatus } = useTravel();
  const { success, info, error: toastError } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<FilterTab>('all');
  const [tripToDelete, setTripToDelete] = useState<Trip | null>(null);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editTravellers, setEditTravellers] = useState(2);
  const [editBudget, setEditBudget] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const upcomingCount = useMemo(
    () => trips.filter((t) => t.status === 'upcoming').length,
    [trips]
  );
  const completedCount = useMemo(
    () => trips.filter((t) => t.status === 'completed').length,
    [trips]
  );

  const filteredTrips = useMemo(() => {
    if (tab === 'all') return trips;
    return trips.filter((t) => t.status === tab);
  }, [trips, tab]);

  const totalBudget = useMemo(
    () => trips.reduce((acc, t) => acc + t.budget, 0),
    [trips]
  );

  const chartData = useMemo(
    () =>
      trips.map((t) => {
        const planned = t.days.reduce(
          (sum, d) => sum + d.activities.reduce((aSum, a) => aSum + (a.cost || 0), 0),
          0
        );
        return {
          name: t.destinationName,
          Budget: t.budget,
          Planned: planned,
        };
      }),
    [trips]
  );

  const openEditModal = (trip: Trip) => {
    setEditingTrip(trip);
    setEditTitle(trip.title);
    setEditStart(trip.startDate);
    setEditEnd(trip.endDate);
    setEditTravellers(trip.travellers);
    setEditBudget(String(trip.budget));
    setEditNotes(trip.notes);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTrip) return;
    const dateErr = validateDateRange(editStart, editEnd);
    if (!editTitle.trim() || dateErr) {
      toastError('Invalid fields', dateErr || 'Trip title is required.');
      return;
    }

    updateTrip(editingTrip.id, {
      title: editTitle.trim(),
      startDate: editStart,
      endDate: editEnd,
      travellers: Math.max(1, editTravellers),
      budget: Math.max(100, Number(editBudget) || editingTrip.budget),
      notes: editNotes.trim(),
    });
    setEditingTrip(null);
    success('Trip updated', 'Changes saved to your itinerary.');
  };

  const handleConfirmDelete = () => {
    if (!tripToDelete) return;
    deleteTrip(tripToDelete.id);
    info('Trip deleted', `${tripToDelete.title} was removed from My Trips.`);
    setTripToDelete(null);
  };

  return (
    <MainLayout>
      <section className="border-b border-[#E6EAE4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <Badge variant="sage">Travel Dashboard</Badge>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-[#242A27] sm:text-4xl">
                My Trips
              </h1>
              <p className="mt-1.5 text-sm text-[#5B6560] sm:text-base">
                Organize upcoming adventures, revisit completed journeys, and fine-tune daily plans.
              </p>
            </div>
            <Button
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => navigate('/planner')}
            >
              Create New Trip
            </Button>
          </div>

          {/* Stats Strip */}
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#ECEFE9] bg-[#FAF9F6] p-4">
              <p className="text-xs font-medium text-[#5B6560]">Total Trips</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#242A27]">{trips.length}</p>
            </div>
            <div className="rounded-2xl border border-[#DCE9DF] bg-[#EDF4EE]/70 p-4">
              <p className="text-xs font-medium text-[#164E41]">Upcoming</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#164E41]">
                {upcomingCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[#ECEFE9] bg-[#FAF9F6] p-4">
              <p className="text-xs font-medium text-[#5B6560]">Completed</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#242A27]">
                {completedCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[#ECEFE9] bg-[#FAF9F6] p-4">
              <p className="text-xs font-medium text-[#5B6560]">Total Planned Budget</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#242A27]">
                {formatCurrency(totalBudget)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Tabs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl border border-[#E6EAE4] bg-white p-1">
            {(
              [
                { key: 'all', label: `All (${trips.length})` },
                { key: 'upcoming', label: `Upcoming (${upcomingCount})` },
                { key: 'completed', label: `Completed (${completedCount})` },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  tab === item.key
                    ? 'bg-[#164E41] text-white'
                    : 'text-[#5B6560] hover:text-[#242A27]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trip Cards */}
        {filteredTrips.length === 0 ? (
          <EmptyState
            icon={<Compass className="h-7 w-7" />}
            title={tab === 'completed' ? 'No completed trips yet' : 'No upcoming trips planned'}
            description="Start by exploring curated destinations or creating your first day-by-day itinerary."
            actionLabel="Plan a New Trip"
            onAction={() => navigate('/planner')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTrips.map((trip) => {
              const plannedActivitySpend = trip.days.reduce(
                (sum, d) => sum + d.activities.reduce((aSum, a) => aSum + (a.cost || 0), 0),
                0
              );

              return (
                <div
                  key={trip.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-[#E6EAE4] bg-white p-3.5 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="relative h-48 overflow-hidden rounded-2xl">
                    <SafeImage
                      src={trip.coverImage}
                      alt={trip.title}
                      className="h-full w-full"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <Badge variant={trip.status === 'upcoming' ? 'primary' : 'outline'}>
                        {trip.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                      </Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = toggleTripStatus(trip.id);
                        success(
                          next === 'completed' ? 'Marked completed' : 'Moved to upcoming',
                          `${trip.title} status updated.`
                        );
                      }}
                      title="Toggle trip status"
                      className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#242A27] backdrop-blur-xs hover:bg-white cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#164E41]" />
                      {trip.status === 'upcoming' ? 'Complete' : 'Reopen'}
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col px-1 pt-4 pb-1">
                    <p className="flex items-center gap-1 text-xs font-medium text-[#5B6560]">
                      <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
                      {trip.destinationName}, {trip.country}
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#242A27]">
                      {trip.title}
                    </h2>

                    <div className="mt-3 space-y-1.5 text-xs text-[#5B6560]">
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#164E41]" />
                        {formatDateRange(trip.startDate, trip.endDate)} ({trip.days.length} days)
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-[#164E41]" />
                        {trip.travellers} {trip.travellers === 1 ? 'traveller' : 'travellers'}
                      </p>
                      <p className="flex items-center gap-2">
                        <Wallet className="h-3.5 w-3.5 text-[#164E41]" />
                        Budget {formatCurrency(trip.budget)} •{' '}
                        <span className="font-medium text-[#242A27]">
                          {formatCurrency(plannedActivitySpend)} planned
                        </span>
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-[#F0F2EE] pt-4">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/planner/${trip.id}`)}
                      >
                        View Itinerary
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Edit ${trip.title}`}
                        onClick={() => openEditModal(trip)}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        aria-label={`Delete ${trip.title}`}
                        onClick={() => setTripToDelete(trip)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Analytics Overview */}
        {trips.length > 0 && (
          <div className="mt-12 rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-xl font-bold text-[#242A27]">
                  Trip Budget vs. Planned Activities
                </h2>
                <p className="text-sm text-[#5B6560]">
                  Compare your target budgets against scheduled itinerary expenses across trips.
                </p>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={8}>
                  <XAxis dataKey="name" tick={{ fill: '#5B6560', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5B6560', fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E6EAE4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Budget" fill="#DCE9DF" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="Planned" fill="#164E41" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Edit Trip Modal */}
      <Modal
        isOpen={Boolean(editingTrip)}
        onClose={() => setEditingTrip(null)}
        title="Edit Trip"
        description="Update dates, travellers, budget, or notes."
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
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
            <Button type="button" variant="outline" onClick={() => setEditingTrip(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(tripToDelete)}
        onClose={() => setTripToDelete(null)}
        title="Delete Trip?"
        description="This action permanently removes the trip and its daily itinerary."
      >
        <p className="text-sm text-[#5B6560]">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-[#242A27]">{tripToDelete?.title}</span>?
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setTripToDelete(null)}>
            Keep Trip
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete}>
            Delete Permanently
          </Button>
        </div>
      </Modal>
    </MainLayout>
  );
}
