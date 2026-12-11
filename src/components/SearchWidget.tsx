import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Minus, Plus, Search, Users } from 'lucide-react';
import { DESTINATIONS } from '@/data/destinations';
import { Button } from './ui/Button';

interface SearchWidgetProps {
  initialQuery?: string;
  compact?: boolean;
}

export function SearchWidget({ initialQuery = '', compact = false }: SearchWidgetProps) {
  const navigate = useNavigate();
  const [destination, setDestination] = useState(initialQuery);
  const [startDate, setStartDate] = useState('2027-05-14');
  const [endDate, setEndDate] = useState('2027-05-20');
  const [travellers, setTravellers] = useState(2);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = DESTINATIONS.filter(
    (d) =>
      !destination.trim() ||
      d.name.toLowerCase().includes(destination.toLowerCase()) ||
      d.country.toLowerCase().includes(destination.toLowerCase())
  ).slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set('q', destination.trim());
    if (startDate) params.set('start', startDate);
    if (endDate) params.set('end', endDate);
    params.set('travellers', String(travellers));
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative w-full rounded-3xl border border-[#E6EAE4] bg-white p-2.5 shadow-xl shadow-[#164E41]/8 ${
        compact ? '' : 'md:rounded-full md:p-2'
      }`}
    >
      <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12 md:gap-0">
        {/* Destination field */}
        <div className="relative px-3 py-2 md:col-span-4 md:border-r md:border-[#ECEFE9] md:pl-5">
          <label
            htmlFor="hero-destination"
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5B6560]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
            Destination
          </label>
          <input
            id="hero-destination"
            type="text"
            value={destination}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where are you dreaming of?"
            className="mt-0.5 w-full bg-transparent text-sm font-medium text-[#242A27] placeholder:text-[#8A948E] focus:outline-none"
          />

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 z-30 mt-3 w-72 rounded-2xl border border-[#E6EAE4] bg-white p-2 shadow-xl">
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8A948E]">
                Popular places
              </p>
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={() => {
                    setDestination(item.name);
                    setShowSuggestions(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-[#FAF9F6] cursor-pointer"
                >
                  <span className="font-medium text-[#242A27]">{item.name}</span>
                  <span className="text-xs text-[#5B6560]">{item.country}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-2 px-3 py-2 md:col-span-4 md:border-r md:border-[#ECEFE9] md:px-4">
          <div>
            <label
              htmlFor="hero-start"
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5B6560]"
            >
              <Calendar className="h-3.5 w-3.5 text-[#164E41]" />
              Check in
            </label>
            <input
              id="hero-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-0.5 w-full bg-transparent text-xs font-medium text-[#242A27] focus:outline-none sm:text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="hero-end"
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5B6560]"
            >
              Check out
            </label>
            <input
              id="hero-end"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-0.5 w-full bg-transparent text-xs font-medium text-[#242A27] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        {/* Travellers */}
        <div className="flex items-center justify-between px-3 py-2 md:col-span-2 md:px-4">
          <div>
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5B6560]">
              <Users className="h-3.5 w-3.5 text-[#164E41]" />
              Travellers
            </span>
            <p className="mt-0.5 text-sm font-medium text-[#242A27]">
              {travellers} {travellers === 1 ? 'guest' : 'guests'}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease travellers"
              onClick={() => setTravellers((prev) => Math.max(1, prev - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE1DA] text-[#242A27] transition-colors hover:border-[#164E41] hover:bg-[#DCE9DF]/40 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Increase travellers"
              onClick={() => setTravellers((prev) => Math.min(12, prev + 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE1DA] text-[#242A27] transition-colors hover:border-[#164E41] hover:bg-[#DCE9DF]/40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="md:col-span-2 md:flex md:justify-end md:pr-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            leftIcon={<Search className="h-4 w-4" />}
            className="w-full md:rounded-full"
          >
            Search
          </Button>
        </div>
      </div>
    </form>
  );
}
