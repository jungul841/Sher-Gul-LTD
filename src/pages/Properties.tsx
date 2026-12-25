import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  MapPin, 
  Bed, 
  Bath, 
  Home, 
  SlidersHorizontal, 
  X, 
  CheckCircle2, 
  ArrowUpDown,
  Sparkles,
  Phone,
  Building2,
  Calendar
} from 'lucide-react';
import { Property, PropertyFilter } from '../types';
import { getStoredProperties, PROPERTIES_UPDATED_EVENT, STORAGE_KEY } from '../data/initialProperties';
import { PropertyDetailModal } from '../components/PropertyDetailModal';

interface PropertiesProps {
  defaultTab?: 'Available' | 'Under Offer' | 'Let Agreed' | 'all';
  title?: string;
}

const VALID_TABS = new Set(['Available', 'Under Offer', 'Let Agreed', 'all']);

export function Properties({ defaultTab = 'Available', title = 'Available Properties' }: PropertiesProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const resolvedTab = (tabParam && VALID_TABS.has(tabParam) ? tabParam : defaultTab) as
    | 'Available'
    | 'Under Offer'
    | 'Let Agreed'
    | 'all';

  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // Filters
  const [filters, setFilters] = useState<PropertyFilter>({
    search: '',
    minBeds: 'all',
    maxRent: 'all',
    propertyType: 'all',
    furnishing: 'all',
    status: resolvedTab,
    sortBy: 'newest'
  });

  useEffect(() => {
    setFilters((prev) => ({ ...prev, status: resolvedTab }));
  }, [resolvedTab]);

  // Load properties on mount and keep in sync across tabs
  useEffect(() => {
    const sync = () => setProperties(getStoredProperties());
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEY) sync();
    };
    sync();
    window.addEventListener(PROPERTIES_UPDATED_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(PROPERTIES_UPDATED_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Filtered and sorted properties
  const filteredProperties = useMemo(() => {
    return properties
      .filter((prop) => {
        // Search text
        if (filters.search.trim()) {
          const q = filters.search.toLowerCase();
          const matchTitle = prop.title.toLowerCase().includes(q);
          const matchAddress = prop.address.toLowerCase().includes(q);
          const matchPostcode = prop.postcode.toLowerCase().includes(q);
          const matchDesc = prop.description.toLowerCase().includes(q);
          if (!matchTitle && !matchAddress && !matchPostcode && !matchDesc) {
            return false;
          }
        }

        // Bedrooms
        if (filters.minBeds !== 'all') {
          const minBeds = Number(filters.minBeds);
          if (prop.bedrooms < minBeds) return false;
        }

        // Max Rent
        if (filters.maxRent !== 'all') {
          const max = Number(filters.maxRent);
          if (prop.rentPcm > max) return false;
        }

        // Property Type
        if (filters.propertyType !== 'all') {
          if (prop.propertyType !== filters.propertyType) return false;
        }

        // Furnishing
        if (filters.furnishing !== 'all') {
          if (prop.furnishing !== filters.furnishing) return false;
        }

        // Status
        if (filters.status !== 'all') {
          if (prop.status !== filters.status) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'price-asc') {
          return a.rentPcm - b.rentPcm;
        }
        if (filters.sortBy === 'price-desc') {
          return b.rentPcm - a.rentPcm;
        }
        // newest
        return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
      });
  }, [properties, filters]);

  const availableCount = properties.filter((p) => p.status === 'Available').length;
  const underOfferCount = properties.filter((p) => p.status === 'Under Offer').length;
  const letAgreedCount = properties.filter((p) => p.status === 'Let Agreed').length;

  const statusTabs: Array<{ id: 'Available' | 'Under Offer' | 'Let Agreed' | 'all'; label: string; count: number }> = [
    { id: 'Available', label: 'Available Properties', count: availableCount },
    { id: 'Under Offer', label: 'Under Offer', count: underOfferCount },
    { id: 'Let Agreed', label: 'Let Agreed', count: letAgreedCount },
    { id: 'all', label: 'All Properties', count: properties.length },
  ];

  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Header Banner */}
      <section className="bg-primary text-white py-14 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial from-primary-light/40 to-primary pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 bg-white/10 text-white/90 text-xs font-semibold rounded-full uppercase tracking-wider mb-3">
                Residential Lettings Portfolio
              </span>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                {title}
              </h1>
              <p className="mt-3 text-slate-300 text-base md:text-lg leading-relaxed">
                Discover high-specification rental homes managed by Sher Gul Ltd across Bradford and West Yorkshire. Regularly updated with new listings.
              </p>
            </div>

            {/* Header Action: Valuation CTA */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/valuation"
                className="bg-white hover:bg-gray-100 text-primary font-bold px-6 py-3 rounded-lg shadow-md transition-all text-sm"
              >
                Landlord Free Valuation
              </Link>
            </div>
          </div>

          {/* Quick Portfolio Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/10 max-w-xl text-sm">
            <div>
              <div className="text-2xl font-bold text-white">{properties.length}</div>
              <div className="text-slate-300 text-xs">Total in Portfolio</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-400">{availableCount}</div>
              <div className="text-slate-300 text-xs">Available To Let</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-300">{letAgreedCount}</div>
              <div className="text-slate-300 text-xs">Let Agreed</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="sticky top-20 z-30 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by area, street, or postcode (e.g. Heaton, BD9)..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-primary bg-slate-50 focus:bg-white"
              />
              {filters.search && (
                <button
                  onClick={() => setFilters({ ...filters, search: '' })}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Filters */}
            <div className="md:col-span-8 flex flex-wrap items-center gap-2.5 justify-start md:justify-end">
              {/* Bedrooms */}
              <select
                value={filters.minBeds}
                onChange={(e) => setFilters({ ...filters, minBeds: e.target.value })}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 focus:ring-1 focus:ring-primary"
              >
                <option value="all">Bedrooms: Any</option>
                <option value="1">1+ Beds</option>
                <option value="2">2+ Beds</option>
                <option value="3">3+ Beds</option>
                <option value="4">4+ Beds</option>
              </select>

              {/* Max Rent */}
              <select
                value={filters.maxRent}
                onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 focus:ring-1 focus:ring-primary"
              >
                <option value="all">Max Rent: Any</option>
                <option value="800">Up to £800 pcm</option>
                <option value="1000">Up to £1,000 pcm</option>
                <option value="1250">Up to £1,250 pcm</option>
                <option value="1500">Up to £1,500 pcm</option>
                <option value="2000">Up to £2,000 pcm</option>
              </select>

              {/* Property Type */}
              <select
                value={filters.propertyType}
                onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 focus:ring-1 focus:ring-primary"
              >
                <option value="all">Type: All</option>
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Semi-Detached">Semi-Detached</option>
                <option value="Detached">Detached</option>
                <option value="Terraced">Terraced</option>
                <option value="Studio">Studio</option>
              </select>

              {/* Sort By */}
              <div className="flex items-center space-x-1 pl-1">
                <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as PropertyFilter['sortBy'] })}
                  className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 focus:ring-1 focus:ring-primary"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Rent: Low to High</option>
                  <option value="price-desc">Rent: High to Low</option>
                </select>
              </div>

              {/* Clear filters if any active */}
              {(filters.search || filters.minBeds !== 'all' || filters.maxRent !== 'all' || filters.propertyType !== 'all') && (
                <button
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      search: '',
                      minBeds: 'all',
                      maxRent: 'all',
                      propertyType: 'all',
                      furnishing: 'all',
                      sortBy: 'newest'
                    }))
                  }
                  className="px-2.5 py-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors font-semibold"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Portfolio Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto mt-3 pt-3 border-t border-gray-100">
            {statusTabs.map((tab) => {
              const active = filters.status === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, status: tab.id }));
                    setSearchParams(tab.id === 'Available' ? {} : { tab: tab.id }, { replace: true });
                  }}
                  className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-gray-600 hover:bg-slate-100 hover:text-gray-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] leading-none ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Properties Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Results count */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {filters.status === 'Available'
                ? `${filteredProperties.length} Empty ${filteredProperties.length === 1 ? 'Property' : 'Properties'} Ready To Let`
                : `Showing ${filteredProperties.length} ${filteredProperties.length === 1 ? 'Property' : 'Properties'}`}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {filters.status === 'Available'
                ? 'Vacant homes available for immediate viewings and new tenancies.'
                : 'Inspected, fully certified, and managed by Sher Gul Ltd.'}
            </p>
          </div>
        </div>

        {/* Empty State */}
        {filteredProperties.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center max-w-xl mx-auto shadow-xs my-8">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-gray-400 mb-4">
              <Building2 className="w-8 h-8" />
            </div>
            {properties.length === 0 ? (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">No Featured Properties</h3>
                <p className="text-sm text-gray-500">
                  There are currently no featured properties that can be shown.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">No Properties Found</h3>
                <p className="text-sm text-gray-500 mb-6">
                  No available properties matched your current filter criteria. Try broadening your search or reset filters.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() =>
                      setFilters({
                        search: '',
                        minBeds: 'all',
                        maxRent: 'all',
                        propertyType: 'all',
                        furnishing: 'all',
                        status: 'all',
                        sortBy: 'newest'
                      })
                    }
                    className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-light transition-colors"
                  >
                    Clear All Filters
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Property Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProperties.map((property) => {
            return (
              <div
                key={property.id}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all flex flex-col group"
              >
                {/* Image Container */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={property.photos[0]}
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        property.status === 'Available'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : property.status === 'Under Offer'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-slate-700 text-slate-100 shadow-xs'
                      }`}
                    >
                      {property.status}
                    </span>
                    <span className="bg-white/90 backdrop-blur-xs text-gray-900 px-2.5 py-1 rounded-full text-xs font-semibold shadow-xs">
                      {property.propertyType}
                    </span>
                  </div>

                  {property.photos.length > 1 && (
                    <span className="absolute top-3 right-3 bg-black/60 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-xs">
                      {property.photos.length} photos
                    </span>
                  )}

                  {/* Bottom Rent Badge on image */}
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end text-white">
                    <div>
                      <span className="text-2xl font-extrabold text-white drop-shadow-sm">
                        £{property.rentPcm.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-200 ml-1 font-medium">PCM</span>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Location */}
                    <div className="flex items-center space-x-1.5 text-xs text-gray-500 mb-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="truncate">{property.address}, {property.postcode}</span>
                    </div>

                    {/* Title */}
                    <h3 
                      onClick={() => setSelectedProperty(property)}
                      className="font-bold text-gray-900 text-base line-clamp-1 hover:text-primary cursor-pointer transition-colors mb-3"
                    >
                      {property.title}
                    </h3>

                    {/* Specs Row */}
                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-100 text-xs text-gray-600 mb-3">
                      <div className="flex items-center space-x-1.5">
                        <Bed className="w-4 h-4 text-primary" />
                        <span><strong>{property.bedrooms}</strong> {property.bedrooms === 1 ? 'Bed' : 'Beds'}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Bath className="w-4 h-4 text-primary" />
                        <span><strong>{property.bathrooms}</strong> {property.bathrooms === 1 ? 'Bath' : 'Baths'}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Home className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="truncate">{property.furnishing}</span>
                      </div>
                    </div>

                    {/* Deposit & Date */}
                    <div className="flex justify-between items-center text-xs text-gray-500 mb-4">
                      <span>Deposit: £{property.deposit.toLocaleString()}</span>
                      <span className="flex items-center space-x-1 text-slate-600 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>{property.availableFrom}</span>
                      </span>
                    </div>

                    {/* Short Description */}
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-4">
                      {property.description}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedProperty(property)}
                      className="w-full bg-primary hover:bg-primary-light text-white font-semibold py-2.5 rounded-lg text-xs shadow-xs transition-colors flex items-center justify-center space-x-1.5"
                    >
                      <span>Book Viewing / Details</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Landlord Callout Section */}
        <div className="mt-16 bg-white rounded-2xl border border-gray-200 p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">Are you a landlord?</span>
            <h3 className="text-2xl font-bold text-gray-900">Have A Rental Property Coming Available?</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Sher Gul provides complete lettings and proactive management across West Yorkshire. We vet high-calibre corporate and professional tenants, achieve optimal market yields, and protect your asset 24/7.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/valuation"
              className="bg-primary hover:bg-primary-light text-white font-bold px-6 py-3 rounded-lg text-sm transition-colors shadow-xs"
            >
              Get Free Rental Valuation
            </Link>
            <Link
              to="/contact"
              className="border border-gray-300 hover:bg-gray-50 text-gray-800 font-semibold px-5 py-3 rounded-lg text-sm transition-colors"
            >
              Speak To Our Team
            </Link>
          </div>
        </div>

        {/* Agency Management Portal link */}
        <div className="mt-12 text-center">
          <Link
            to="/admin"
            className="text-xs text-gray-400 hover:text-primary transition-colors"
          >
            Agency Portal
          </Link>
        </div>
      </div>

      {/* Property Details / Viewing Enquiry Modal */}
      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
      />
    </div>
  );
}
