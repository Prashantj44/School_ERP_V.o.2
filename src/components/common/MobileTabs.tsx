import React from 'react';
import { ChevronDown } from 'lucide-react';
import { TabItem } from './Tabs';

interface MobileTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
  renderMode?: 'auto' | 'scroll' | 'select';
}

export const MobileTabs: React.FC<MobileTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
  renderMode = 'auto',
}) => {
  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];

  // If there are many tabs (> 4) and auto mode, provide both scroll pills and quick selector
  return (
    <div className={`w-full ${className}`}>
      {/* Mobile Horizontal Pill Scroll with snap */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar scroll-smooth snap-x">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`min-h-[44px] px-3.5 py-2 inline-flex items-center gap-2 rounded-xl text-xs font-bold whitespace-nowrap snap-start transition-all shrink-0 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 active:bg-slate-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
