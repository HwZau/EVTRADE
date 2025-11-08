// import { useState, useMemo } from 'react';
// import { SearchBar } from '../../components/ui';
// import FilterPanel from '../../components/marketplace/FilterPanel';
// import SearchResults from '../../components/marketplace/SearchResults';
// import CompareBar from '../../components/marketplace/CompareBar';
// import useListings from '../../hooks/useListings';
// import type { Listing } from '../../types/listing';

// interface ListingQuery {
//   searchTerm?: string;
//   brand?: string;
//   minYear?: number;
//   maxYear?: number;
//   minPrice?: number;
//   maxPrice?: number;
//   batteryCapacityKWh?: number;
//   batteryHealthPercent?: number;
//   page: number;
//   pageSize: number;
//   sortBy?: string;
//   sortDirection?: 'asc' | 'desc';
// }

// const sortOptions = [
//   { value: 'createdAt_desc', label: 'Newest First' },
//   { value: 'price_asc', label: 'Price: Low to High' },
//   { value: 'price_desc', label: 'Price: High to Low' },
//   { value: 'year_desc', label: 'Year: Newest First' },
//   { value: 'batteryHealth_desc', label: 'Best Battery Health' },
// ];

// const defaultQuery: ListingQuery = {
//   page: 1,
//   pageSize: 12,
// };

// export default function ListingsSearch() {
//   // Search and filter state
//   const [query, setQuery] = useState<ListingQuery>(defaultQuery);

//   // View mode state
//   const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
//   // Compare items state
//   const [compareItems, setCompareItems] = useState<number[]>([]);

//   // Use listings hook with search query
//   const { data, loading, error } = useListings(query);

//   // Active filters display
//   const activeFilters = useMemo(() => {
//     return Object.entries(query).filter(([key, value]) => {
//       if (['page', 'pageSize', 'sortBy', 'sortDirection'].includes(key)) return false;
//       return value !== undefined && value !== '' && value !== null;
//     });
//   }, [query]);

//   // Query update helpers
//   const updateQuery = (updates: Partial<ListingQuery>) => {
//     setQuery(prev => ({
//       ...prev,
//       ...updates,
//       // Reset page when changing filters
//       page: updates.page ?? 1
//     }));
//   };

//   const handleSearch = (term: string) => {
//     updateQuery({ searchTerm: term, page: 1 });
//   };

//   const handleFilterChange = (filters: Partial<ListingQuery>) => {
//     updateQuery(filters);
//   };

//   const removeFilter = (key: keyof ListingQuery) => {
//     setQuery(prev => {
//       const updated = { ...prev };
//       delete updated[key];
//       return { ...defaultQuery, ...updated };
//     });
//   };

//   const clearFilters = () => {
//     setQuery(defaultQuery);
//   };

//   // Compare handlers
//   const handleCompare = (id: number) => {
//     setCompareItems(prev => {
//       if (prev.includes(id)) {
//         return prev.filter(i => i !== id);
//       }
//       if (prev.length >= 4) {
//         return prev;
//       }
//       return [...prev, id];
//     });
//   };

//   const clearCompare = () => {
//     setCompareItems([]);
//   };

//   const removeFromCompare = (id: number) => {
//     setCompareItems(prev => prev.filter(i => i !== id));
//   };

//   // Handle sort change
//   const handleSortChange = (value: string) => {
//     const [sortBy, sortDirection] = value.split('_') as [string, 'asc' | 'desc'];
//     updateQuery({ sortBy, sortDirection });
//   };

//   const compareListings = data?.items.filter(item => compareItems.includes(item.id)) ?? [];

//   if (error) {
//     return (
//       <div className="text-center py-12">
//         <p className="text-red-600">Error loading listings: {error.message}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Hero Search Section */}
//       <div className="bg-primary-700 text-white py-8 md:py-12">
//         <div className="container mx-auto px-4">
//           <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center">
//             Find Your Perfect Electric Vehicle or Battery
//           </h1>
//           <div className="max-w-3xl mx-auto">
//             <SearchBar 
//               placeholder="Search by model, manufacturer, or keywords..."
//               onChange={handleSearch}
//               initialValue={query.searchTerm}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="container mx-auto px-4 py-8">
//         <div className="flex flex-col lg:flex-row gap-8">
//           {/* Filter Panel */}
//           <div className="lg:w-1/4">
//             <div className="bg-white rounded-lg shadow p-6 sticky top-4">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-xl font-semibold">Filters</h2>
//                 {activeFilters.length > 0 && (
//                   <button
//                     onClick={clearFilters}
//                     className="text-sm text-primary-600 hover:text-primary-700"
//                   >
//                     Clear All
//                   </button>
//                 )}
//               </div>
//               <FilterPanel
//                 value={query}
//                 onChange={handleFilterChange}
//               />
//             </div>
//           </div>

