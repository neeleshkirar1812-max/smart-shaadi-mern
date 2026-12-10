import React, { useState } from 'react';
import { initialVenues } from '../../data/venues.js';
import { categoryMatches } from '../../data/categoryHelper.js';

export const VERBATIM_FEATURED_VENDORS = initialVenues.filter(v => v.featured);

export default function WmgFeaturedVendors({
  vendors = [],
  selectedCity = 'All cities',
  onSelectVendor,
  onBookVendor,
  onToggleWishlist,
  wishlist = [],
  onViewAllVendors,
  showToast
}) {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All');
  const [showAllVendors, setShowAllVendors] = useState(false);

  const sourcePool = (Array.isArray(vendors) && vendors.length > 0 ? vendors : initialVenues).map(v => ({
    ...v,
    categoryDisplay: v.categoryDisplay || `${v.category}${v.locality ? `, ${v.locality}` : ''}, ${v.city}`,
    unit: v.unit || v.priceUnit || 'onwards',
    phone: v.phone || String(v.contact || '').replace(/\D/g, '')
  }));

  const normalizedCity = selectedCity === 'All cities' || selectedCity === 'All Cities' ? 'All' : selectedCity;
  const cityPool = normalizedCity === 'All'
    ? sourcePool
    : sourcePool.filter(v => (v.city || '').toLowerCase().includes(normalizedCity.toLowerCase()));

  const baseList = (cityPool.length > 0 ? cityPool : sourcePool);
  const featuredFirst = [
    ...baseList.filter(v => v.featured),
    ...baseList.filter(v => !v.featured)
  ];

  const displayList = featuredFirst.filter((v) => {
    if (activeCategoryFilter === 'All') return true;
    if (activeCategoryFilter === 'Venues') return categoryMatches(v.category, 'Venue');
    if (activeCategoryFilter === 'Makeup') return categoryMatches(v.category, 'Makeup Artist');
    if (activeCategoryFilter === 'Photography') return categoryMatches(v.category, 'Photographer');
    if (activeCategoryFilter === 'Decor') return categoryMatches(v.category, 'Decorator');
    if (activeCategoryFilter === 'Jewellery') return categoryMatches(v.category, 'Jewellery');
    return true;
  });

  const effectiveList = displayList.length > 0 ? displayList : featuredFirst.slice(0, 8);
  const visibleVendors = showAllVendors ? effectiveList.slice(0, 12) : effectiveList.slice(0, 4);

  const handleWhatsApp = (vendor, e) => {
    e.stopPropagation();
    const rawDigits = String(vendor.phone || vendor.contact || '').replace(/\D/g, '');
    const text = encodeURIComponent(
      `Hello ${vendor.name}! I found your verified profile (${vendor.city}) on SmartShaadi.com. I would like to check availability and request a quote.`
    );
    const url = rawDigits
      ? `https://wa.me/${rawDigits.startsWith('91') ? rawDigits : '91' + rawDigits}?text=${text}`
      : `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, '_blank');
  };

  return (
    <section className="py-12 bg-[#faf8f6] border-t border-b border-[#f0f0f0] font-sans" id="featured-venues">
      <div className="wmg-container">
        
        {/* Header & Category Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-[#2c2c2c]">
              Featured Vendors {normalizedCity !== 'All' ? `in ${normalizedCity}` : ''}
            </h2>
            <p className="text-[14px] text-[#777] mt-1">Handpicked and rated by thousands of verified couples</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Filter Chips */}
            <div className="flex flex-wrap items-center bg-white rounded-2xl sm:rounded-full p-1 border border-gray-200 text-xs font-semibold gap-1">
              {['All', 'Venues', 'Makeup', 'Photography', 'Decor', 'Jewellery'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full transition ${
                    activeCategoryFilter === cat
                      ? 'bg-[#e72e77] text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button 
              onClick={() => setShowAllVendors(!showAllVendors)}
              className="text-[#e72e77] font-bold text-[13px] hover:underline flex items-center space-x-1"
            >
              <span>{showAllVendors ? 'Show Less' : `View more (${effectiveList.length})`}</span>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>

            {onViewAllVendors && (
              <button
                onClick={onViewAllVendors}
                className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-[#e72e77]/30 text-[#e72e77] hover:bg-[#e72e77] hover:text-white transition"
              >
                All Cities Directory →
              </button>
            )}
          </div>
        </div>

        {/* Vendors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleVendors.map((vendor) => {
            const isWishlisted = wishlist.includes(vendor.id);
            return (
              <div 
                key={vendor.id}
                onClick={() => onSelectVendor?.(vendor)}
                className="bg-white rounded-xl overflow-hidden shadow-wmg border border-[#e8e8e8] flex flex-col justify-between group cursor-pointer hover:border-[#e72e77]/40 transition duration-300"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img 
                      alt={vendor.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                      src={vendor.image}
                    />
                    
                    {/* Star Rating Badge */}
                    <span className="absolute top-2.5 right-2.5 bg-black/75 text-white text-[12px] font-bold px-2 py-0.5 rounded flex items-center space-x-1 backdrop-blur-xs">
                      <span className="text-yellow-400">★</span>
                      <span>{vendor.rating}</span>
                    </span>

                    {/* Handpicked / Tag Badge */}
                    {vendor.tag && (
                      <span className="absolute bottom-2.5 left-2.5 bg-[#e72e77] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shadow-xs">
                        {vendor.tag}
                      </span>
                    )}

                    {/* Wishlist Heart Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist?.(vendor.id);
                        if (showToast) {
                          showToast(isWishlisted ? `Removed ${vendor.name} from saved` : `Saved ${vendor.name} to Board! ❤️`);
                        }
                      }}
                      className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition backdrop-blur-xs"
                    >
                      <span className={`text-xs ${isWishlisted ? 'text-[#e72e77]' : 'text-white'}`}>
                        {isWishlisted ? '♥' : '♡'}
                      </span>
                    </button>
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-[16px] text-[#2c2c2c] group-hover:text-[#e72e77] transition truncate">
                      {vendor.name}
                    </h3>
                    <p className="text-[12px] text-[#777] truncate">{vendor.categoryDisplay}</p>
                    <div className="mt-3 font-bold text-[15px] text-[#2c2c2c]">
                      {vendor.price} <span className="text-[11px] font-normal text-[#888]">{vendor.unit}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-4 pt-0 grid grid-cols-5 gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onBookVendor ? onBookVendor(vendor) : onSelectVendor?.(vendor);
                    }}
                    className="col-span-4 bg-[#e72e77] hover:bg-[#d11f67] text-white font-bold text-[13px] py-2.5 rounded-lg transition shadow-xs text-center"
                  >
                    Send Message
                  </button>
                  <button
                    onClick={(e) => handleWhatsApp(vendor, e)}
                    title="Chat on WhatsApp"
                    className="col-span-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center justify-center transition shadow-xs"
                  >
                    <span className="text-base">💬</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
