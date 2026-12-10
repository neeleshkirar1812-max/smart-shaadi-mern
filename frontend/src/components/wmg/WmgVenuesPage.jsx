import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  MapPin,
  Star,
  Search,
  Sparkles,
  ShieldCheck,
  SlidersHorizontal
} from 'lucide-react';
import { initialVenues } from '../../data/venues.js';

export const VENUE_CATEGORIES = [
  { id: 'all', label: 'All Venues' },
  { id: '4star', label: '4 Star & Above Hotels', img: 'https://image.wedmegood.com/resized/300X/uploads/option_image/62/4-star-above-hotels.png' },
  { id: 'banquet', label: 'Banquet Halls', img: 'https://image.wedmegood.com/resized/300X/uploads/option_image/63/banquet-halls.png' },
  { id: 'lawns', label: 'Marriage Garden / Lawns', img: 'https://image.wedmegood.com/resized/300X/uploads/option_image/64/lawn-farm-house.jpg' },
  { id: 'palaces', label: 'Heritage Palaces', img: 'https://image.wedmegood.com/resized/300X/uploads/option_image/368/heritage.jpg' },
  { id: 'resorts', label: 'Destination Resorts', img: 'https://image.wedmegood.com/resized/300X/uploads/option_image/67/resorts.jpg' }
];

export const VENUES_DIRECTORY_DATA = initialVenues.filter(v => v.category === 'Venue');