//           {/* Results Section */}
//           <div className="lg:w-3/4">
//             {/* Sort and View Options */}
//             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
//               <div className="flex items-center gap-4 w-full sm:w-auto">
//                 {data && (
//                   <span className="text-gray-600">
//                     {data.total} results
//                   </span>
//                 )}
//                 <select
//                   className="border rounded px-3 py-1.5"
//                   value={`${query.sortBy}_${query.sortDirection}`}
//                   onChange={(e) => handleSortChange(e.target.value)}
//                 >
//                   {sortOptions.map(option => (
//                     <option key={option.value} value={option.value}>
//                       {option.label}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <div className="flex items-center gap-2">
//                 <button
//                   onClick={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
//                   className="p-2 hover:bg-gray-100 rounded"
//                   aria-label={viewMode === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
//                 >
//                   {viewMode === 'grid' ? '📋' : '📑'}
//                 </button>
//               </div>
//             </div>

//             {/* Active Filters */}
//             {activeFilters.length > 0 && (
//               <div className="flex flex-wrap gap-2 mb-6">
//                 {activeFilters.map(([key, value]) => (
//                   <span
//                     key={key}
//                     className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
//                   >
//                     {formatFilterLabel(key, value)}
//                     <button
//                       onClick={() => removeFilter(key as keyof ListingQuery)}
//                       className="hover:text-primary-600"
//                       aria-label={`Remove ${key} filter`}
//                     >
//                       ×
//                     </button>
//                   </span>
//                 ))}
//               </div>
//             )}

//             {/* Loading State */}
//             {loading ? (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {[...Array(6)].map((_, i) => (
//                   <div key={i} className="bg-white rounded-lg shadow animate-pulse">
//                     <div className="h-48 bg-gray-200 rounded-t-lg" />
//                     <div className="p-4">
//                       <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
//                       <div className="h-4 bg-gray-200 rounded w-1/2" />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               /* Results Grid */
//               <SearchResults
//                 items={data?.items ?? []}
//                 viewMode={viewMode}
//                 onFavorite={(id) => {/* TODO: Implement favorite */}}
//                 onCompare={handleCompare}
//                 onBuy={(id) => {/* TODO: Implement buy */}}
//                 onBid={(id) => {/* TODO: Implement bid */}}
//                 compareItems={compareItems}
//               />
//             )}

//             {/* Pagination */}
//             {data && data.totalPages > 1 && (
//               <div className="mt-8 flex justify-center">
//                 <nav className="flex items-center gap-2">
//                   <button
//                     className="px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-50"
//                     disabled={query.page === 1}
//                     onClick={() => updateQuery({ page: (query.page ?? 1) - 1 })}
//                   >
//                     Previous
//                   </button>
//                   {[...Array(data.totalPages)].map((_, i) => (
//                     <button
//                       key={i}
//                       className={`px-3 py-1 rounded ${
//                         query.page === i + 1
//                           ? 'bg-primary-600 text-white'
//                           : 'border hover:bg-gray-50'
//                       }`}
//                       onClick={() => updateQuery({ page: i + 1 })}
//                     >
//                       {i + 1}
//                     </button>
//                   ))}
//                   <button
//                     className="px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-50"
//                     disabled={query.page === data.totalPages}
//                     onClick={() => updateQuery({ page: (query.page ?? 1) + 1 })}
//                   >
//                     Next
//                   </button>
//                 </nav>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Compare Bar */}
//       {compareItems.length > 0 && (
//         <CompareBar
//           items={compareListings}
//           onCompare={() => {/* TODO: Implement compare modal */}}
//           onClear={clearCompare}
//           onRemove={removeFromCompare}
//         />
//       )}
//     </div>
//   );
// }

// function formatFilterLabel(key: string, value: unknown): string {
//   switch (key) {
//     case 'brand':
//       return `Brand: ${value}`;
//     case 'minYear':
//       return `Year: From ${value}`;
//     case 'maxYear':
//       return `Year: To ${value}`;
//     case 'minPrice':
//       return `Price: From ${formatPrice(Number(value))}`;
//     case 'maxPrice':
//       return `Price: To ${formatPrice(Number(value))}`;
//     case 'batteryCapacityKWh':
//       return `Battery: ${value}kWh`;
//     case 'batteryHealthPercent':
//       return `Battery Health: ${value}%`;
//     case 'searchTerm':
//       return `Search: ${value}`;
//     default:
//       return `${key}: ${value}`;
//   }
// }

// function formatPrice(value: number): string {
//   return new Intl.NumberFormat('vi-VN', {
//     style: 'currency',
//     currency: 'VND'
//   }).format(value);
// }