import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  ChevronDown,
  Heart,
  LogOut,
  Map,
  Menu,
  Search,
  User,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { Logo } from './ui/Logo';
import { Button } from './ui/Button';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { wishlistIds } = useTravel();
  const { info } = useToast();
  const navigate = useNavigate();

  const [quickSearch, setQuickSearch] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const handleLogout = () => {
    logout();
    setProfileMenuOpen(false);
    info('Signed out', 'See you on your next journey.');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6EAE4]/85 bg-[#FAF9F6]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu Trigger + Logo (hidden on lg where sidebar shows Logo) */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open left side menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6EAE4] bg-white text-[#242A27] transition-colors hover:border-[#164E41] lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="lg:hidden">
            <Logo size="sm" />
          </div>

          {/* Desktop Quick Destination Search */}
          <form onSubmit={handleQuickSearch} className="hidden lg:block lg:w-80 xl:w-96">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5B6560]" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Quick search destinations..."
                aria-label="Quick search destinations"
                className="h-10 w-full rounded-xl border border-[#E6EAE4] bg-white pr-3 pl-10 text-sm text-[#242A27] placeholder:text-[#8A948E] transition-colors focus:border-[#164E41] focus:outline-none focus:ring-2 focus:ring-[#164E41]/15"
              />
            </div>
          </form>
        </div>

        {/* Right: Quick Actions & Auth */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistIds.length} saved)`}
            className="relative flex h-10 items-center gap-1.5 rounded-xl border border-[#E6EAE4] bg-white px-3 text-sm font-medium text-[#242A27] transition-colors hover:border-[#164E41] hover:text-[#164E41]"
          >
            <Heart
              className={`h-4 w-4 ${
                wishlistIds.length > 0 ? 'fill-[#F49B55] text-[#F49B55]' : ''
              }`}
            />
            <span className="hidden sm:inline">Saved</span>
            {wishlistIds.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DCE9DF] px-1.5 text-[11px] font-bold text-[#164E41]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {isAuthenticated && user ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<CalendarPlus className="h-4 w-4" />}
                onClick={() => navigate('/planner')}
                className="hidden sm:inline-flex"
              >
                Plan Trip
              </Button>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-[#E6EAE4] bg-white py-1 pl-1 pr-2.5 text-sm font-medium text-[#242A27] transition-colors hover:border-[#164E41] cursor-pointer"
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                >
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <span className="hidden max-w-24 truncate sm:inline">
                    {user.fullName.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#5B6560]" />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E6EAE4] bg-white p-1.5 shadow-xl"
                      role="menu"
                    >
                      <div className="border-b border-[#F0F2EE] px-3 py-2.5">
                        <p className="truncate text-sm font-semibold text-[#242A27]">
                          {user.fullName}
                        </p>
                        <p className="truncate text-xs text-[#5B6560]">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          to="/my-trips"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#242A27] hover:bg-[#FAF9F6]"
                        >
                          <Map className="h-4 w-4 text-[#164E41]" />
                          My Trips
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#242A27] hover:bg-[#FAF9F6]"
                        >
                          <Heart className="h-4 w-4 text-[#164E41]" />
                          Saved Places
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#242A27] hover:bg-[#FAF9F6]"
                        >
                          <User className="h-4 w-4 text-[#164E41]" />
                          Profile & Settings
                        </Link>
                      </div>
                      <div className="border-t border-[#F0F2EE] pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          Log out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
                className="hidden sm:inline-flex"
              >
                Login
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
                Get Started
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
