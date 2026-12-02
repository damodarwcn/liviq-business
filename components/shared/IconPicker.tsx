"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Building2,
  Camera,
  Car,
  Coffee,
  Dumbbell,
  Flame,
  Flower2,
  GraduationCap,
  HeartPulse,
  Home,
  Hotel,
  Laptop,
  Music,
  Palette,
  Plane,
  Scissors,
  Search,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Store,
  Utensils,
  Wrench,
} from "lucide-react";

export const ICON_MAP: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Utensils,
  Coffee,
  Hotel,
  Stethoscope,
  HeartPulse,
  Scissors,
  Laptop,
  GraduationCap,
  Car,
  Dumbbell,
  Briefcase,
  Building2,
  ShoppingBag,
  Store,
  Wrench,
  Home,
  Plane,
  Camera,
  Music,
  Palette,
  Sparkles,
  Flower2,
  Flame,
};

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

  const keys = Object.keys(ICON_MAP).filter((k) =>
    k.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white flex items-center justify-between gap-2 hover:border-slate-300"
      >
        <span className="flex items-center gap-2 text-slate-800">
          <DynamicIcon name={value} size={16} className="text-red-600" />
          <span className="text-xs font-medium">{value || "Select Icon"}</span>
        </span>
        <span className="text-[11px] text-slate-400">Change</span>
      </button>

      {open && (
        <div className="absolute z-40 mt-1 w-72 bg-white border border-slate-200 rounded-xl shadow-xl p-3 space-y-2.5">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icon..."
              className="w-full pl-8 pr-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-red-500"
            />
          </div>
          <div className="grid grid-cols-5 gap-1.5 max-h-48 overflow-y-auto">
            {keys.map((key) => {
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
                  className={`p-2 rounded-lg border flex items-center justify-center transition ${
                    active
                      ? "border-red-600 bg-red-50 text-red-600"
                      : "border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <IconComp size={17} />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
