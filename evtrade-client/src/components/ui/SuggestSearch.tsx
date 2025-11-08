import { useEffect, useMemo, useState, useRef } from 'react';
import type { Listing } from '../../types/listing';
import useListings from '../../hooks/useListings';
import { useNavigate } from 'react-router-dom';

const DEBOUNCE_MS = 220;

export default function SuggestSearch({ placeholder = 'Search...' }: { placeholder?: string }) {
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const navigate = useNavigate();

  // debounce input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim().toLowerCase()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [q]);

  const { data, loading, error } = useListings();
  const listings = data?.items ?? [];

  // use loading/error to satisfy lint rules — suggestions will simply render
  // without the dropdown until data is ready.
  if (loading) {
    /* loading, nothing to show yet */
  }
  if (error) console.error('SuggestSearch error:', error);

  const results = useMemo(() => {
    if (!debouncedQ || !listings) return [] as Listing[];
    return listings.filter((s) => ((s.title ?? '') + ' ' + (s.short || '')).toLowerCase().includes(debouncedQ)).slice(0, 6);
  }, [debouncedQ, listings]);

  const isOpen = debouncedQ.length > 0 && results.length > 0;

  // clamp highlight when results change
  useEffect(() => {
    if (results.length === 0) setHighlight(-1);
    else if (highlight >= results.length) setHighlight(results.length - 1);
  }, [results, highlight]);

  function selectItem(item: Listing) {
    setQ('');
    setDebouncedQ('');
    setHighlight(-1);
    navigate(`/listings/${item.id}`);
  }

  // When user presses Enter in empty suggestion state, do a search on listings page
  function performSearch(term: string) {
    if (!term) return;
    // navigate to listings with query param
    navigate(`/listings?q=${encodeURIComponent(term)}`);
    setQ('');
    setDebouncedQ('');
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (results.length > 0) selectItem(results[0]);
        else performSearch(q.trim());
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h <= 0 ? results.length - 1 : h - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlight >= 0 && highlight < results.length) selectItem(results[highlight]);
      else if (results.length > 0) selectItem(results[0]);
    } else if (e.key === 'Escape') {
      setQ('');
      setDebouncedQ('');
      setHighlight(-1);
      inputRef.current?.blur();
    }
  }

  return (
    <div className="relative w-full max-w-xl">
      <label className="relative block">
        <input
          ref={inputRef}
          type="search"
          aria-label="Search listings"
          className="w-full rounded-lg border border-gray-200 px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder={placeholder}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setHighlight(-1);
          }}
          onKeyDown={onKeyDown}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
      </label>

      {/* Animated dropdown: fade + slide */}
      <ul
        ref={listRef}
        role="listbox"
        aria-hidden={!isOpen}
        className={
          'absolute left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg max-h-64 overflow-auto z-50 transform transition-all duration-150 ease-out origin-top ' +
          (isOpen
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 -translate-y-1 scale-95 pointer-events-none')
        }
      >
        {results.map((r, i) => (
          <li
            key={r.id}
            role="option"
            aria-selected={highlight === i}
            className={`px-4 py-3 cursor-pointer flex justify-between items-start ${
              highlight === i ? 'bg-primary-50' : 'hover:bg-gray-50'
            }`}
            onMouseDown={(e) => e.preventDefault() /* prevent input blur before click */}
            onClick={() => selectItem(r)}
          >
            <div>
              <div className="font-medium text-sm text-gray-900">{r.title}</div>
              <div className="text-xs text-gray-600 mt-0.5">{r.short}</div>
            </div>
            <div className="text-sm text-gray-800 ml-4">{r.price}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