export default function WmgVenuesPage({
  selectedCity,
  setSelectedCity,
  initialVenueType = 'all',
  onSelectVendor,
  onNavigateHome
}) {
  const [venuesList, setVenuesList] = useState(VENUES_DIRECTORY_DATA);
  const [selectedType, setSelectedType] = useState(initialVenueType || 'all');
  const [activeCityFilter, setActiveCityFilter] = useState(!selectedCity || selectedCity === 'All cities' ? 'All' : selectedCity);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [capacityFilter, setCapacityFilter] = useState('all');

  useEffect(() => {
    axios.get('/api/vendors', { params: { category: 'Venue' } })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setVenuesList(res.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialVenueType) setSelectedType(initialVenueType);
  }, [initialVenueType]);

  useEffect(() => {
    setActiveCityFilter(!selectedCity || selectedCity === 'All cities' || selectedCity === 'All Cities' ? 'All' : selectedCity);
  }, [selectedCity]);

  const baseCities = [
    'All', 'Delhi NCR', 'Mumbai', 'Bangalore', 'Jaipur', 'Udaipur', 'Goa',
    'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Lucknow', 'Chandigarh',
    'Ahmedabad', 'Jodhpur', 'Jim Corbett', 'Varanasi', 'Mussoorie', 'Agra'
  ];
  const cities = activeCityFilter !== 'All' && !baseCities.includes(activeCityFilter)
    ? ['All', activeCityFilter, ...baseCities.slice(1)]
    : baseCities;

  const filteredVenues = venuesList.filter((venue) => {
    const vType = venue.type || venue.venueType || 'Heritage Palaces';
    const vLocality = venue.locality || venue.city;
    if (activeCityFilter !== 'All' && !venue.city.toLowerCase().includes(activeCityFilter.toLowerCase())) {
      return false;
    }
    if (selectedType !== 'all') {
      const matchType = VENUE_CATEGORIES.find(c => c.id === selectedType)?.label;
      if (matchType && !vType.toLowerCase().includes(matchType.toLowerCase())) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (venue.name || '').toLowerCase().includes(q);
      const matchLoc = vLocality.toLowerCase().includes(q);
      const matchCity = (venue.city || '').toLowerCase().includes(q);
      const matchDesc = (venue.description || '').toLowerCase().includes(q);
      if (!matchName && !matchLoc && !matchCity && !matchDesc) return false;
    }
    if (priceFilter !== 'all') {
      const vegNum = parseInt(String(venue.vegPlatePrice || '0').replace(/\D/g, '')) || 0;
      if (priceFilter === 'budget' && vegNum > 2000) return false;
      if (priceFilter === 'mid' && (vegNum < 2000 || vegNum > 3800)) return false;
      if (priceFilter === 'luxury' && vegNum < 3800) return false;
    }
    if (capacityFilter !== 'all') {
      const maxG = venue.banquetSpecs?.maxGuests || 600;
      if (capacityFilter === 'intimate' && maxG >= 500) return false;
      if (capacityFilter === 'medium' && (maxG < 450 || maxG > 1100)) return false;
      if (capacityFilter === 'grand' && maxG < 1000) return false;
    }
    return true;
  });

  const handleWhatsApp = (venue, e) => {
    e.stopPropagation();
    const rawDigits = String(venue.phone || venue.contact || '').replace(/\D/g, '');
    const text = encodeURIComponent(`Hi ${venue.name}, I found your venue in ${venue.city} on SmartShaadi.com and would like to check availability and quote for my upcoming wedding.`);
    const url = rawDigits
      ? `https://wa.me/${rawDigits.startsWith('91') ? rawDigits : '91' + rawDigits}?text=${text}`
      : `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, '_blank');
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 font-sans">
      <div className="wmg-container">
        
        {/* Breadcrumb Navigation */}
        <div className="text-[12px] text-gray-500 mb-4 flex items-center space-x-1.5 font-medium">
          <button onClick={() => onNavigateHome?.()} className="hover:text-[#e72e77] cursor-pointer">Home</button>
          <span>›</span>
          <span className="text-gray-900 font-bold">Wedding Venues</span>
          {activeCityFilter !== 'All' && (
            <>
              <span>›</span>
              <span className="text-[#e72e77] font-bold">{activeCityFilter}</span>
            </>
          )}
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#e72e77] mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Verified Spaces &amp; Banquets</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold font-serif text-[#1A1715]">
                Wedding Venues in {activeCityFilter === 'All' ? 'India' : activeCityFilter}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Showing {filteredVenues.length} vetted palaces, banquet halls, 4/5 star hotels and farmhouses across India with transparent per-plate rates.
              </p>
            </div>

            {/* Search Input in Header */}
            <div className="w-full md:w-80 flex items-center bg-[#FAF8F5] border border-gray-300 rounded-xl px-3.5 py-2.5">
              <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search venue name, locality, city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs sm:text-sm outline-none w-full text-gray-800"
              />
            </div>
          </div>

          {/* Quick City Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-6 border-t border-gray-100 mt-6">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
              Cities:
            </span>
            {cities.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setActiveCityFilter(c);
                  setSelectedCity?.(c === 'All' ? 'All cities' : c);
                }}
                className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition shrink-0 ${
                  activeCityFilter === c
                    ? 'bg-[#e72e77] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Venue Types Strip */}
        <div className="mb-6 overflow-x-auto no-scrollbar pb-2">
          <div className="flex items-center gap-3">
            {VENUE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedType(cat.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition shrink-0 ${
                  selectedType === cat.id
                    ? 'bg-white border-[#e72e77] text-[#e72e77] shadow-sm ring-1 ring-[#e72e77]'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
              >
                {cat.img && (
                  <img src={cat.img} alt="" className="w-6 h-6 rounded-md object-cover" />
                )}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Price & Capacity Sub-filter bar */}
        <div className="bg-white rounded-xl p-4 border border-gray-200 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs font-medium">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-bold text-gray-700 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#e72e77]" />
              Filter By:
            </span>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              aria-label="Filter by price per plate"
              className="bg-[#FAF8F5] border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 font-semibold outline-none cursor-pointer"
            >
              <option value="all">Price per plate: All</option>
              <option value="budget">Under ₹2,000 / plate</option>
              <option value="mid">₹2,000 - ₹3,800 / plate</option>
              <option value="luxury">Luxury (₹3,800+ / plate)</option>
            </select>

            <select
              value={capacityFilter}
              onChange={(e) => setCapacityFilter(e.target.value)}
              aria-label="Filter by guest capacity"
              className="bg-[#FAF8F5] border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 font-semibold outline-none cursor-pointer"
            >
              <option value="all">Capacity: Any Guests</option>
              <option value="intimate">Intimate (Up to 500 Guests)</option>
              <option value="medium">Mid-Size (500 - 1,100 Guests)</option>
              <option value="grand">Grand Gala (1,000+ Guests)</option>
            </select>
          </div>

          <div className="text-gray-500 text-xs">
            Showing <strong className="text-gray-900">{filteredVenues.length}</strong> Results
          </div>
        </div>

        {/* Venues Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVenues.map((venue) => {
            const vLocality = venue.locality || venue.city;
            const vCapacity = venue.capacity || `${venue.banquetSpecs?.minGuests || 150} - ${venue.banquetSpecs?.maxGuests || 1000} Guests`;
            return (
              <div
                key={venue.id}
                onClick={() => onSelectVendor?.(venue)}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer"
              >
                <div>
                  <div className="relative h-56 overflow-hidden bg-gray-100">
                    <img
                      src={venue.image}
                      alt={venue.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    <span className="absolute top-3 right-3 bg-black/75 text-white text-xs font-bold px-2.5 py-1 rounded-md flex items-center space-x-1 backdrop-blur-xs">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                      <span>{venue.rating}</span>
                      <span className="text-[10px] text-gray-300">({venue.reviewsCount})</span>
                    </span>

                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {venue.tag && (
                        <span className="bg-[#e72e77] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-xs">
                          {venue.tag}
                        </span>
                      )}
                      {venue.verified && (
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow-xs">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Price Shield</span>
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded backdrop-blur-xs flex items-center gap-1 max-w-[88%]">
                      <MapPin className="w-3 h-3 text-[#D4AF37] shrink-0" />
                      <span className="truncate">{vLocality}, {venue.city}</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-bold text-lg text-[#1A1715] group-hover:text-[#e72e77] transition line-clamp-1 mb-1">
                      {venue.name}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
                      {venue.description}
                    </p>

                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-gray-100 grid grid-cols-2 gap-2 text-xs mb-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Veg per plate</span>
                        <strong className="text-sm text-emerald-700 font-bold">{venue.vegPlatePrice || '₹2,200'}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">Non-Veg per plate</span>
                        <strong className="text-sm text-amber-700 font-bold">{venue.nonVegPlatePrice || '₹2,800'}</strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-600">
                      <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">
                        👥 {vCapacity}
                      </span>
                      <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">
                        🏛️ {venue.banquetSpecs?.indoorSqFt || venue.type || 'Ballroom'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 grid grid-cols-5 gap-2 border-t border-gray-100 mt-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectVendor?.(venue);
                    }}
                    className="col-span-4 bg-[#e72e77] hover:bg-[#d11f67] text-white font-bold text-xs py-2.5 rounded-xl transition shadow-xs text-center"
                  >
                    Send Message / Get Quote
                  </button>
                  <button
                    onClick={(e) => handleWhatsApp(venue, e)}
                    title="WhatsApp Direct Contact"
                    className="col-span-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl flex items-center justify-center transition shadow-xs text-base"
                  >
                    💬
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredVenues.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 mt-8">
            <h3 className="text-lg font-bold text-gray-800">No venues match your current filters</h3>
            <p className="text-sm text-gray-500 mt-1">Try resetting your city, capacity, or price per plate filters.</p>
            <button
              onClick={() => {
                setActiveCityFilter('All');
                setSelectedCity?.('All cities');
                setSelectedType('all');
                setPriceFilter('all');
                setCapacityFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 px-6 py-2.5 bg-[#e72e77] text-white rounded-xl font-bold text-xs"
            >
              Reset All Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
