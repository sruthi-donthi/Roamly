import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { SafeImage } from '@/components/ui/SafeImage';

interface AuthSplitLayoutProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageCaption: string;
  imageLocation: string;
  children: React.ReactNode;
}

export function AuthSplitLayout({
  title,
  subtitle,
  imageSrc,
  imageCaption,
  imageLocation,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#FAF9F6] lg:grid-cols-12">
      {/* Left Visual Panel */}
      <div className="relative hidden overflow-hidden lg:col-span-6 lg:block">
        <SafeImage
          src={imageSrc}
          alt={imageLocation}
          className="h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2E26]/85 via-[#0D2E26]/25 to-black/15" />

        <div className="absolute top-8 left-8">
          <Logo variant="light" showTagline />
        </div>

        <div className="absolute right-8 bottom-10 left-8 max-w-lg text-white">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-[#F49B55]" />
            {imageLocation}
          </div>
          <p className="mt-4 font-serif text-2xl leading-snug font-medium">
            “{imageCaption}”
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B6560] transition-colors hover:text-[#164E41] lg:ml-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Roamly
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto my-8 w-full max-w-md"
        >
          <div className="mb-7">
            <h1 className="font-display text-3xl font-bold text-[#242A27]">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5B6560]">{subtitle}</p>
          </div>
          {children}
        </motion.div>

        <p className="text-center text-xs text-[#8A948E]">
          Roamly — Discover places. Create memories.
        </p>
      </div>
    </div>
  );
}
