import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Search,
  SlidersHorizontal,
  Download,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';
import { MobileDataCard } from './MobileDataCard';

export interface Column<T> {
  key: string;
  header: string;
  accessor?: (item: T) => any;
  sortable?: boolean;
  className?: string;
  render?: (item: T) => React.ReactNode;
}

export interface RowAction<T> {
  label: string;
  icon?: React.ReactNode;
  onClick: (item: T) => void;
  variant?: 'default' | 'danger' | 'primary';
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchKeys?: (keyof T | string)[];
  filters?: React.ReactNode;
  bulkActions?: {
    label: string;
    icon?: React.ReactNode;
    onClick: (selectedItems: T[]) => void;
  }[];
  rowActions?: RowAction<T>[];
  primaryAction?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  };
  onRowClick?: (item: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  pageSize?: number;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  keyExtractor,
  searchable = true,
  searchPlaceholder = 'Search records...',
  searchKeys,
  filters,
  bulkActions,
  rowActions,
  primaryAction,
  onRowClick,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filters to find what you are looking for.',
  pageSize: initialPageSize = 10,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    new Set(columns.map((c) => c.key))
  );
  const [showColMenu, setShowColMenu] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [mobileViewMode, setMobileViewMode] = useState<'cards' | 'table'>('cards');

  // Filtered & Searched Data
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const q = searchTerm.toLowerCase();

    return data.filter((item) => {
      if (searchKeys && searchKeys.length > 0) {
        return searchKeys.some((k) => {
          const val = item[k as keyof T];
          return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
        });
      }
      return Object.values(item).some(
        (val) => val !== undefined && val !== null && String(val).toLowerCase().includes(q)
      );
    });
  }, [data, searchTerm, searchKeys]);

  // Sorted Data
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;

    return [...filteredData].sort((a, b) => {
      const col = columns.find((c) => c.key === sortKey);
      const valA = col?.accessor ? col.accessor(a) : a[sortKey];
      const valB = col?.accessor ? col.accessor(b) : b[sortKey];

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      const comp = valA < valB ? -1 : 1;
      return sortDirection === 'asc' ? comp : -comp;
    });
  }, [filteredData, sortKey, sortDirection, columns]);

  // Paginated Data
  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortKey(null);
      }
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.size === paginatedData.length) {
      setSelectedIds(new Set());
    } else {
      const allIds = new Set(paginatedData.map((item) => keyExtractor(item)));
      setSelectedIds(allIds);
    }
  };

  const handleToggleSelect = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updated = new Set(selectedIds);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    setSelectedIds(updated);
  };

  const handleExportCSV = () => {
    if (data.length === 0) return;
    const activeCols = columns.filter((c) => visibleColumns.has(c.key));
    const header = activeCols.map((c) => `"${c.header}"`).join(',');
    const rows = sortedData.map((item) => {
      return activeCols
        .map((c) => {
          const val = c.accessor ? c.accessor(item) : item[c.key];
          return `"${String(val ?? '').replace(/"/g, '""')}"`;
        })
        .join(',');
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [header, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `erp-export-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedItems = useMemo(() => {
    return data.filter((item) => selectedIds.has(keyExtractor(item)));
  }, [data, selectedIds, keyExtractor]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
      {/* Table Toolbar */}
      <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {searchable && (
            <div className="relative min-w-[240px] max-w-sm flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-slate-900 dark:text-white"
              />
            </div>
          )}
          {filters}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Column Visibility */}
          <div className="relative">
            <button
              onClick={() => setShowColMenu(!showColMenu)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Columns</span>
            </button>
            {showColMenu && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg z-30 p-2 text-xs">
                <div className="font-semibold text-slate-500 dark:text-slate-400 mb-1.5 px-1">
                  Visible Columns
                </div>
                {columns.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 px-1.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer text-slate-700 dark:text-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns.has(col.key)}
                      onChange={() => {
                        const next = new Set(visibleColumns);
                        if (next.has(col.key)) {
                          if (next.size > 1) next.delete(col.key);
                        } else {
                          next.add(col.key);
                        }
                        setVisibleColumns(next);
                      }}
                      className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span className="truncate">{col.header}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Export Action */}
          <button
            onClick={handleExportCSV}
            title="Export CSV"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          {/* Mobile View Toggle (Cards vs Table) */}
          <div className="flex md:hidden items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setMobileViewMode('cards')}
              className={`p-1.5 rounded-md transition-colors ${
                mobileViewMode === 'cards'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Card view"
              aria-label="Card view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${
                mobileViewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
              title="Table view"
              aria-label="Table view"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>

          {primaryAction && (
            <button
              onClick={primaryAction.onClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg shadow-xs transition-colors"
            >
              {primaryAction.icon}
              <span>{primaryAction.label}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bulk Selection Bar */}
      {selectedIds.size > 0 && bulkActions && bulkActions.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900 px-4 py-2 flex items-center justify-between text-xs text-blue-900 dark:text-blue-200">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{selectedIds.size}</span> records selected
            <button
              onClick={() => setSelectedIds(new Set())}
              className="underline hover:text-blue-700 dark:hover:text-blue-100 ml-2"
            >
              Clear selection
            </button>
          </div>
          <div className="flex items-center gap-2">
            {bulkActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => action.onClick(selectedItems)}
                className="inline-flex items-center gap-1 px-2.5 py-1 font-medium bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-md hover:bg-blue-100/50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
              >
                {action.icon}
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Card Layout (When on small screens and cards mode active) */}
      {mobileViewMode === 'cards' && (
        <div className="md:hidden p-3.5 space-y-3">
          {paginatedData.length === 0 ? (
            <div className="text-center py-10 px-4">
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">{emptyTitle}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{emptyDescription}</p>
            </div>
          ) : (
            paginatedData.map((item) => {
              const rowKey = keyExtractor(item);
              const isSelected = selectedIds.has(rowKey);
              const activeCols = columns.filter((c) => visibleColumns.has(c.key));
              const firstCol = activeCols[0] || columns[0];
              const otherCols = activeCols.slice(1);

              return (
                <MobileDataCard
                  key={rowKey}
                  id={rowKey}
                  title={firstCol.render ? firstCol.render(item) : String(item[firstCol.key] ?? '-')}
                  subtitle={item.admissionId || item.code || item.class || item.email || undefined}
                  isSelected={isSelected}
                  onSelect={bulkActions ? () => handleToggleSelect(rowKey) : undefined}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                  fields={otherCols.slice(0, 4).map((c) => ({
                    label: c.header,
                    value: c.render ? c.render(item) : String(item[c.key] ?? '-'),
                  }))}
                  expandedFields={
                    otherCols.length > 4
                      ? otherCols.slice(4).map((c) => ({
                          label: c.header,
                          value: c.render ? c.render(item) : String(item[c.key] ?? '-'),
                        }))
                      : undefined
                  }
                  primaryAction={
                    rowActions && rowActions.length > 0
                      ? {
                          label: rowActions[0].label,
                          icon: rowActions[0].icon,
                          onClick: () => rowActions[0].onClick(item),
                          variant: rowActions[0].variant === 'danger' ? 'danger' : 'primary',
                        }
                      : undefined
                  }
                  actions={
                    rowActions && rowActions.length > 1
                      ? rowActions.slice(1).map((ra) => ({
                          label: ra.label,
                          icon: ra.icon,
                          onClick: () => ra.onClick(item),
                          variant: ra.variant,
                        }))
                      : undefined
                  }
                />
              );
            })
          )}
        </div>
      )}

      {/* Table Container (Visible on desktop, or on mobile when Table mode chosen) */}
      <div className={`overflow-x-auto ${mobileViewMode === 'cards' ? 'hidden md:block' : 'block'}`}>
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
            <tr>
              {bulkActions && (
                <th className="w-10 px-4 py-3 text-center">
                  <button
                    onClick={handleSelectAll}
                    className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    {selectedIds.size === paginatedData.length && paginatedData.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
              )}

              {columns
                .filter((c) => visibleColumns.has(c.key))
                .map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.sortable !== false && handleSort(col.key)}
                    className={`px-4 py-3 whitespace-nowrap ${
                      col.sortable !== false ? 'cursor-pointer select-none hover:text-slate-800 dark:hover:text-slate-200' : ''
                    } ${col.className || ''}`}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <span>{col.header}</span>
                      {col.sortable !== false && (
                        <span className="text-slate-400">
                          {sortKey === col.key ? (
                            sortDirection === 'asc' ? (
                              <ChevronUp className="w-3.5 h-3.5 text-blue-600" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
                            )
                          ) : (
                            <ChevronsUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}

              {rowActions && rowActions.length > 0 && (
                <th className="w-16 px-4 py-3 text-right">Actions</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    columns.filter((c) => visibleColumns.has(c.key)).length +
                    (bulkActions ? 1 : 0) +
                    (rowActions ? 1 : 0)
                  }
                  className="px-6 py-12 text-center"
                >
                  <div className="max-w-sm mx-auto flex flex-col items-center">
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {emptyTitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{emptyDescription}</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((item) => {
                const rowKey = keyExtractor(item);
                const isSelected = selectedIds.has(rowKey);

                return (
                  <tr
                    key={rowKey}
                    onClick={() => onRowClick && onRowClick(item)}
                    className={`transition-colors ${
                      onRowClick ? 'cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40' : ''
                    } ${isSelected ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}`}
                  >
                    {bulkActions && (
                      <td className="w-10 px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleToggleSelect(rowKey, e)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-blue-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    )}

                    {columns
                      .filter((c) => visibleColumns.has(c.key))
                      .map((col) => (
                        <td key={col.key} className={`px-4 py-3 whitespace-nowrap ${col.className || ''}`}>
                          {col.render ? col.render(item) : String(item[col.key] ?? '-')}
                        </td>
                      ))}

                    {rowActions && rowActions.length > 0 && (
                      <td
                        className="w-16 px-4 py-3 text-right relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end">
                          <button
                            onClick={() =>
                              setActiveMenuId(activeMenuId === rowKey ? null : rowKey)
                            }
                            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeMenuId === rowKey && (
                            <div className="absolute right-4 top-8 w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg z-20 py-1 text-xs">
                              {rowActions.map((action, aIdx) => (
                                <button
                                  key={aIdx}
                                  onClick={() => {
                                    action.onClick(item);
                                    setActiveMenuId(null);
                                  }}
                                  className={`w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                                    action.variant === 'danger'
                                      ? 'text-rose-600 dark:text-rose-400'
                                      : 'text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  {action.icon}
                                  <span>{action.label}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="px-4 py-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-hidden"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="hidden sm:inline">
              Showing {(currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, totalItems)} of {totalItems} entries
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-medium text-slate-700 dark:text-slate-200">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
