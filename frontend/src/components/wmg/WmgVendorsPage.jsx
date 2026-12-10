import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  MapPin,
  Star,
  Search,
  Sparkles
} from 'lucide-react';
import { initialVenues } from '../../data/venues.js';
import { categoryMatches } from '../../data/categoryHelper.js';

export const VENDOR_DIRECTORY_CATEGORIES = [
  'All Categories',
  'Photographers',
  'Bridal Makeup',
  'Planning & Decor',
  'Mehndi Artists',
  'Catering Services',
  'Bridal Wear',
  'Groom Wear',
  'Music & Dance',
  'Jewellery',
  'Pandits',
  'Invitations'
];

export const FULL_VENDORS_DATA = initialVenues.filter(v => v.category !== 'Venue');

export default function WmgVendorsPage({
  selectedCity,
  setSelectedCity,
  initialCategory = 'All Categories',
  onSelectVendor,
  onNavigateHome
}) {
  const [vendorPool, setVendorPool] = useState(FULL_VENDORS_DATA);
  const [selectedCat, setSelectedCat] = useState(initialCategory || 'All Categories');
  const [activeCity, setActiveCity] = useState(!selectedCity || selectedCity === 'All cities' ? 'All' : selectedCity);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    axios.get('/api/vendors')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setVendorPool(res.data.filter(v => v.category !== 'Venue'));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialCategory) setSelectedCat(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setActiveCity(!selectedCity || selectedCity === 'All cities' || selectedCity === 'All Cities' ? 'All' : selectedCity);
  }, [selectedCity]);

  const baseCities = [
    'All', 'Delhi NCR', 'Mumbai', 'Bangalore', 'Jaipur', 'Udaipur',
    'Goa', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Lucknow', 'Chandigarh', 'Ahmedabad'
  ];
  const cities = activeCity !== 'All' && !baseCities.includes(activeCity)
    ? ['All', activeCity, ...baseCities.slice(1)]
    : baseCities;

  const filtered = vendorPool.filter((vendor) => {
    if (selectedCat !== 'All Categories' && !categoryMatches(vendor.category, selectedCat)) {
      return false;
    }
    if (activeCity !== 'All' && !vendor.city.toLowerCase().includes(activeCity.toLowerCase())) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (vendor.name || '').toLowerCase().includes(q);
      const matchCat = (vendor.category || '').toLowerCase().includes(q);
      const matchLoc = (vendor.locality || vendor.city || '').toLowerCase().includes(q);
      const matchDesc = (vendor.description || '').toLowerCase().includes(q);
      if (!matchName && !matchCat && !matchLoc && !matchDesc) return false;
    }
    return true;
  });

  const handleWhatsApp = (vendor, e) => {
    e.stopPropagation();
    const rawDigits = String(vendor.phone || vendor.contact || '').replace(/\D/g, '');
    const text = encodeURIComponent(`Hi ${vendor.name}, I found your profile (${vendor.city}) on SmartShaadi.com and would like to inquire about your services and packages.`);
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
          <span className="text-gray-900 font-bold">Wedding Vendors</span>
          {selectedCat !== 'All Categories' && (
            <>
              <span>›</span>
              <span className="text-[#e72e77] font-bold">{selectedCat}</span>
            </>
          )}
        </div>

        {/* Header Hero */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#e72e77] mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Verified Wedding Specialists ({filtered.length} Available)</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold font-serif text-[#1A1715]">
                Wedding Vendors in {activeCity === 'All' ? 'India' : activeCity}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Connect with verified photographers, makeup artists, decorators, couturiers, caterers, and ceremonial priests across India.
              </p>
            </div>

            <div className="w-full md:w-80 flex items-center bg-[#FAF8F5] border border-gray-300 rounded-xl px-3.5 py-2.5">
              <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search vendor name, category, city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs sm:text-sm outline-none w-full text-gray-800"
              />
            </div>
          </div>

          {/* City Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-6 border-t border-gray-100 mt-6">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1">
              Filter City:
            </span>
            {cities.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setActiveCity(c);
                  setSelectedCity?.(c === 'All' ? 'All cities' : c);
                }}
                className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition shrink-0 ${
                  activeCity === c
                    ? 'bg-[#e72e77] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Strip */}
        <div className="mb-8 overflow-x-auto no-scrollbar pb-2">
          <div className="flex items-center gap-2">
            {VENDOR_DIRECTORY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 border ${
                  selectedCat === cat
                    ? 'bg-[#e72e77] text-white border-[#e72e77] shadow-xs'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Vendors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((vendor) => (
            <div
              key={vendor.id}
              onClick={() => onSelectVendor?.(vendor)}
              className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img
                    src={vendor.image}
                    alt={vendor.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  <span className="absolute top-2.5 right-2.5 bg-black/75 text-white text-[12px] font-bold px-2 py-0.5 rounded flex items-center space-x-1 backdrop-blur-xs">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    <span>{vendor.rating}</span>
                  </span>

                  {vendor.tag && (
                    <span className="absolute bottom-2.5 left-2.5 bg-[#e72e77] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-xs">
                      {vendor.tag}
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <span className="text-[11px] font-bold text-[#e72e77] uppercase tracking-wider">
                    {vendor.category}
                  </span>
                  <h3 className="font-bold text-[15px] text-[#1A1715] group-hover:text-[#e72e77] transition truncate mt-0.5">
                    {vendor.name}
                  </h3>
                  <div className="flex items-center text-xs text-gray-500 mt-1 mb-3">
                    <MapPin className="w-3 h-3 text-gray-400 mr-1 shrink-0" />
                    <span className="truncate">{vendor.locality || vendor.city}, {vendor.city}</span>
                  </div>

                  <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed mb-3">
                    {vendor.description}
                  </p>

                  <div className="font-bold text-sm text-[#1A1715]">
                    {vendor.price} <span className="text-[11px] font-normal text-gray-500">/{vendor.unit || vendor.priceUnit}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 grid grid-cols-5 gap-2 border-t border-gray-100 mt-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectVendor?.(vendor);
                  }}
                  className="col-span-4 bg-[#e72e77] hover:bg-[#d11f67] text-white font-bold text-xs py-2.5 rounded-lg transition shadow-xs text-center"
                >
                  Send Message
                </button>
                <button
                  onClick={(e) => handleWhatsApp(vendor, e)}
                  title="WhatsApp Chat"
                  className="col-span-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center justify-center transition shadow-xs text-sm"
                >
                  💬
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 mt-8">
            <h3 className="text-lg font-bold text-gray-800">No specialists found for this exact filter</h3>
            <p className="text-sm text-gray-500 mt-1">Showing Pan-India verified specialists when viewing All Cities or switching categories.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                onClick={() => {
                  setActiveCity('All');
                  setSelectedCity?.('All cities');
                }}
                className="px-5 py-2.5 bg-[#e72e77] text-white rounded-xl font-bold text-xs"
              >
                Show All India ({selectedCat})
              </button>
              <button
                onClick={() => {
                  setSelectedCat('All Categories');
                  setActiveCity('All');
                  setSelectedCity?.('All cities');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 bg-gray-100 text-gray-800 rounded-xl font-bold text-xs"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
