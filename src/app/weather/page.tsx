'use client';

import { useEffect, useState } from 'react';
import { CloudSun, Droplets, Wind, Thermometer, Clock, Loader2, RefreshCw } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { UI_COPY } from '@/lib/i18n';
import type { DistrictCoords, WeatherAdvisory } from '@/lib/weather';

export default function WeatherPage() {
  const { lang } = useApp();
  const [districtId, setDistrictId] = useState('pune');
  const [districts, setDistricts] = useState<DistrictCoords[]>([]);
  const [advisory, setAdvisory] = useState<WeatherAdvisory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?district=${encodeURIComponent(id)}&lang=${lang}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not load live weather.');
      } else {
        setAdvisory(data.advisory);
        setDistricts(data.districts || []);
      }
    } catch {
      setError('Network error reaching live weather API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(districtId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districtId, lang]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-900">
            <CloudSun className="h-3.5 w-3.5" />
            Live Weather Telemetry · FR-009
          </div>
          <h1 className="text-2xl font-bold text-[#142218] sm:text-3xl">
            {UI_COPY.nav.weather[lang]}
          </h1>
          <p className="text-sm text-[#4b6050]">
            Real-time weather conditions paired with timestamped agromet crop protection and irrigation advisories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            aria-label="Select district"
            className="rounded-xl border border-[#b9cbb3] bg-white px-3.5 py-2 text-sm font-medium text-[#142218]"
          >
            {(districts.length > 0
              ? districts
              : [{ id: 'pune', district: 'Pune', state: 'Maharashtra' }]
            ).map((d) => (
              <option key={d.id} value={d.id}>
                {d.district}, {d.state}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadWeather(districtId)}
            className="rounded-xl border border-[#b9cbb3] bg-white p-2 text-[#166534] hover:bg-[#eef3ea]"
            title="Refresh weather"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading && !advisory ? (
        <div className="flex items-center justify-center py-20 text-[#4b6050]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Fetching live weather...
        </div>
      ) : advisory ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4b6050]">
                <Thermometer className="h-4 w-4 text-amber-600" /> Temperature
              </div>
              <div className="mt-2 text-3xl font-bold text-[#142218]">{advisory.temperatureC}°C</div>
            </div>

            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4b6050]">
                <Droplets className="h-4 w-4 text-sky-600" /> Relative Humidity
              </div>
              <div className="mt-2 text-3xl font-bold text-[#142218]">{advisory.humidityPct}%</div>
            </div>

            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4b6050]">
                <Wind className="h-4 w-4 text-emerald-700" /> Wind Speed
              </div>
              <div className="mt-2 text-3xl font-bold text-[#142218]">{advisory.windKmh} km/h</div>
            </div>

            <div className="rounded-2xl border border-[#d5e0d0] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4b6050]">
                <CloudSun className="h-4 w-4 text-indigo-600" /> Precipitation
              </div>
              <div className="mt-2 text-3xl font-bold text-[#142218]">{advisory.precipitationMm} mm</div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#d5e0d0] bg-white p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#142218]">
                {advisory.district}, {advisory.state} — Agromet Advisory
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eef3ea] px-3 py-1 text-xs font-medium text-[#2c3f31]">
                <Clock className="h-3.5 w-3.5" /> {advisory.fetchedAt}
              </span>
            </div>

            <p className="text-base leading-relaxed text-[#223226]">{advisory.advisory}</p>

            <p className="text-xs text-[#5b6f60] border-t border-[#e5ede1] pt-3">
              Source: {advisory.source}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
