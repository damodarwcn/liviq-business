"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Search,
} from "lucide-react";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  render?: (row: T, index: number) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T extends { id: number | string }> {
  data: T[];
  columns: DataTableColumn<T>[];
  loading?: boolean;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filterSlot?: React.ReactNode;
  currentPage?: number;
  lastPage?: number;
  perPage?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  reorderable?: boolean;
  onReorder?: (newOrderIds: Array<number | string>) => void;
  emptyMessage?: string;
}

export function DataTable<T extends { id: number | string }>({
  data,
  columns,
  loading = false,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  filterSlot,
  currentPage = 1,
  lastPage = 1,
  perPage = 15,
  total,
  onPageChange,
  reorderable = false,
  onReorder,
  emptyMessage = "No records found.",
}: DataTableProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const moveRow = (fromIdx: number, toIdx: number) => {
    if (!onReorder || toIdx < 0 || toIdx >= data.length) return;
    const copy = [...data];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    onReorder(copy.map((item) => item.id));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Toolbar: Search & Filters */}
      {(onSearchChange || filterSlot) && (
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {onSearchChange && (
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>
          )}
          {filterSlot && (
            <div className="flex flex-wrap items-center gap-2">{filterSlot}</div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {reorderable && <th className="py-3 px-3 w-20">Order</th>}
              <th className="py-3 px-4 w-16">S.N.</th>
              {columns.map((col) => (
                <th key={col.key} className={`py-3 px-4 ${col.className ?? ""}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {loading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={`sk-${rIdx}`}>
                  {reorderable && (
                    <td className="py-3 px-3">
                      <div className="h-4 w-10 bg-slate-200/70 rounded animate-pulse" />
                    </td>
                  )}
                  <td className="py-3 px-4">
                    <div className="h-4 w-6 bg-slate-200/70 rounded animate-pulse" />
                  </td>
                  {columns.map((col) => (
                    <td key={col.key} className="py-3 px-4">
                      <div className="h-4 w-full max-w-[160px] bg-slate-200/70 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1 + (reorderable ? 1 : 0)}
                  className="py-12 text-center text-slate-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => {
                const sn = (currentPage - 1) * perPage + idx + 1;
                return (
                  <tr
                    key={row.id}
                    draggable={reorderable}
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null && dragIndex !== idx) {
                        moveRow(dragIndex, idx);
                      }
                      setDragIndex(null);
                    }}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {reorderable && (
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1 text-slate-400">
                          <GripVertical size={14} className="cursor-grab" />
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveRow(idx, idx - 1)}
                            className="p-0.5 hover:text-slate-700 disabled:opacity-30"
                            title="Move up"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === data.length - 1}
                            onClick={() => moveRow(idx, idx + 1)}
                            className="p-0.5 hover:text-slate-700 disabled:opacity-30"
                            title="Move down"
                          >
                            <ArrowDown size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                    <td className="py-3 px-4 font-medium text-slate-500">
                      {sn}
                    </td>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`py-3 px-4 ${col.className ?? ""}`}
                      >
                        {col.render
                          ? col.render(row, idx)
                          : String((row as Record<string, unknown>)[col.key] ?? "-")}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination (always visible when pagination handler or total is provided) */}
      {(onPageChange || total !== undefined) && (
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <span>
            Page <strong className="text-slate-800">{currentPage}</strong> of{" "}
            <strong className="text-slate-800">{Math.max(lastPage, 1)}</strong>
            {total !== undefined && ` (${total} total records)`}
          </span>
          {onPageChange && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={currentPage >= lastPage}
                onClick={() => onPageChange(currentPage + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
