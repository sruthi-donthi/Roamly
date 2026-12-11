import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Compass,
  Heart,
  Home,
  Info,
  LogIn,
  LogOut,
  Map,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { Logo } from './ui/Logo';
import { Button } from './ui/Button';
import { formatDateRange } from '@/utils/format';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { trips, wishlistIds } = useTravel();
  const { info } = useToast();
  const navigate = useNavigate();

  const nextUpcomingTrip = trips.find((t) => t.status === 'upcoming');

  const primaryItems = [
    { label: 'Home', to: '/', icon: Home, end: true },
    { label: 'Explore', to: '/explore', icon: Compass },
    { label: 'Trip Planner', to: '/planner', icon: CalendarPlus },
    { label: 'My Trips', to: '/my-trips', icon: Map, badge: trips.length },
    { label: 'Wishlist', to: '/wishlist', icon: Heart, badge: wishlistIds.length },
  ];

  const secondaryItems = [
    { label: 'Profile', to: '/profile', icon: User },
    { label: 'About', to: '/about', icon: Info },
  ];

  const handleLogout = () => {
    logout();
    onCloseMobile();
    info('Signed out', 'See you on your next journey.');
    navigate('/');
  };

  const renderContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col justify-between bg-white">
        {/* Top Brand + Collapse */}
        <div>
          <div
            className={`flex h-16 items-center border-b border-[#ECEFE9] px-4 ${
              isCompact ? 'justify-center' : 'justify-between'
            }`}
          >
            {isCompact ? (
              <Link
                to="/"
                aria-label="Roamly Home"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#164E41] text-white shadow-sm"
              >
                <svg viewBox="0 0 28 28" fill="none" className="h-5 w-5" aria-hidden="true">
                  <path
                    d="M14 3.5C9.305 3.5 5.5 7.305 5.5 12C5.5 18.1 14 24.5 14 24.5C14 24.5 22.5 18.1 22.5 12C22.5 7.305 18.695 3.5 14 3.5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle cx="14" cy="11.75" r="2.8" fill="#F49B55" />
                </svg>
              </Link>
            ) : (
              <Logo size="md" />
            )}

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close side menu"
                className="rounded-xl p-2 text-[#5B6560] hover:bg-[#FAF9F6] hover:text-[#242A27] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              !isCompact && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label="Collapse side menu"
                  title="Collapse side menu"
                  className="rounded-xl p-1.5 text-[#5B6560] transition-colors hover:bg-[#FAF9F6] hover:text-[#164E41] cursor-pointer"
                >
                  <PanelLeftClose className="h-4.5 w-4.5" />
                </button>
              )
            )}
          </div>

          {!isMobileDrawer && isCompact && (
            <div className="flex justify-center pt-3">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand side menu"
                title="Expand side menu"
                className="rounded-xl p-2 text-[#5B6560] transition-colors hover:bg-[#FAF9F6] hover:text-[#164E41] cursor-pointer"
              >
                <PanelLeftOpen className="h-4.5 w-4.5" />
              </button>
            </div>
          )}

          {/* Primary Menu */}
          <div className="px-3 pt-5">
            {!isCompact && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A948E]">
                Discover & Plan
              </p>
            )}
            <nav className="space-y-1" aria-label="Left side menu">
              {primaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={isMobileDrawer ? onCloseMobile : undefined}
                    title={isCompact ? item.label : undefined}
                    className={({ isActive }) =>
                      `group flex items-center rounded-xl py-2.5 text-sm font-medium transition-all ${
                        isCompact ? 'justify-center px-2' : 'justify-between px-3'
                      } ${
                        isActive
                          ? 'bg-[#DCE9DF] text-[#164E41] font-semibold shadow-2xs'
                          : 'text-[#242A27] hover:bg-[#FAF9F6] hover:text-[#164E41]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      {!isCompact && <span>{item.label}</span>}
                    </span>
                    {!isCompact && typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="rounded-full bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-bold text-[#164E41] ring-1 ring-[#DCE9DF]">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Secondary Menu */}
          <div className="mt-6 px-3">
            {!isCompact && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A948E]">
                Account & Info
              </p>
            )}
            <nav className="space-y-1" aria-label="Secondary menu">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={isMobileDrawer ? onCloseMobile : undefined}
                    title={isCompact ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center rounded-xl py-2.5 text-sm font-medium transition-all ${
                        isCompact ? 'justify-center px-2' : 'gap-3 px-3'
                      } ${
                        isActive
                          ? 'bg-[#DCE9DF] text-[#164E41] font-semibold shadow-2xs'
                          : 'text-[#242A27] hover:bg-[#FAF9F6] hover:text-[#164E41]'
                      }`
                    }
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {!isCompact && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Upcoming Trip Shortcut */}
          {!isCompact && nextUpcomingTrip && (
            <div className="mx-3 mt-6">
              <Link
                to={`/planner/${nextUpcomingTrip.id}`}
                onClick={isMobileDrawer ? onCloseMobile : undefined}
                className="block rounded-2xl border border-[#DCE9DF] bg-[#EDF4EE]/75 p-3.5 transition-colors hover:bg-[#DCE9DF]/70"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#164E41]">
                  <Sparkles className="h-3.5 w-3.5 text-[#F49B55]" />
                  Next Escape
                </div>
                <p className="mt-1 truncate text-sm font-bold text-[#242A27]">
                  {nextUpcomingTrip.title}
                </p>
                <p className="mt-0.5 text-xs text-[#5B6560]">
                  {formatDateRange(nextUpcomingTrip.startDate, nextUpcomingTrip.endDate)}
                </p>
              </Link>
            </div>
          )}
        </div>

        {/* Bottom User / Auth Footer */}
        <div className="border-t border-[#ECEFE9] p-3">
          {isAuthenticated && user ? (
            isCompact ? (
              <div className="flex flex-col items-center gap-2">
                <Link
                  to="/profile"
                  title={user.fullName}
                  className="rounded-full ring-2 ring-[#DCE9DF]"
                >
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log out"
                  aria-label="Log out"
                  className="rounded-xl p-2 text-[#5B6560] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FAF9F6] p-2.5">
                <Link
                  to="/profile"
                  onClick={isMobileDrawer ? onCloseMobile : undefined}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <img
                    src={user.avatar}
                    alt={user.fullName}
                    className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-[#DCE9DF]"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#242A27]">{user.fullName}</p>
                    <p className="truncate text-[11px] text-[#5B6560]">{user.email}</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log out"
                  aria-label="Log out"
                  className="rounded-xl p-2 text-[#5B6560] transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )
          ) : isCompact ? (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/login')}
                title="Login"
                aria-label="Login"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE1DA] text-[#242A27] hover:border-[#164E41] cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                title="Get Started"
                aria-label="Get Started"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#164E41] text-white hover:bg-[#0F3A30] cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => {
                  onCloseMobile();
                  navigate('/signup');
                }}
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  onCloseMobile();
                  navigate('/login');
                }}
              >
                Login
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E6EAE4] bg-white transition-all duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile / Tablet Slide-Over Left Side Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#242A27]/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#E6EAE4] bg-white shadow-2xl"
            >
              {renderContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
