import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { EducationalIllustration, IllustrationType } from './EducationalIllustration';
import { Sparkles, Calendar, School, Clock } from 'lucide-react';

interface DashboardHeroProps {
  title?: string;
  subtitle?: string;
  illustrationType?: IllustrationType;
  badgeText?: string;
  quickStats?: { label: string; value: string }[];
  actionButton?: {
    label: string;
    onClick: () => void;
    icon?: React.ComponentType<{ className?: string }>;
  };
}

export const DashboardHero: React.FC<DashboardHeroProps> = ({
  title,
  subtitle,
  illustrationType = 'campus',
  badgeText,
  quickStats,
  actionButton,
}) => {
  const { currentUser, campus, academicYear } = useAuth();

  // Dynamic greeting based on current time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const heroTitle = title || `${getGreeting()}, ${currentUser.name.split(' ')[0]} 👋`;
  const heroSubtitle =
    subtitle || `Here's what's happening across ${campus.split('-')[0].trim()} today.`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-blue-50/40 to-indigo-50/30 dark:from-slate-900 dark:via-slate-900/90 dark:to-blue-950/30 border border-slate-200/90 dark:border-slate-800 shadow-xs p-5 sm:p-6 lg:p-7"
    >
      {/* Subtle Background Academic Accent Grid */}
      <div className="absolute inset-0 bg-edu-grid opacity-60 pointer-events-none" />

      {/* Ambient Radial Gradient Accent */}
      <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-gradient-to-bl from-blue-400/10 via-indigo-500/10 to-transparent blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        {/* Left Content */}
        <div className="flex-1 space-y-3.5 max-w-2xl">
          {/* Institutional Status Badge Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100/80 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/80">
              <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              {badgeText || currentUser.roleTitle}
            </span>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <School className="w-3 h-3 text-slate-500" />
              {campus.split('-')[0].trim()}
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <Calendar className="w-3 h-3 text-slate-500" />
              AY {academicYear}
            </span>
          </div>

          {/* Heading */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {heroSubtitle}
            </p>
          </div>

          {/* Quick Contextual Stats Row */}
          {quickStats && quickStats.length > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-4 sm:gap-6 border-t border-slate-200/60 dark:border-slate-800/80">
              {quickStats.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}:</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Action Button */}
          {actionButton && (
            <div className="pt-2">
              <button
                onClick={actionButton.onClick}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 shadow-xs transition-all duration-150 active:scale-98"
              >
                {actionButton.icon && <actionButton.icon className="w-4 h-4" />}
                {actionButton.label}
              </button>
            </div>
          )}
        </div>

        {/* Right Educational Illustration */}
        <div className="shrink-0 flex items-center justify-center md:justify-end self-center md:self-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="p-1 rounded-2xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xs border border-white/60 dark:border-slate-700/40 shadow-xs"
          >
            <EducationalIllustration type={illustrationType} size="hero" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
