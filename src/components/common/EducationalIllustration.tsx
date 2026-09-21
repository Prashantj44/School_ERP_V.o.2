import React from 'react';

export type IllustrationType =
  | 'campus'
  | 'student'
  | 'teacher'
  | 'principal'
  | 'parent'
  | 'finance'
  | 'library'
  | 'transport'
  | 'exam'
  | 'achievement'
  | 'empty-assignments'
  | 'empty-students'
  | 'empty-books'
  | 'empty-notifications'
  | 'empty-finance'
  | 'graduation-cap';

interface EducationalIllustrationProps {
  type: IllustrationType;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
}

export const EducationalIllustration: React.FC<EducationalIllustrationProps> = ({
  type,
  className = '',
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24 sm:w-28 sm:h-28',
    lg: 'w-32 h-32 sm:w-40 sm:h-40',
    hero: 'w-36 h-28 sm:w-48 sm:h-36 lg:w-56 lg:h-40',
  }[size];

  switch (type) {
    case 'campus':
      return (
        <svg
          viewBox="0 0 240 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="20" y="70" width="200" height="75" rx="8" className="fill-blue-50/70 dark:fill-slate-800/80 stroke-blue-200 dark:stroke-slate-700" strokeWidth="2" />
          {/* Main Hall Colonnade */}
          <rect x="80" y="45" width="80" height="100" rx="4" className="fill-white dark:fill-slate-900 stroke-blue-300 dark:stroke-blue-600" strokeWidth="2" />
          {/* Triangular Portico / Pediment */}
          <polygon points="70,45 120,15 170,45" className="fill-blue-600 dark:fill-blue-500" />
          {/* Clock / Crest */}
          <circle cx="120" cy="34" r="6" className="fill-white dark:fill-slate-900 stroke-amber-400" strokeWidth="2" />
          {/* Classical Columns */}
          <line x1="95" y1="58" x2="95" y2="135" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="4" strokeLinecap="round" />
          <line x1="120" y1="58" x2="120" y2="135" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="4" strokeLinecap="round" />
          <line x1="145" y1="58" x2="145" y2="135" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="4" strokeLinecap="round" />
          {/* Steps */}
          <rect x="65" y="142" width="110" height="6" rx="2" className="fill-blue-200 dark:fill-slate-700" />
          {/* Left Wing Windows */}
          <rect x="35" y="85" width="16" height="22" rx="2" className="fill-blue-100 dark:fill-slate-700" />
          <rect x="55" y="85" width="16" height="22" rx="2" className="fill-blue-100 dark:fill-slate-700" />
          {/* Right Wing Windows */}
          <rect x="169" y="85" width="16" height="22" rx="2" className="fill-blue-100 dark:fill-slate-700" />
          <rect x="189" y="85" width="16" height="22" rx="2" className="fill-blue-100 dark:fill-slate-700" />
          {/* Academic Tree Accents */}
          <path d="M12 145 C12 125, 28 125, 28 145 Z" className="fill-emerald-400/80 dark:fill-emerald-500/50" />
          <path d="M212 145 C212 125, 228 125, 228 145 Z" className="fill-emerald-400/80 dark:fill-emerald-500/50" />
          {/* Flying Graduation Cap Accent */}
          <polygon points="190,30 205,24 220,30 205,36" className="fill-indigo-600 dark:fill-indigo-400" />
          <line x1="220" y1="30" x2="223" y2="38" className="stroke-amber-400" strokeWidth="1.5" />
        </svg>
      );

    case 'student':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background Glow */}
          <circle cx="100" cy="80" r="65" className="fill-blue-50 dark:fill-blue-950/40" />
          {/* Open Book Foundation */}
          <path
            d="M50 120 C75 110, 95 118, 100 125 C105 118, 125 110, 150 120 L155 90 C130 80, 105 88, 100 95 C95 88, 70 80, 45 90 Z"
            className="fill-white dark:fill-slate-800 stroke-blue-500 dark:stroke-blue-400"
            strokeWidth="2.5"
          />
          <path d="M100 95 L100 125" className="stroke-blue-500 dark:stroke-blue-400" strokeWidth="2.5" />
          {/* Student Figure */}
          <circle cx="100" cy="48" r="18" className="fill-indigo-100 dark:fill-indigo-950 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2.5" />
          {/* Graduation Cap */}
          <polygon points="78,38 100,26 122,38 100,46" className="fill-blue-600 dark:fill-blue-400" />
          <line x1="122" y1="38" x2="125" y2="48" className="stroke-amber-400" strokeWidth="2" strokeLinecap="round" />
          <circle cx="125" cy="49" r="2" className="fill-amber-400" />
          {/* Academic Stars / Growth */}
          <path d="M145 42 L147 48 L153 50 L147 52 L145 58 L143 52 L137 50 L143 48 Z" className="fill-amber-400" />
          <path d="M55 55 L56 59 L60 60 L56 61 L55 65 L54 61 L50 60 L54 59 Z" className="fill-cyan-400" />
          {/* Certificate Scroll */}
          <rect x="135" y="95" width="28" height="14" rx="3" transform="rotate(-15 135 95)" className="fill-amber-100 dark:fill-amber-950/60 stroke-amber-500" strokeWidth="1.5" />
          <line x1="138" y1="99" x2="152" y2="95" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" />
        </svg>
      );

    case 'teacher':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Classroom Smartboard */}
          <rect x="60" y="25" width="125" height="85" rx="6" className="fill-slate-900 dark:fill-slate-800 stroke-blue-400 dark:stroke-blue-500" strokeWidth="2" />
          <line x1="75" y1="45" x2="110" y2="45" className="stroke-blue-300" strokeWidth="2" strokeLinecap="round" />
          <line x1="75" y1="58" x2="135" y2="58" className="stroke-slate-400" strokeWidth="2" strokeLinecap="round" />
          <line x1="75" y1="71" x2="120" y2="71" className="stroke-cyan-300" strokeWidth="2" strokeLinecap="round" />
          {/* Smartboard Chart graphic */}
          <polyline points="135,85 145,65 155,72 170,50" className="stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Stand */}
          <line x1="122" y1="110" x2="122" y2="135" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" />
          <line x1="100" y1="135" x2="145" y2="135" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="3" strokeLinecap="round" />
          {/* Teacher Figure */}
          <circle cx="45" cy="55" r="16" className="fill-indigo-100 dark:fill-indigo-950 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="2.5" />
          <path d="M25 130 C25 95, 65 95, 65 130 Z" className="fill-blue-600 dark:fill-blue-500" />
          {/* Pointer */}
          <line x1="55" y1="90" x2="85" y2="60" className="stroke-amber-400" strokeWidth="2.5" strokeLinecap="round" />
          {/* Books stack on desk */}
          <rect x="25" y="132" width="30" height="7" rx="2" className="fill-emerald-500" />
          <rect x="28" y="125" width="24" height="7" rx="2" className="fill-cyan-500" />
        </svg>
      );

    case 'principal':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Institutional Shield & Laurel */}
          <path
            d="M100 20 C135 20, 160 30, 160 65 C160 110, 100 138, 100 138 C100 138, 40 110, 40 65 C40 30, 65 20, 100 20 Z"
            className="fill-blue-50 dark:fill-blue-950/60 stroke-blue-600 dark:stroke-blue-400"
            strokeWidth="3"
          />
          {/* Inner Crest Division */}
          <line x1="100" y1="22" x2="100" y2="134" className="stroke-blue-200 dark:stroke-blue-800" strokeWidth="1.5" />
          <line x1="42" y1="75" x2="158" y2="75" className="stroke-blue-200 dark:stroke-blue-800" strokeWidth="1.5" />
          {/* Top Left: Graduation Cap */}
          <polygon points="60,48 72,40 84,48 72,54" className="fill-indigo-600 dark:fill-indigo-400" />
          {/* Top Right: Book */}
          <rect x="115" y="42" width="22" height="15" rx="2" className="fill-cyan-500" />
          {/* Bottom Left: Bar Graph */}
          <rect x="62" y="98" width="6" height="16" rx="1" className="fill-emerald-500" />
          <rect x="72" y="90" width="6" height="24" rx="1" className="fill-emerald-500" />
          <rect x="82" y="84" width="6" height="30" rx="1" className="fill-emerald-500" />
          {/* Bottom Right: Star */}
          <path d="M125 88 L127 94 L133 95 L128 99 L130 105 L125 101 L120 105 L122 99 L117 95 L123 94 Z" className="fill-amber-400" />
        </svg>
      );

    case 'parent':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Warm Home & School Umbrella / Shield */}
          <path d="M100 25 C140 25, 165 45, 165 85 C165 125, 100 145, 100 145 C100 145, 35 125, 35 85 C35 45, 60 25, 100 25 Z" className="fill-indigo-50/60 dark:fill-indigo-950/40 stroke-indigo-200 dark:stroke-indigo-800" strokeWidth="2" />
          {/* Parent Figure */}
          <circle cx="80" cy="65" r="16" className="fill-blue-100 dark:fill-blue-950 stroke-blue-600 dark:stroke-blue-400" strokeWidth="2" />
          <path d="M55 125 C55 98, 105 98, 105 125 Z" className="fill-blue-600 dark:fill-blue-500" />
          {/* Student Figure */}
          <circle cx="125" cy="80" r="13" className="fill-emerald-100 dark:fill-emerald-950 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
          <path d="M108 130 C108 108, 142 108, 142 130 Z" className="fill-emerald-600 dark:fill-emerald-500" />
          {/* Backpack on Child */}
          <rect x="135" y="105" width="10" height="15" rx="3" className="fill-amber-400" />
          {/* Heart / Trust Accent */}
          <path d="M100 48 C96 42, 88 42, 88 48 C88 56, 100 62, 100 62 C100 62, 112 56, 112 48 C112 42, 104 42, 100 48 Z" className="fill-rose-500" />
        </svg>
      );

    case 'finance':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Vault / Ledger Foundation */}
          <rect x="40" y="40" width="120" height="90" rx="8" className="fill-emerald-50 dark:fill-emerald-950/40 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
          {/* Gold Coin Stack */}
          <ellipse cx="75" cy="95" rx="20" ry="8" className="fill-amber-400 stroke-amber-600" strokeWidth="1.5" />
          <ellipse cx="75" cy="87" rx="20" ry="8" className="fill-amber-300 stroke-amber-500" strokeWidth="1.5" />
          <ellipse cx="75" cy="79" rx="20" ry="8" className="fill-amber-200 stroke-amber-400" strokeWidth="1.5" />
          <text x="71" y="83" className="fill-amber-800 text-xs font-bold font-mono">$</text>
          {/* Receipt / Invoice */}
          <rect x="105" y="30" width="45" height="65" rx="4" className="fill-white dark:fill-slate-800 stroke-blue-500 dark:stroke-blue-400" strokeWidth="2" />
          <line x1="115" y1="42" x2="140" y2="42" className="stroke-blue-400" strokeWidth="2" strokeLinecap="round" />
          <line x1="115" y1="52" x2="135" y2="52" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" strokeLinecap="round" />
          <line x1="115" y1="62" x2="142" y2="62" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" strokeLinecap="round" />
          <circle cx="138" cy="80" r="4" className="fill-emerald-500" />
          {/* Growth Indicator */}
          <polyline points="60,120 85,105 110,112 145,95" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'library':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Bookshelf Frame */}
          <rect x="30" y="30" width="140" height="105" rx="6" className="fill-blue-50/50 dark:fill-slate-800/60 stroke-blue-300 dark:stroke-blue-800" strokeWidth="2" />
          <line x1="30" y1="85" x2="170" y2="85" className="stroke-blue-300 dark:stroke-blue-700" strokeWidth="3" />
          <line x1="30" y1="130" x2="170" y2="130" className="stroke-blue-300 dark:stroke-blue-700" strokeWidth="3" />
          {/* Books on Top Shelf */}
          <rect x="42" y="45" width="12" height="38" rx="2" className="fill-blue-600" />
          <rect x="56" y="40" width="14" height="43" rx="2" className="fill-indigo-500" />
          <rect x="72" y="48" width="11" height="35" rx="2" className="fill-cyan-500" />
          <rect x="85" y="42" width="13" height="41" rx="2" className="fill-emerald-500" />
          <rect x="100" y="46" width="12" height="37" rx="2" className="fill-amber-500" />
          {/* Leaning Book */}
          <rect x="122" y="42" width="10" height="40" rx="2" transform="rotate(18 122 42)" className="fill-rose-500" />
          {/* Books on Bottom Shelf */}
          <rect x="42" y="92" width="16" height="36" rx="2" className="fill-cyan-600" />
          <rect x="60" y="96" width="12" height="32" rx="2" className="fill-blue-500" />
          <rect x="74" y="90" width="14" height="38" rx="2" className="fill-violet-600" />
          <rect x="90" y="94" width="13" height="34" rx="2" className="fill-amber-400" />
          {/* Open Book In Center Foreground */}
          <path d="M125 125 C135 118, 148 118, 158 124 L160 108 C150 102, 138 102, 127 108 Z" className="fill-white dark:fill-slate-900 stroke-blue-500" strokeWidth="1.5" />
        </svg>
      );

    case 'transport':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* School Bus Body */}
          <rect x="35" y="45" width="130" height="65" rx="10" className="fill-amber-400 stroke-amber-600" strokeWidth="2" />
          <rect x="145" y="60" width="25" height="50" rx="4" className="fill-amber-400 stroke-amber-600" strokeWidth="2" />
          {/* Windows */}
          <rect x="48" y="55" width="22" height="20" rx="3" className="fill-blue-100 dark:fill-slate-900 stroke-blue-400" strokeWidth="1.5" />
          <rect x="76" y="55" width="22" height="20" rx="3" className="fill-blue-100 dark:fill-slate-900 stroke-blue-400" strokeWidth="1.5" />
          <rect x="104" y="55" width="22" height="20" rx="3" className="fill-blue-100 dark:fill-slate-900 stroke-blue-400" strokeWidth="1.5" />
          <rect x="132" y="55" width="28" height="22" rx="3" className="fill-cyan-100 dark:fill-slate-900 stroke-cyan-400" strokeWidth="1.5" />
          {/* Safety Stripe */}
          <line x1="35" y1="85" x2="168" y2="85" className="stroke-slate-900 dark:stroke-slate-800" strokeWidth="4" />
          {/* Wheels */}
          <circle cx="65" cy="115" r="16" className="fill-slate-900 stroke-slate-600" strokeWidth="3" />
          <circle cx="65" cy="115" r="6" className="fill-slate-300" />
          <circle cx="140" cy="115" r="16" className="fill-slate-900 stroke-slate-600" strokeWidth="3" />
          <circle cx="140" cy="115" r="6" className="fill-slate-300" />
          {/* Road */}
          <line x1="15" y1="131" x2="185" y2="131" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" strokeDasharray="6 6" />
          {/* GPS Signal Accent */}
          <path d="M110 32 C115 25, 125 25, 130 32" className="stroke-cyan-500" strokeWidth="2" strokeLinecap="round" />
          <circle cx="120" cy="38" r="3" className="fill-cyan-500" />
        </svg>
      );

    case 'achievement':
      return (
        <svg
          viewBox="0 0 200 160"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Trophy Cup */}
          <path d="M70 40 L130 40 C130 80, 115 95, 100 95 C85 95, 70 80, 70 40 Z" className="fill-amber-300 stroke-amber-500" strokeWidth="2" />
          {/* Cup Handles */}
          <path d="M70 50 C50 50, 50 75, 72 78" className="stroke-amber-500" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M130 50 C150 50, 150 75, 128 78" className="stroke-amber-500" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Stem & Base */}
          <rect x="94" y="95" width="12" height="20" className="fill-amber-400 stroke-amber-600" strokeWidth="1.5" />
          <rect x="80" y="115" width="40" height="15" rx="3" className="fill-slate-800 dark:fill-slate-700 stroke-amber-400" strokeWidth="1.5" />
          {/* Star in Cup */}
          <path d="M100 55 L102 61 L108 62 L103 66 L105 72 L100 68 L95 72 L97 66 L92 62 L98 61 Z" className="fill-amber-600" />
          {/* Laurel Wreath */}
          <path d="M55 90 C50 65, 60 35, 75 25" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
          <path d="M145 90 C150 65, 140 35, 125 25" className="stroke-emerald-500" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" fill="none" />
          {/* Sparkling Stars */}
          <path d="M48 35 L50 40 L55 41 L50 43 L48 48 L46 43 L41 41 L46 40 Z" className="fill-amber-400" />
          <path d="M152 35 L154 40 L159 41 L154 43 L152 48 L150 43 L145 41 L150 40 Z" className="fill-cyan-400" />
        </svg>
      );

    case 'empty-assignments':
      return (
        <svg
          viewBox="0 0 160 140"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="35" y="25" width="90" height="90" rx="8" className="fill-blue-50/60 dark:fill-slate-800/50 stroke-blue-200 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="50" y="40" width="60" height="65" rx="4" className="fill-white dark:fill-slate-800 stroke-blue-400 dark:stroke-blue-500" strokeWidth="2" />
          {/* Checkmark circle */}
          <circle cx="80" cy="65" r="14" className="fill-emerald-100 dark:fill-emerald-950/80 stroke-emerald-500" strokeWidth="2" />
          <polyline points="74,65 78,69 86,61" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Pencil */}
          <rect x="100" y="85" width="8" height="30" rx="2" transform="rotate(-35 100 85)" className="fill-amber-400 stroke-amber-600" strokeWidth="1" />
        </svg>
      );

    case 'empty-students':
    case 'empty-books':
    case 'empty-notifications':
    case 'empty-finance':
    case 'graduation-cap':
    default:
      return (
        <svg
          viewBox="0 0 160 140"
          className={`${sizeClasses} ${className}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="80" cy="70" r="50" className="fill-blue-50/50 dark:fill-slate-800/40" />
          <polygon points="45,62 80,45 115,62 80,74" className="fill-blue-600 dark:fill-blue-500" />
          <path d="M58 72 L58 92 C58 102, 102 102, 102 92 L102 72" className="stroke-blue-700 dark:stroke-blue-400" strokeWidth="2.5" fill="none" />
          <line x1="115" y1="62" x2="120" y2="82" className="stroke-amber-400" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="120" cy="84" r="3" className="fill-amber-400" />
        </svg>
      );
  }
};
