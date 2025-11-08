

import { useEffect, useState, useRef, useCallback } from 'react';

const DEBOUNCE_MS = 300;

interface SearchBarProps {
  onChange?: (v: string) => void;
  onSearch?: (v: string) => void;
  placeholder?: string;
  className?: string;
  initialValue?: string;
  autoFocus?: boolean;
  debounce?: boolean;
}

export default function SearchBar({
  onChange,
  onSearch,
  placeholder = 'Search listings...',
  className = '',
  initialValue = '',
  autoFocus = false,
  debounce = true,
}: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const searchBarRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const [history, setHistory] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('search_history') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('search_history', JSON.stringify(history.slice(0, 10)));
    } catch {}
  }, [history]);

  // Handle clicks outside of the search bar to close history
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setIsHistoryOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-focus handling
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // Keep internal value in sync when parent changes initialValue (e.g., Clear action)
  useEffect(() => {
    setValue(initialValue ?? '');
  }, [initialValue]);

  // Debounced onChange handler
  const debouncedOnChange = useCallback(
    (() => {
      let timeout: number;
      return (value: string) => {
        if (!onChange || !debounce) return;
        clearTimeout(timeout);
        timeout = window.setTimeout(() => onChange(value), DEBOUNCE_MS);
      };
    })(),
    [onChange, debounce]
  );

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!value.trim()) return;
    
    setHistory((h) => [value, ...h.filter((x) => x !== value)].slice(0, 10));
    setIsHistoryOpen(false);
    
    onSearch?.(value);
    if (debounce) {
      onChange?.(value);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setValue(newValue);
    if (debounce) {
      debouncedOnChange(newValue);
    }
  }

  function selectHistoryItem(item: string) {
    setValue(item);
    setIsHistoryOpen(false);
    onSearch?.(item);
    if (!debounce) {
      onChange?.(item);
    }
  }

  return (
    <div ref={searchBarRef} className={`w-full relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative group">
        <div className="relative flex items-center">
          <span className="absolute left-4 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </span>
          <input
            ref={inputRef}
            type="search"
            role="searchbox"
            aria-label="Search listings"
            placeholder={placeholder}
            value={value}
            onChange={handleInputChange}
            onFocus={() => setIsHistoryOpen(true)}
            className="w-full rounded-lg bg-white/90 backdrop-blur-sm border-2 border-gray-200 pl-11 pr-24 py-3 
                     shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out
                     focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/50
                     text-gray-800 placeholder-gray-400"
          />
          <button
            type="submit"
            className="absolute right-3 rounded-md px-4 py-1.5 bg-primary-500 text-white 
                     hover:bg-primary-600 active:bg-primary-700 
                     transition-colors duration-200 ease-in-out
                     shadow-sm hover:shadow-md
                     font-medium text-sm"
            aria-label="Submit search"
          >
            Search
          </button>
        </div>
      </form>

      {isHistoryOpen && history.length > 0 && (
        <div className="absolute left-0 right-0 mt-3 bg-white/95 backdrop-blur-sm border rounded-xl 
                      shadow-xl p-4 text-sm z-50 animate-fadeIn">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
              </span>
              <span className="font-medium text-gray-700">Recent searches</span>
            </div>
            <button
              onClick={() => setHistory([])}
              className="text-xs text-gray-500 hover:text-red-500 hover:underline transition-colors duration-200"
            >
              Clear history
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <button
                key={h}
                onClick={() => selectHistoryItem(h)}
                className="px-4 py-2 bg-gray-50 hover:bg-primary-50 border border-gray-200 
                         hover:border-primary-200 rounded-lg text-sm transition-all duration-200 
                         text-gray-700 hover:text-primary-700 flex items-center gap-2"
              >
                <span className="text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </span>
                {h}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Export the component props type for external use
export type { SearchBarProps };
