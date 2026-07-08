'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { API_URL } from '../../utils/api';
import PropertyCard from '../../components/PropertyCard';

export default function PropertiesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [properties, setProperties] = useState([]);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Form State initialized from URL
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    property_type: searchParams.get('property_type') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const buildQueryString = useCallback((page = 1) => {
    const params = new URLSearchParams();
    if (filters.city) params.append('city', filters.city);
    if (filters.property_type) params.append('property_type', filters.property_type);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.bedrooms) params.append('bedrooms', filters.bedrooms);
    if (filters.sort) params.append('sort', filters.sort);
    params.append('page', page);
    return params.toString();
  }, [filters]);

  useEffect(() => {
    const fetchProps = async () => {
      setLoading(true);
      setCurrentPage(1);
      try {
        const query = buildQueryString(1);
        const res = await fetch(`${API_URL}/properties?${query}`);
        const data = await res.json();
        setProperties(data.properties || []);
        setHasNextPage(data.hasNextPage || false);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchProps();
  }, [buildQueryString]);

  const handleSearch = (e) => {
    e.preventDefault();
    // Update URL to make it shareable
    const query = buildQueryString(1);
    router.push(`/properties?${query}`);
    // useEffect will trigger refetch because buildQueryString depends on filters
  };

  const handleLoadMore = async () => {
    const nextPage = currentPage + 1;
    setLoadingMore(true);
    try {
      const query = buildQueryString(nextPage);
      const res = await fetch(`${API_URL}/properties?${query}`);
      const data = await res.json();

      setProperties(prev => [...prev, ...(data.properties || [])]);
      setHasNextPage(data.hasNextPage || false);
      setCurrentPage(nextPage);
    } catch (err) {
      console.error(err);
    }
    setLoadingMore(false);
  };

  return (
    <div className="py-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Discover Properties</h1>
          <p className="text-gray-500 mt-2">Showing {properties.length} results matching your criteria.</p>
        </div>
      </div>
      
      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-10 flex flex-wrap gap-4 bg-white/60 backdrop-blur-md p-6 shadow-sm border border-gray-100 rounded-2xl items-center">
        <input type="text" placeholder="City (e.g. Chennai)" className="border border-gray-200 p-3 rounded-xl flex-1 bg-white text-gray-900" 
          value={filters.city} onChange={e => setFilters({...filters, city: e.target.value})} />
        
        <select className="border border-gray-200 p-3 rounded-xl bg-white text-gray-900"
          value={filters.property_type} onChange={e => setFilters({...filters, property_type: e.target.value})}>
          <option value="">All Types</option>
          <option value="apartment">Apartment</option>
          <option value="house">House</option>
          <option value="villa">Villa</option>
          <option value="plot">Plot / Land</option>
          <option value="commercial">Commercial</option>
        </select>
        
        <select className="border border-gray-200 p-3 rounded-xl bg-white text-gray-900"
          value={filters.bedrooms} onChange={e => setFilters({...filters, bedrooms: e.target.value})}>
          <option value="">Any Beds</option>
          <option value="1">1 BHK</option>
          <option value="2">2 BHK</option>
          <option value="3">3 BHK</option>
          <option value="4">4+ BHK</option>
        </select>

        <input type="number" placeholder="Max Price" className="border border-gray-200 p-3 rounded-xl w-32 bg-white text-gray-900" 
          value={filters.maxPrice} onChange={e => setFilters({...filters, maxPrice: e.target.value})} />
        
        <select className="border border-gray-200 p-3 rounded-xl bg-white text-gray-900 font-medium"
          value={filters.sort} onChange={e => setFilters({...filters, sort: e.target.value})}>
          <option value="newest">Sort: Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>

        <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-semibold shadow-md hover:bg-emerald-700 transition-all">Search</button>
      </form>

      {loading && properties.length === 0 ? (
        <div className="text-center py-20 text-gray-500 font-semibold animate-pulse">Loading properties...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {properties.map(property => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {properties.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center mt-8">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <h3 className="text-xl font-bold text-gray-900">No properties found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your search criteria to find what you&apos;re looking for.</p>
            </div>
          )}

          {/* Pagination Load More Button */}
          {hasNextPage && (
            <div className="mt-12 flex justify-center">
              <button 
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="bg-white border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 px-8 py-3 rounded-full font-bold shadow-sm transition-all disabled:opacity-50"
              >
                {loadingMore ? 'Loading...' : 'Load More Properties'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

