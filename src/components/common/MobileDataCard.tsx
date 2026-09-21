import React, { useState } from 'react';
import { MoreVertical, ChevronDown, ChevronUp } from 'lucide-react';

export interface MobileDataField {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}

export interface MobileDataCardProps {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  statusBadge?: React.ReactNode;
  fields: MobileDataField[];
  expandedFields?: MobileDataField[];
  avatar?: string | React.ReactNode;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onClick?: () => void;
  primaryAction?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  };
  actions?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    variant?: 'default' | 'danger' | 'primary';
  }[];
}

export const MobileDataCard: React.FC<MobileDataCardProps> = ({
  id,
  title,
  subtitle,
  statusBadge,
  fields,
  expandedFields,
  avatar,
  isSelected,
  onSelect,
  onClick,
  primaryAction,
  actions,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      onClick={onClick}
      className={`relative bg-white dark:bg-slate-900 border rounded-xl p-4 shadow-2xs transition-all ${
        isSelected
          ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-1 ring-blue-500'
          : 'border-slate-200/80 dark:border-slate-800'
      } ${onClick ? 'active:scale-[0.99] cursor-pointer' : ''}`}
    >
      {/* Top Bar: Avatar, Title, Status, Action Menu */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onSelect && (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                onSelect(id);
              }}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 shrink-0 cursor-pointer"
            />
          )}

          {avatar && (
            <div className="shrink-0">
              {typeof avatar === 'string' ? (
                <img
                  src={avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-2xs"
                />
              ) : (
                avatar
              )}
            </div>
          )}

          <div className="min-w-0">
            <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
              {title}
            </div>
            {subtitle && (
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {statusBadge}

          {actions && actions.length > 0 && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="w-9 h-9 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 active:bg-slate-100 dark:active:bg-slate-800 transition-colors"
                aria-label="Actions menu"
              >
                <MoreVertical className="w-5 h-5" />
              </button>

              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-40 py-1.5 text-xs">
                    {actions.map((act, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setShowMenu(false);
                          act.onClick();
                        }}
                        className={`w-full px-3 py-2.5 flex items-center gap-2.5 text-left font-medium active:bg-slate-100 dark:active:bg-slate-800 min-h-[44px] ${
                          act.variant === 'danger'
                            ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        {act.icon}
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Grid of Key-Value Fields */}
      {fields.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 gap-2.5 text-xs">
          {fields.map((f, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">
                {f.label}
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 truncate">
                {f.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Expandable Extra Details */}
      {expandedFields && expandedFields.length > 0 && expanded && (
        <div className="mt-2.5 pt-2.5 border-t border-dashed border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2.5 text-xs">
          {expandedFields.map((f, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 uppercase">
                {f.label}
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                {f.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Card Footer: Expand toggle and Primary Action */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-2">
        {expandedFields && expandedFields.length > 0 ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 min-h-[44px] px-1"
          >
            <span>{expanded ? 'Less Details' : 'More Details'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <div />
        )}

        {primaryAction && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              primaryAction.onClick();
            }}
            className={`min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors ${
              primaryAction.variant === 'secondary'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 active:bg-slate-200'
                : primaryAction.variant === 'danger'
                ? 'bg-rose-600 text-white active:bg-rose-700'
                : 'bg-blue-600 text-white active:bg-blue-700'
            }`}
          >
            {primaryAction.icon}
            <span>{primaryAction.label}</span>
          </button>
        )}
      </div>
    </div>
  );
};
