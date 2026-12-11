import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, Mail } from 'lucide-react';
import { Logo } from './ui/Logo';
import { useToast } from '@/hooks/useToast';
import { validateEmail } from '@/utils/validation';

export function Footer() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const { success } = useToast();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError(null);
    success('Subscribed to Roamly Notes', `Seasonal destination guides will arrive at ${email}.`);
    setEmail('');
  };

  return (
    <footer className="border-t border-[#123E33] bg-[#164E41] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4 space-y-4">
            <Logo variant="light" showTagline size="lg" />
            <p className="max-w-sm text-sm leading-relaxed text-[#DCE9DF]/85">
              Thoughtful trip planning for curious explorers. Discover inspiring destinations, save
              your favourites, and organize day-by-day itineraries with clarity.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#DCE9DF]">
              <Globe2 className="h-3.5 w-3.5 text-[#F49B55]" />
              <span>12+ curated global regions</span>
            </div>
          </div>

          {/* Discover */}
          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#DCE9DF]">
              Discover
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/explore" className="hover:text-[#F49B55] transition-colors">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?category=Coastal"
                  className="hover:text-[#F49B55] transition-colors"
                >
                  Coastal Escapes
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?category=Alpine"
                  className="hover:text-[#F49B55] transition-colors"
                >
                  Alpine Retreats
                </Link>
              </li>
              <li>
                <Link
                  to="/explore?category=Culinary"
                  className="hover:text-[#F49B55] transition-colors"
                >
                  Culinary Trails
                </Link>
              </li>
            </ul>
          </div>

          {/* Planning */}
          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#DCE9DF]">
              Plan & Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/planner" className="hover:text-[#F49B55] transition-colors">
                  Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/my-trips" className="hover:text-[#F49B55] transition-colors">
                  My Trips
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#F49B55] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F49B55] transition-colors">
                  About Roamly
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#DCE9DF]">
              Seasonal Dispatch
            </h3>
            <p className="mt-4 text-sm text-white/80">
              Get curated shoulder-season guides and hidden gem itineraries once a month.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2" noValidate>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#DCE9DF]/65" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="you@example.com"
                    aria-label="Email address for newsletter"
                    className="h-11 w-full rounded-xl border border-white/20 bg-white/10 pl-10 pr-3 text-sm text-white placeholder:text-white/55 focus:border-[#F49B55] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#F49B55] px-4 text-sm font-semibold text-[#242A27] transition-colors hover:bg-[#E2863F] cursor-pointer"
                >
                  Join
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {emailError && <p className="text-xs text-[#FCD4B3]">{emailError}</p>}
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/70 sm:flex-row">
          <p>© {new Date().getFullYear()} Roamly Travel Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-white transition-colors">
              Our Craft
            </Link>
            <Link to="/explore" className="hover:text-white transition-colors">
              Destinations
            </Link>
            <Link to="/login" className="hover:text-white transition-colors">
              Member Sign In
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
