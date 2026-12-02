"use client";

import React, { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { apiRequest } from "./apiClient";

export interface NepaliAddressSuggestion {
  province_id: number | null;
  province_name: string;
  district_id: number | null;
  district_name: string;
  municipality_id: number | null;
  municipality_name: string;
  full_address: string;
}

interface NepaliAddressInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelectSuggestion?: (item: NepaliAddressSuggestion) => void;
  placeholder?: string;
  error?: string;
}

export function NepaliAddressInput({
  value,
  onChange,
  onSelectSuggestion,
  placeholder = "Search Nepali municipality, district, or province...",
  error,
}: NepaliAddressInputProps) {
  const [suggestions, setSuggestions] = useState<NepaliAddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await apiRequest<{ data: NepaliAddressSuggestion[] }>(
          `/shared/addresses/suggest?q=${encodeURIComponent(q)}&limit=10`
        );
        setSuggestions(res.data || []);
      } catch {
        setSuggestions([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="relative">
      <div className="relative">
        <MapPin
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className={`w-full pl-9 pr-3 py-2.5 text-sm bg-white border rounded-lg focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-500/20"
              : "border-slate-200 focus:ring-slate-900/10 focus:border-slate-400"
          }`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

      {open && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-100">
          {suggestions.map((item, i) => (
            <li key={`${item.municipality_id}-${i}`}>
              <button
                type="button"
                onMouseDown={() => {
                  onChange(item.full_address);
                  onSelectSuggestion?.(item);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <MapPin size={14} className="text-red-500 shrink-0" />
                <span>{item.full_address}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
