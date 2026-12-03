"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, icons, Search } from "lucide-react";

export const ICON_MAP = icons as Record<
  string,
  React.ComponentType<{ size?: number; className?: string }>
>;

const ALL_ICON_KEYS = Object.keys(ICON_MAP);

export function DynamicIcon({
  name,
  size = 18,
  className = "",
}: {
  name?: string | null;
  size?: number;
  className?: string;
}) {
  const IconComp = (name && ICON_MAP[name]) || Briefcase;
  return <IconComp size={size} className={className} />;
}

export function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(80);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredKeys = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ICON_KEYS;
    return ALL_ICON_KEYS.filter((k) => k.toLowerCase().includes(q));
  }, [query]);

  const visibleKeys = filteredKeys.slice(0, limit);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setLimit(80);
        }}
        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white flex items-center justify-between gap-2 hover:border-slate-300"
      >
        <span className="flex items-center gap-2 text-slate-800">
          <DynamicIcon name={value} size={16} className="text-red-600" />
          <span className="text-xs font-medium">{value || "Select Icon"}</span>
        </span>
        <span className="text-[11px] text-slate-400">Change</span>
      </button>

      {open && (
        <div className="absolute z-40 mt-1 w-80 bg-white border border-slate-200 rounded-xl shadow-xl p-3 space-y-2.5">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(80);
              }}
              placeholder={`Search ${ALL_ICON_KEYS.length} Lucide icons...`}
              className="w-full pl-8 pr-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="grid grid-cols-6 gap-1.5 max-h-56 overflow-y-auto">
            {visibleKeys.map((key) => {
              const IconComp = ICON_MAP[key];
              const active = value === key;
              return (
                <button
                  key={key}
                  type="button"
                  title={key}
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  className={`p-2 rounded-lg flex items-center justify-center border transition ${
                    active
                      ? "bg-red-50 border-red-500 text-red-600"
                      : "border-transparent hover:bg-slate-100 text-slate-600"
                  }`}
                >
                  <IconComp size={16} />
                </button>
              );
            })}
          </div>

          {filteredKeys.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((prev) => prev + 80)}
              className="w-full py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg border border-red-100"
            >
              Load More ({filteredKeys.length - limit} remaining)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
