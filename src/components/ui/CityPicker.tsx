import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, MapPin, ChevronDown, Globe } from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext';
import { getCitiesByState, INDIA_OVERVIEW, INDIAN_CITIES } from '../../constants/indiaLocations';
import { prefetchCityEnvironmentalData } from '../../hooks/useEnvironmentalData';
import { CityLocation } from '../../types';

export const CityPicker: React.FC = () => {
  const { selectedCity, selectCity, isIndiaOverview } = useLocationContext();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return null;
    return INDIAN_CITIES.filter(
      (c: CityLocation) => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );
  }, [query]);

  const grouped = useMemo(() => getCitiesByState(), []);

  const handleSelect = (cityId: string) => {
    selectCity(cityId);
    setOpen(false);
    setQuery('');
  };

  const displayLabel = isIndiaOverview ? 'All India' : selectedCity.name;

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-foreground bg-accent hover:bg-muted transition-colors cursor-pointer text-sm border border-border"
        title="Change location"
        aria-label={`Change location, currently ${displayLabel}`}
        aria-expanded={open}
      >
        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="font-medium max-w-[72px] sm:max-w-[120px] truncate">{displayLabel}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 mt-2 sm:w-72 max-h-[420px] bg-popover rounded-2xl shadow-xl border border-border z-50 flex flex-col overflow-hidden nav-dropdown">
          <div className="p-3 border-b border-gray-100 dark:border-border">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search city or state..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#E02020]"
                autoFocus
              />
            </div>
          </div>

          <div className="overflow-y-auto flex-1 py-1">
            {!query && (
              <button
                onClick={() => handleSelect(INDIA_OVERVIEW.id)}
                className={`w-full px-4 py-2.5 text-left text-xs flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-accent transition-colors cursor-pointer ${
                  isIndiaOverview ? 'bg-gray-50 dark:bg-white/5 font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <Globe className="h-4 w-4 text-[#E02020]" />
                <span>All India Overview</span>
              </button>
            )}

            {filtered ? (
              filtered.length === 0 ? (
                <p className="px-4 py-6 text-xs text-gray-400 text-center">No cities found</p>
              ) : (
                filtered.map((city: CityLocation) => (
                  <button
                    key={city.id}
                    onClick={() => handleSelect(city.id)}
                    onMouseEnter={() => prefetchCityEnvironmentalData(city)}
                    className={`w-full px-4 py-2 text-left text-xs flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-accent transition-colors cursor-pointer ${
                      selectedCity.id === city.id ? 'bg-gray-50 dark:bg-white/5 font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{city.name}</span>
                    <span className="text-gray-400 ml-auto">{city.state}</span>
                  </button>
                ))
              )
            ) : (
              Object.entries(grouped)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([state, cities]: [string, CityLocation[]]) => (
                  <div key={state}>
                    <p className="px-4 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">{state}</p>
                    {cities.map((city: CityLocation) => (
                      <button
                        key={city.id}
                        onClick={() => handleSelect(city.id)}
                    onMouseEnter={() => prefetchCityEnvironmentalData(city)}
                        className={`w-full px-4 py-2 text-left text-xs flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-accent transition-colors cursor-pointer ${
                          selectedCity.id === city.id ? 'bg-gray-50 dark:bg-white/5 font-semibold text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {city.name}
                      </button>
                    ))}
                  </div>
                ))
            )}
          </div>

          <div className="px-4 py-2 border-t border-gray-100 dark:border-border text-[10px] text-gray-400">
            {INDIAN_CITIES.length} cities across India
          </div>
        </div>
      )}
    </div>
  );
};

export default CityPicker;
