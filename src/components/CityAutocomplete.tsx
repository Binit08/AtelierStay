'use client';

import { useState } from 'react';
import { filterRecommendedCities } from './recommendedCities';

interface CityAutocompleteProps {
  id: string;
  value: string;
  onChange: (city: string) => void;
  className: string;
  placeholder?: string;
}

/** Destination input with live city recommendations and keyboard navigation. */
export function CityAutocomplete({
  id,
  value,
  onChange,
  className,
  placeholder = 'San Francisco',
}: CityAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const suggestions = filterRecommendedCities(value);
  const exactMatch = suggestions.some((s) => s.name.toLowerCase() === value.trim().toLowerCase());
  const showMenu = open && suggestions.length > 0 && !exactMatch;

  const selectCity = (cityName: string) => {
    onChange(cityName);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showMenu) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      selectCity(suggestions[activeIndex].name);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        required
        autoComplete="off"
        role="combobox"
        aria-expanded={showMenu}
        aria-autocomplete="list"
        placeholder={placeholder}
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        className={className}
      />
      {showMenu && (
        <ul
          role="listbox"
          aria-label="Recommended destinations"
          className="absolute left-0 right-0 z-40 mt-2 max-h-60 overflow-auto rounded-2xl border border-black/10 bg-white/95 p-1.5 text-left shadow-xl backdrop-blur-md"
        >
          {suggestions.map((city, idx) => (
            <li
              key={city.name}
              role="option"
              aria-selected={idx === activeIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                selectCity(city.name);
              }}
              className={`flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                idx === activeIndex ? 'bg-black text-white' : 'text-[#0f172a] hover:bg-black/5'
              }`}
            >
              <span className="font-medium">{city.name}</span>
              <span className={`text-xs ${idx === activeIndex ? 'text-white/75' : 'text-[#0f172a]/50'}`}>
                {city.region}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
