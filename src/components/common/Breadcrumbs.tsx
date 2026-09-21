import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface BreadcrumbsProps {
  items: { label: string; view?: string }[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  const { setActiveView } = useAuth();

  return (
    <nav className="flex items-center text-xs text-slate-500 dark:text-slate-400 space-x-1">
      <button
        onClick={() => setActiveView('dashboard')}
        className="flex items-center hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        title="Home Dashboard"
      >
        <Home className="w-3.5 h-3.5 mr-1" />
        <span>Home</span>
      </button>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 shrink-0" />
            {isLast || !item.view ? (
              <span className={`truncate font-medium ${isLast ? 'text-slate-900 dark:text-white' : ''}`}>
                {item.label}
              </span>
            ) : (
              <button
                onClick={() => item.view && setActiveView(item.view)}
                className="hover:text-slate-900 dark:hover:text-slate-200 truncate transition-colors"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
