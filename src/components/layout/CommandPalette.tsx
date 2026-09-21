import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { searchService } from '../../services/search';
import { SearchResultItem } from '../../types';
import {
  Search,
  Users,
  GraduationCap,
  CreditCard,
  BookOpen,
  Bus,
  FileText,
  Bell,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const CommandPalette: React.FC = () => {
  const { commandPaletteOpen, setCommandPaletteOpen, currentRole, setActiveView } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!query.trim()) {
        const initial = await searchService.queryGlobal('Rahul', currentRole);
        if (active) setResults(initial);
      } else {
        const list = await searchService.queryGlobal(query, currentRole);
        if (active) {
          setResults(list);
          setSelectedIndex(0);
        }
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [query, currentRole]);

  const handleSelect = (item: SearchResultItem) => {
    setCommandPaletteOpen(false);
    setActiveView(item.targetView, item.param);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setCommandPaletteOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    }
  };

  if (!commandPaletteOpen) return null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Students':
      case 'Parents':
      case 'Teachers':
      case 'Staff':
        return <Users className="w-4 h-4 text-blue-500" />;
      case 'Classes':
        return <GraduationCap className="w-4 h-4 text-indigo-500" />;
      case 'Fees':
        return <CreditCard className="w-4 h-4 text-emerald-500" />;
      case 'Books':
        return <BookOpen className="w-4 h-4 text-amber-500" />;
      case 'Vehicles':
        return <Bus className="w-4 h-4 text-orange-500" />;
      case 'Announcements':
        return <Bell className="w-4 h-4 text-purple-500" />;
      default:
        return <FileText className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={() => setCommandPaletteOpen(false)}
      />

      <div className="flex min-h-full items-start justify-center p-4 pt-16 sm:p-6 sm:pt-24 text-center">
        <div
          className="relative w-full max-w-2xl transform overflow-hidden rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl transition-all text-left"
          onKeyDown={handleKeyDown}
        >
          {/* Search Input Bar */}
          <div className="relative flex items-center border-b border-slate-200/80 dark:border-slate-800 px-4 py-3">
            <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a student name, invoice, route, book, or command (e.g. 'Rahul', 'fees', 'exam')..."
              className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden"
            />
            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="max-h-96 overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  No matching records found
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  We could not find anything matching "{query}" within your role permissions.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {results.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-colors text-left ${
                        isSelected
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-100'
                          : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs shrink-0">
                          {getCategoryIcon(item.category)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-semibold truncate">
                              {item.title}
                            </span>
                            <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 ml-3">
                        {item.metadata && (
                          <span className="hidden md:inline text-[11px] text-slate-400">
                            {item.metadata}
                          </span>
                        )}
                        <ArrowRight
                          className={`w-3.5 h-3.5 ${
                            isSelected ? 'text-blue-600 dark:text-blue-400 opacity-100' : 'opacity-0'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Command Footer */}
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-[10px]">
                  ↑
                </kbd>
                <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-[10px]">
                  ↓
                </kbd>
                <span>Navigate</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-[10px]">
                  ↵
                </kbd>
                <span>Open</span>
              </span>
            </div>
            <div className="flex items-center gap-1 text-slate-400">
              <Sparkles className="w-3 h-3 text-blue-500" />
              <span>ERP OmniSearch</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
