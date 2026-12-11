import { useNavigate } from 'react-router-dom';
import { Compass, Globe2, Heart, Layers, MapPin, Sparkles } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';

const PILLARS = [
  {
    icon: Compass,
    title: 'Editorial Curation',
    description:
      'Every destination on Roamly is curated around authentic neighborhoods, realistic seasonal timing, and meaningful local experiences.',
  },
  {
    icon: Layers,
    title: 'Structured Flexibility',
    description:
      'Organize trips day-by-day without rigid tour-bus schedules. Swap activities, adjust pacing, and keep budgets clear in real time.',
  },
  {
    icon: Heart,
    title: 'Built for Memories',
    description:
      'Great travel isn’t about checking off the most landmarks—it’s about leaving space for slow mornings and serendipitous discoveries.',
  },
];

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Badge variant="sage">
              <Sparkles className="h-3.5 w-3.5" />
              About Roamly
            </Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#242A27] sm:text-5xl">
              Discover places. Create memories.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5B6560]">
              Roamly was created for travelers who love the thrill of discovering somewhere new
              but dislike cluttered spreadsheets and fragmented booking tabs. We bring inspiring
              destination guides, wishlists, and day-by-day itinerary planning into one calm,
              modern workspace.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => navigate('/explore')}>
                Explore Destinations
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/planner')}>
                Start Planning
              </Button>
            </div>
          </div>

          <div className="relative h-80 overflow-hidden rounded-[2rem] shadow-xl sm:h-[420px] lg:col-span-6">
            <SafeImage
              src="https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1400&q=85"
              alt="Alpine lake and mountain view"
              className="h-full w-full"
            />
            <div className="absolute right-5 bottom-5 left-5 rounded-2xl bg-white/92 p-4 backdrop-blur-md">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#164E41]">
                <MapPin className="h-3.5 w-3.5 text-[#F49B55]" />
                Thoughtful travel across 4 continents
              </p>
              <p className="mt-1 text-sm font-medium text-[#242A27]">
                Designed to help you spend less time organizing and more time experiencing.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-3xl border border-[#E6EAE4] bg-white p-7 shadow-xs"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE9DF] text-[#164E41]">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-xl font-bold text-[#242A27]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5B6560]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#EDF4EE] p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#164E41] text-white">
              <Globe2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#242A27]">
                Ready for your next escape?
              </h3>
              <p className="mt-1 text-sm text-[#5B6560]">
                Browse 12 curated destinations or create a custom itinerary right now.
              </p>
            </div>
          </div>
          <Button onClick={() => navigate('/signup')}>Get Started Free</Button>
        </div>
      </section>
    </MainLayout>
  );
}
