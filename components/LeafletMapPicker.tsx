"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";

interface LeafletMapPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number, label?: string) => void;
}

export function LeafletMapPicker({
  latitude,
  longitude,
  onChange,
}: LeafletMapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);

  const defaultLat = latitude || 27.7172;
  const defaultLng = longitude || 85.324;

  useEffect(() => {
    let active = true;

    (async () => {
      if (!containerRef.current || mapRef.current) return;

      // Inject Leaflet CSS once
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      const L = (await import("leaflet")).default;
      if (!active || !containerRef.current) return;

      const map = L.map(containerRef.current).setView([defaultLat, defaultLng], 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map);

      const icon = L.divIcon({
        className: "liviq-map-pin",
        html: `<div style="width:18px;height:18px;background:#5C3B85;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      const marker = L.marker([defaultLat, defaultLng], { icon, draggable: true }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
      });

      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        onChange(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
      });

      mapRef.current = map;
      markerRef.current = marker;
    })();

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && markerRef.current && latitude && longitude) {
      markerRef.current.setLatLng([latitude, longitude]);
      mapRef.current.setView([latitude, longitude], 14);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&countrycodes=np&limit=5&q=${encodeURIComponent(
            q
          )}`
        );
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      } catch {
        setResults([]);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search map location in Nepal (e.g. Thamel, Kathmandu)..."
          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        />
        {results.length > 0 && (
          <ul className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
            {results.map((r, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    const lat = Number(parseFloat(r.lat).toFixed(6));
                    const lng = Number(parseFloat(r.lon).toFixed(6));
                    onChange(lat, lng, r.display_name);
                    setQuery(r.display_name);
                    setResults([]);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <MapPin size={13} className="text-[#5C3B85] shrink-0" />
                  <span className="truncate">{r.display_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div
        ref={containerRef}
        className="w-full h-64 rounded-xl border border-slate-200 overflow-hidden z-0"
      />
      <p className="text-[11px] text-slate-500">
        Click anywhere on the map or drag the pin to set exact coordinates:{" "}
        <strong>
          {latitude ? `${latitude}, ${longitude}` : "Not pinned yet"}
        </strong>
      </p>
    </div>
  );
}
