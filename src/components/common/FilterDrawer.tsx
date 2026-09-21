import React from 'react';
import { Drawer } from './Drawer';
import { BottomSheet } from './BottomSheet';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApply?: () => void;
  onReset?: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  isOpen,
  onClose,
  onApply,
  onReset,
  title = 'Filter Options',
  subtitle = 'Refine table records',
  children,
}) => {
  return (
    <>
      {/* Mobile: Native Bottom Sheet */}
      <div className="md:hidden">
        <BottomSheet
          isOpen={isOpen}
          onClose={onClose}
          title={title}
          subtitle={subtitle}
          footer={
            <div className="flex items-center gap-3">
              {onReset && (
                <button
                  onClick={onReset}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 active:bg-slate-100"
                >
                  Clear Filters
                </button>
              )}
              <button
                onClick={() => {
                  onApply?.();
                  onClose();
                }}
                className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 active:bg-blue-700 text-white text-xs font-bold shadow-xs"
              >
                Apply Filters
              </button>
            </div>
          }
        >
          {children}
        </BottomSheet>
      </div>

      {/* Desktop/Tablet: Side Drawer */}
      <div className="hidden md:block">
        <Drawer
          isOpen={isOpen}
          onClose={onClose}
          title={title}
          subtitle={subtitle}
          width="md"
        >
          <div className="flex flex-col h-full justify-between">
            <div className="space-y-4">{children}</div>
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 mt-6">
              {onReset && (
                <button
                  onClick={onReset}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Reset
                </button>
              )}
              <button
                onClick={() => {
                  onApply?.();
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </Drawer>
      </div>
    </>
  );
};
