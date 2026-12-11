import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  Compass,
  LogOut,
  Mail,
  MapPin,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { useTravel } from '@/hooks/useTravel';
import { useToast } from '@/hooks/useToast';
import { BudgetTier, TravelPreferences } from '@/types';
import { validateEmail, validateRequired } from '@/utils/validation';

const STYLE_OPTIONS = [
  'Coastal',
  'Alpine',
  'Cultural',
  'Culinary',
  'Island',
  'Urban',
  'Wellness',
];

export function ProfilePage() {
  const { user, isAuthenticated, loginDemo, updateProfile, updatePreferences, logout } =
    useAuth();
  const { trips, wishlistIds } = useTravel();
  const { success, info } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [homeCity, setHomeCity] = useState('');
  const [bio, setBio] = useState('');
  const [profileErrors, setProfileErrors] = useState<{
    fullName?: string | null;
    email?: string | null;
  }>({});

  const [prefs, setPrefs] = useState<TravelPreferences | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
      setHomeCity(user.homeCity);
      setBio(user.bio);
      setPrefs(user.preferences);
    }
  }, [user]);

  if (!isAuthenticated || !user || !prefs) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
          <div className="rounded-3xl border border-[#E6EAE4] bg-white p-8 shadow-xs sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-[#164E41]">
              <User className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-[#242A27] sm:text-3xl">
              Sign in to view your profile
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5B6560]">
              Manage your personal information, travel preferences, and notification settings across
              all your Roamly trips.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => navigate('/login')}>
                Log in
              </Button>
              <Button
                variant="secondary"
                size="lg"
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={async () => {
                  await loginDemo();
                  success('Signed in with Demo Account', 'Welcome back, Clara!');
                }}
              >
                Use Demo Account
              </Button>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateRequired(fullName, 'Full name');
    const emailErr = validateEmail(email);
    if (nameErr || emailErr) {
      setProfileErrors({ fullName: nameErr, email: emailErr });
      return;
    }
    setProfileErrors({});
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      homeCity: homeCity.trim(),
      bio: bio.trim(),
    });
    success('Profile updated', 'Your personal details have been saved.');
  };

  const toggleStyle = (style: string) => {
    const exists = prefs.travelStyles.includes(style);
    const nextStyles = exists
      ? prefs.travelStyles.filter((s) => s !== style)
      : [...prefs.travelStyles, style];
    const next = { ...prefs, travelStyles: nextStyles };
    setPrefs(next);
    updatePreferences(next);
  };

  const handleSaveSettings = (nextPrefs: TravelPreferences) => {
    setPrefs(nextPrefs);
    updatePreferences(nextPrefs);
    success('Preferences saved', 'Your travel settings are up to date.');
  };

  const handleLogout = () => {
    logout();
    info('Logged out', 'You have been signed out of Roamly.');
    navigate('/');
  };

  return (
    <MainLayout>
      <section className="border-b border-[#E6EAE4] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5">
              <img
                src={user.avatar}
                alt={user.fullName}
                className="h-20 w-20 rounded-3xl object-cover ring-4 ring-[#DCE9DF]"
              />
              <div>
                <Badge variant="sage">Member since {user.memberSince}</Badge>
                <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#242A27] sm:text-3xl">
                  {user.fullName}
                </h1>
                <p className="mt-0.5 flex flex-wrap items-center gap-3 text-sm text-[#5B6560]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#164E41]" />
                    {user.homeCity}
                  </span>
                  <span>• {trips.length} trips</span>
                  <span>• {wishlistIds.length} saved places</span>
                </p>
              </div>
            </div>

            <Button
              variant="danger"
              size="sm"
              leftIcon={<LogOut className="h-4 w-4" />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Edit Profile */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
            noValidate
          >
            <div className="flex items-center gap-2 border-b border-[#F0F2EE] pb-4">
              <User className="h-5 w-5 text-[#164E41]" />
              <h2 className="font-display text-xl font-bold text-[#242A27]">
                Profile Information
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (profileErrors.fullName) setProfileErrors((p) => ({ ...p, fullName: null }));
                }}
                error={profileErrors.fullName}
              />
              <Input
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (profileErrors.email) setProfileErrors((p) => ({ ...p, email: null }));
                }}
                leftIcon={<Mail className="h-4 w-4" />}
                error={profileErrors.email}
              />
            </div>

            <Input
              label="Home city"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              leftIcon={<MapPin className="h-4 w-4" />}
            />

            <Textarea
              label="Traveler bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" leftIcon={<Check className="h-4 w-4" />}>
                Save Profile
              </Button>
            </div>
          </form>

          {/* Travel Preferences & Account Settings */}
          <div className="space-y-6 lg:col-span-5">
            {/* Travel Preferences */}
            <div className="rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 border-b border-[#F0F2EE] pb-4">
                <Compass className="h-5 w-5 text-[#164E41]" />
                <h2 className="font-display text-lg font-bold text-[#242A27]">
                  Travel Preferences
                </h2>
              </div>

              <div className="mt-4 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6560]">
                    Preferred styles
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {STYLE_OPTIONS.map((style) => {
                      const active = prefs.travelStyles.includes(style);
                      return (
                        <button
                          key={style}
                          type="button"
                          onClick={() => toggleStyle(style)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#164E41] text-white'
                              : 'bg-[#FAF9F6] text-[#5B6560] hover:bg-[#DCE9DF]/60'
                          }`}
                        >
                          {style}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6560]">
                    Typical budget tier
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['Budget', 'Moderate', 'Luxury'] as BudgetTier[]).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => handleSaveSettings({ ...prefs, preferredBudget: tier })}
                        className={`rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          prefs.preferredBudget === tier
                            ? 'bg-[#DCE9DF] text-[#164E41] ring-1 ring-[#164E41]/30'
                            : 'bg-[#FAF9F6] text-[#5B6560] hover:bg-[#ECEFE9]'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6560]">
                    Itinerary pace
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['Relaxed', 'Balanced', 'Fast-paced'] as const).map((pace) => (
                      <button
                        key={pace}
                        type="button"
                        onClick={() => handleSaveSettings({ ...prefs, pace })}
                        className={`rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          prefs.pace === pace
                            ? 'bg-[#DCE9DF] text-[#164E41] ring-1 ring-[#164E41]/30'
                            : 'bg-[#FAF9F6] text-[#5B6560] hover:bg-[#ECEFE9]'
                        }`}
                      >
                        {pace}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Account Settings */}
            <div className="rounded-3xl border border-[#E6EAE4] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 border-b border-[#F0F2EE] pb-4">
                <Settings className="h-5 w-5 text-[#164E41]" />
                <h2 className="font-display text-lg font-bold text-[#242A27]">
                  Account Settings
                </h2>
              </div>

              <div className="mt-4 space-y-3.5">
                {(
                  [
                    {
                      key: 'tripReminders',
                      label: 'Upcoming trip reminders',
                      desc: 'Get notified 7 days before departure.',
                    },
                    {
                      key: 'destinationDrops',
                      label: 'New destination guides',
                      desc: 'Monthly curated places matching your style.',
                    },
                    {
                      key: 'weeklyDigest',
                      label: 'Seasonal travel digest',
                      desc: 'Best weather & crowd windows.',
                    },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-[#FAF9F6] p-3.5 cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <Bell className="mt-0.5 h-4 w-4 text-[#164E41]" />
                      <div>
                        <p className="text-sm font-semibold text-[#242A27]">{item.label}</p>
                        <p className="text-xs text-[#5B6560]">{item.desc}</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs.notifications[item.key]}
                      onChange={(e) =>
                        handleSaveSettings({
                          ...prefs,
                          notifications: {
                            ...prefs.notifications,
                            [item.key]: e.target.checked,
                          },
                        })
                      }
                      className="mt-1 h-4 w-4 accent-[#164E41]"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
