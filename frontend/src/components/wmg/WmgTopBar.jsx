import React, { useState, useEffect, useRef } from 'react';
import { Heart, Search, Check, MapPin, Menu, X } from 'lucide-react';

export const TOP_CITIES_LIST = [
  'All Cities',
  'Delhi NCR',
  'Mumbai',
  'Bangalore',
  'Jaipur',
  'Udaipur',
  'Goa',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Kolkata',
  'Lucknow'
];

export const CITIES_LIST = TOP_CITIES_LIST;

export const DESTINATION_CITIES_LIST = [
  'Udaipur',
  'Goa',
  'Jim Corbett',
  'Jaipur',
  'Mussoorie',
  'Kerala',
  'Jodhpur',
  'Agra',
  'Varanasi'
];

export const OTHER_POPULAR_CITIES = [
  'Nagpur',
  'Thane',
  'Surat',
  'Patna',
  'Raipur',
  'Coimbatore',
  'Gwalior',
  'Indore',
  'Dehradun',
  'Karnal',
  'Bhubaneswar',
  'Faridabad'
];

export const CITY_ICONS = {
  'Delhi NCR': 'https://image.wedmegood.com/resized/500X/uploads/city_image/1/delhi.png',
  'Mumbai': 'https://image.wedmegood.com/resized/500X/uploads/city_image/6/bombay.png',
  'Bangalore': 'https://image.wedmegood.com/resized/500X/uploads/city_image/9/banglore.png',
  'Hyderabad': 'https://image.wedmegood.com/resized/500X/uploads/city_image/11/hyderabad.png',
  'Chennai': 'https://image.wedmegood.com/resized/500X/uploads/city_image/10/chennai.png',
  'Kolkata': 'https://image.wedmegood.com/resized/500X/uploads/city_image/12/kolkata.png',
  'Jaipur': 'https://image.wedmegood.com/resized/500X/uploads/city_image/17/jaipur.png',
  'Goa': 'https://image.wedmegood.com/resized/500X/uploads/city_image/16/goa.png',
  'Pune': 'https://image.wedmegood.com/resized/500X/uploads/city_image/7/pune.jpg',
  'Lucknow': 'https://image.wedmegood.com/resized/500X/uploads/city_image/22/lucknow.png',
  'Chandigarh': 'https://image.wedmegood.com/resized/500X/uploads/city_image/15/chandigarh.png',
  'Ahmedabad': 'https://image.wedmegood.com/resized/500X/uploads/city_image/14/ahmedabad.png'
};

export default function WmgTopBar({
  currentView,
  setView,
  selectedCity,
  setSelectedCity,
  onOpenSearch,
  onOpenWishlist,
  wishlistCount = 0,
  user,
  onOpenAuth,
  onLogout,
  onScrollToSection,
  onOpenWriteReview,
  onOpenDownloadApp,
  onOpenGenie,
  onSelectVendorCategory,
  onSelectPhotoCategory
}) {
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [vendorsMenuOpen, setVendorsMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cityRef = useRef(null);
  const vendorsRef = useRef(null);

  const navigateAndClose = (viewName) => {
    setView(viewName);
    setVendorsMenuOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVendorCat = (cat = 'All Categories') => {
    if (onSelectVendorCategory) {
      onSelectVendorCategory(cat);
    } else {
      setView('vendors');
    }
    setVendorsMenuOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPhotoCat = (catId = 'all') => {
    if (onSelectPhotoCategory) {
      onSelectPhotoCategory(catId);
    } else {
      setView('photos-gallery');
    }
    setVendorsMenuOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (cityRef.current && !cityRef.current.contains(e.target)) {
        setCityDropdownOpen(false);
      }
      if (vendorsRef.current && !vendorsRef.current.contains(e.target)) {
        setVendorsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = (c) => {
    setSelectedCity(c === 'All Cities' ? 'All cities' : c);
    setCityDropdownOpen(false);
    setMobileMenuOpen(false);
    setCitySearchQuery('');
  };

  const currentDisplayCity = selectedCity === 'All cities' ? 'All Cities' : selectedCity;

  // Filtered cities based on search
  const allKnownCities = Array.from(new Set([...TOP_CITIES_LIST, ...DESTINATION_CITIES_LIST, ...OTHER_POPULAR_CITIES]));
  const filteredCities = citySearchQuery.trim()
    ? allKnownCities.filter((c) => c.toLowerCase().includes(citySearchQuery.toLowerCase()))
    : TOP_CITIES_LIST;

  return (
    <>
      {/* 1. TOP UTILITY HEADER BAR */}
      <div className="bg-white border-b border-[#f0f0f0] text-[12px] py-1.5 px-4 hidden md:block font-sans">
        <div className="wmg-container flex items-center justify-between text-[#727272]">
          <div className="flex items-center space-x-1">
            <span className="text-[#e72e77] text-[13px] font-bold">♥</span>
            <span className="font-medium text-[#555]">India&apos;s Favourite Wedding Planning Platform</span>
          </div>
          <div className="flex items-center space-x-6 font-medium">
            <button 
              onClick={() => onOpenWriteReview ? onOpenWriteReview() : onOpenAuth?.('couple')}
              className="hover:text-[#e72e77] flex items-center space-x-1 transition"
            >
              <span className="material-symbols-outlined text-[15px] text-[#e72e77]">edit_note</span>
              <span>Write A Review</span>
            </button>
            <button 
              onClick={() => onOpenDownloadApp ? onOpenDownloadApp() : onScrollToSection?.('app-download')}
              className="hover:text-[#e72e77] flex items-center space-x-1 transition"
            >
              <span className="material-symbols-outlined text-[15px] text-[#e72e77]">install_mobile</span>
              <span>Download App</span>
            </button>
            <button 
              onClick={() => onOpenAuth?.('vendor')}
              className="hover:text-[#e72e77] flex items-center space-x-1 transition"
            >
              <span className="material-symbols-outlined text-[15px]">storefront</span>
              <span>Register as a Vendor</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. PRIMARY LOGO & NAVIGATION HEADER */}
      <header className="sticky top-0 z-50 bg-[#e72e77] text-white shadow-md font-sans w-full">
        <div className="wmg-container w-full flex items-center justify-between h-[64px] gap-1.5 sm:gap-3">
          
          {/* Left: Logo & City Selector */}
          <div className="flex items-center space-x-2 lg:space-x-3 xl:space-x-4 shrink-0">
            <button 
              onClick={() => setView('discover')}
              className="flex items-center space-x-1.5 sm:space-x-2 text-white focus:outline-none shrink-0"
            >
              {/* SmartShaadi.com Vector Butterfly Monogram */}
              <svg className="w-6 h-6 sm:w-7 sm:h-7 xl:w-8 xl:h-8 fill-current shrink-0" viewBox="0 0 32 32">
                <path d="M16 14.5c-2.8-4-6.8-6.5-11-6.5-2.8 0-5 2.2-5 5s2.2 5 5 5c2.5 0 5-1 7-2.8v1.6c0 4.2-2.5 8.2-6.5 10.7-1.8 1.1-2.4 3.5-1.3 5.3 1.1 1.8 3.5 2.4 5.3 1.3 5.8-3.7 9.5-9.8 9.5-16.6v-3zM16 14.5c2.8-4 6.8-6.5 11-6.5 2.8 0 5 2.2 5 5s-2.2 5-5 5c-2.5 0-5-1-7-2.8v1.6c0 4.2 2.5 8.2 6.5 10.7 1.8 1.1 2.4 3.5 1.3 5.3-1.1 1.8-3.5 2.4-5.3 1.3-5.8-3.7-9.5-9.8-9.5-16.6v-3z"></path>
              </svg>
              <span className="text-[16px] sm:text-[18px] lg:text-[19px] xl:text-2xl font-bold tracking-tight text-white font-sans whitespace-nowrap">SmartShaadi.com</span>
            </button>

            {/* City Dropdown Selector (Visible in header bar from sm+; included in drawer on mobile) */}
            <div className="relative hidden sm:block shrink-0" ref={cityRef}>
              <button 
                onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                className="bg-[#d11f67] hover:bg-[#b81857] text-white text-[12px] xl:text-[13px] font-semibold py-1.5 px-2.5 xl:px-3.5 rounded-full flex items-center space-x-1 transition shadow-xs whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                <span id="active-city-label">{currentDisplayCity}</span>
                <span className="material-symbols-outlined text-[16px]">keyboard_arrow_down</span>
              </button>

              {cityDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white text-[#4a4a4a] rounded-xl shadow-dropdown py-3 border border-[#eee] z-50 animate-in fade-in max-h-[460px] overflow-y-auto">
                  
                  {/* City Search Input */}
                  <div className="px-3 pb-2 border-b border-gray-100">
                    <div className="flex items-center bg-[#f8f8f8] rounded-lg px-2.5 py-1.5 border border-gray-200">
                      <Search className="w-3.5 h-3.5 text-gray-400 mr-2" />
                      <input
                        type="text"
                        placeholder="Search city..."
                        value={citySearchQuery}
                        onChange={(e) => setCitySearchQuery(e.target.value)}
                        className="bg-transparent text-xs outline-none w-full text-gray-800"
                        autoFocus
                      />
                    </div>
                  </div>

                  {citySearchQuery.trim() ? (
                    <div className="py-1">
                      <div className="px-3 py-1 text-[11px] font-bold text-[#888] uppercase tracking-wider">
                        Search Results
                      </div>
                      {filteredCities.length > 0 ? (
                        filteredCities.map((c) => (
                          <button
                            key={c}
                            onClick={() => handleSelectCity(c)}
                            className={`w-full text-left px-3.5 py-2 text-[13px] flex items-center justify-between font-medium hover:bg-pink-50 hover:text-[#e72e77] transition ${
                              currentDisplayCity === c ? 'bg-pink-50 text-[#e72e77] font-bold' : ''
                            }`}
                          >
                            <span>{c}</span>
                            {currentDisplayCity === c && <Check className="w-3.5 h-3.5 text-[#e72e77]" />}
                          </button>
                        ))
                      ) : (
                        <p className="px-3.5 py-2 text-xs text-gray-400">No matching cities found</p>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Top Hubs */}
                      <div className="py-1">
                        <div className="px-3.5 py-1 text-[11px] font-bold text-[#888] uppercase tracking-wider">
                          Top Hubs
                        </div>
                        {TOP_CITIES_LIST.map((c) => (
                          <button
                            key={c}
                            onClick={() => handleSelectCity(c)}
                            className={`w-full text-left px-3.5 py-1.5 text-[13px] flex items-center justify-between font-medium hover:bg-pink-50 hover:text-[#e72e77] transition ${
                              currentDisplayCity === c ? 'bg-pink-50 text-[#e72e77] font-bold' : ''
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              {CITY_ICONS[c] ? (
                                <img src={CITY_ICONS[c]} alt="" className="w-5 h-5 rounded-full object-cover shrink-0" />
                              ) : (
                                <span className="w-5 h-5 rounded-full bg-pink-100 text-[#e72e77] flex items-center justify-center text-[10px] font-bold">📍</span>
                              )}
                              <span>{c}</span>
                            </div>
                            {currentDisplayCity === c && <Check className="w-3.5 h-3.5 text-[#e72e77]" />}
                          </button>
                        ))}
                      </div>

                      {/* Destination Wedding Hubs */}
                      <div className="py-1 border-t border-gray-100">
                        <div className="px-3.5 py-1 text-[11px] font-bold text-[#b38600] uppercase tracking-wider">
                          Destination Weddings
                        </div>
                        {DESTINATION_CITIES_LIST.slice(0, 5).map((c) => (
                          <button
                            key={c}
                            onClick={() => handleSelectCity(c)}
                            className={`w-full text-left px-3.5 py-1.5 text-[12px] flex items-center justify-between font-medium hover:bg-amber-50 hover:text-[#b38600] transition ${
                              currentDisplayCity === c ? 'bg-amber-50 text-[#b38600] font-bold' : ''
                            }`}
                          >
                            <span>🏰 {c}</span>
                            {currentDisplayCity === c && <Check className="w-3.5 h-3.5 text-[#b38600]" />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Center & Right Navigation Links with Full Mega-Menu */}
          <nav className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 h-full shrink-0">
            <button 
              onClick={() => navigateAndClose('venues')}
              className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition ${
                currentView === 'venues' ? 'bg-[#b81857] text-white shadow-inner border-b-2 border-white' : 'hover:bg-[#d11f67]'
              }`}
            >
              Venues
            </button>

            {/* VENDORS DROPDOWN TRIGGER (Exact Mega Menu) */}
            <div 
              className="relative group h-full shrink-0"
              ref={vendorsRef}
              onMouseEnter={() => setVendorsMenuOpen(true)}
              onMouseLeave={() => setVendorsMenuOpen(false)}
            >
              <button 
                onClick={() => openVendorCat('All Categories')}
                className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition text-white ${
                  currentView === 'vendors' ? 'bg-[#b81857] shadow-inner border-b-2 border-white' : 'bg-[#d11f67] hover:bg-[#b81857]'
                }`}
              >
                <span>Vendors</span>
              </button>

              {/* MEGA MENU OVERLAY (4 COLUMNS) */}
              {vendorsMenuOpen && (
                <div className="absolute left-[-200px] top-[64px] w-[980px] bg-white text-[#2c2c2c] shadow-dropdown border-t border-[#f0f0f0] rounded-b-lg p-6 grid grid-cols-4 gap-6 z-50 text-[13px] text-left">
                  {/* Col 1 */}
                  <div className="space-y-4">
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Photographers</span>
                      <button onClick={() => openVendorCat('Photographers')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Photographers</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Makeup</span>
                      <button onClick={() => openVendorCat('Bridal Makeup')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Bridal Makeup Artists</button>
                      <button onClick={() => openVendorCat('Bridal Makeup')} className="text-[#555] hover:text-[#e72e77] flex items-center py-0.5 text-left w-full font-medium">
                        Family Makeup <span className="wmg-service-tag">SMARTSHAADI.COM</span>
                      </button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Planning &amp; Decor</span>
                      <button onClick={() => openVendorCat('Planning & Decor')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Wedding Planners</button>
                      <button onClick={() => openVendorCat('Planning & Decor')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Decorators</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Virtual Planning</span>
                      <button onClick={() => navigateAndClose('genie-page')} className="text-[#555] hover:text-[#e72e77] flex items-center py-0.5 text-left w-full font-medium">
                        Virtual Planning <span className="wmg-service-tag">SMARTSHAADI.COM</span>
                      </button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Mehndi</span>
                      <button onClick={() => openVendorCat('Mehndi Artists')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Mehendi Artists</button>
                    </div>
                  </div>

                  {/* Col 2 */}
                  <div className="space-y-4">
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Music &amp; Dance</span>
                      <button onClick={() => openVendorCat('Music & Dance')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">DJs</button>
                      <button onClick={() => openVendorCat('Music & Dance')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Sangeet Choreographer</button>
                      <button onClick={() => openVendorCat('Music & Dance')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Wedding Entertainment</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Invites &amp; Gifts</span>
                      <button onClick={() => openVendorCat('Invitations')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Invitations</button>
                      <button onClick={() => openVendorCat('Invitations')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Favors &amp; Gifting</button>
                      <button onClick={() => openVendorCat('Invitations')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Trousseau Packing</button>
                      <button onClick={() => navigateAndClose('e-invites-page')} className="text-[#e72e77] font-bold block pt-1 hover:underline text-[12px] text-left w-full">Open Digital E-Invites →</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Food</span>
                      <button onClick={() => openVendorCat('Catering Services')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Catering Services</button>
                      <button onClick={() => openVendorCat('Catering Services')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Cake</button>
                      <button onClick={() => openVendorCat('Catering Services')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Chaat &amp; Food Stalls</button>
                      <button onClick={() => openVendorCat('Catering Services')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Bartenders</button>
                      <button onClick={() => openVendorCat('Catering Services')} className="text-[#e72e77] font-bold block pt-1 hover:underline text-[12px] text-left w-full">View All Food</button>
                    </div>
                  </div>

                  {/* Col 3 */}
                  <div className="space-y-4">
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Pre Wedding Shoot</span>
                      <button onClick={() => openPhotoCat('prewedding')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Pre Wedding Shoot Locations</button>
                      <button onClick={() => openVendorCat('Photographers')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Pre Wedding Photographers</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Bridal Wear</span>
                      <button onClick={() => openVendorCat('Bridal Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Bridal Lehengas</button>
                      <button onClick={() => openPhotoCat('sarees')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Kanjeevaram / Silk Sarees</button>
                      <button onClick={() => openVendorCat('Bridal Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Cocktail Gowns</button>
                      <button onClick={() => openVendorCat('Bridal Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Trousseau Sarees</button>
                      <button onClick={() => openVendorCat('Bridal Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Bridal Lehenga on Rent</button>
                      <button onClick={() => openVendorCat('Bridal Wear')} className="text-[#e72e77] font-bold block pt-1 hover:underline text-[12px] text-left w-full">View All Bridal Wear</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Groom Wear</span>
                      <button onClick={() => openVendorCat('Groom Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Sherwani</button>
                      <button onClick={() => openVendorCat('Groom Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Wedding Suits / Tuxes</button>
                      <button onClick={() => openVendorCat('Groom Wear')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Sherwani On Rent</button>
                      <button onClick={() => openVendorCat('Groom Wear')} className="text-[#e72e77] font-bold block pt-1 hover:underline text-[12px] text-left w-full">View All Groom Wear</button>
                    </div>
                  </div>

                  {/* Col 4 */}
                  <div className="space-y-4">
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Jewellery &amp; Accessories</span>
                      <button onClick={() => openVendorCat('Jewellery')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Jewellery</button>
                      <button onClick={() => openVendorCat('Jewellery')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Flower Jewellery</button>
                      <button onClick={() => openVendorCat('Jewellery')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Jewellery On Rent</button>
                      <button onClick={() => openVendorCat('Jewellery')} className="text-[#e72e77] font-bold block pt-1 hover:underline text-[12px] text-left w-full">View All Jewellery</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Pandits</span>
                      <button onClick={() => openVendorCat('Pandits')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Wedding Pandits &amp; Officiants</button>
                    </div>
                    <div>
                      <span className="font-bold text-[#e72e77] text-[14px] block mb-1">Bridal Grooming</span>
                      <button onClick={() => navigateAndClose('genie-page')} className="text-[#555] hover:text-[#e72e77] block py-0.5 text-left w-full font-medium">Beauty and Wellness</button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={() => openPhotoCat('all')}
              className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition ${
                currentView === 'photos-gallery' ? 'bg-[#b81857] text-white shadow-inner border-b-2 border-white' : 'hover:bg-[#d11f67]'
              }`}
            >
              Photos
            </button>

            <button 
              onClick={() => navigateAndClose('real-weddings-page')}
              className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition ${
                currentView === 'real-weddings-page' ? 'bg-[#b81857] text-white shadow-inner border-b-2 border-white' : 'hover:bg-[#d11f67]'
              }`}
            >
              Real Weddings
            </button>

            <button 
              onClick={() => navigateAndClose('blog-page')}
              className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition ${
                currentView === 'blog-page' ? 'bg-[#b81857] text-white shadow-inner border-b-2 border-white' : 'hover:bg-[#d11f67]'
              }`}
            >
              Blog
            </button>

            <button 
              onClick={() => navigateAndClose('e-invites-page')}
              className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition ${
                currentView === 'e-invites-page' ? 'bg-[#b81857] text-white shadow-inner border-b-2 border-white' : 'hover:bg-[#d11f67]'
              }`}
            >
              E-Invites
            </button>

            <button 
              onClick={() => navigateAndClose('genie-page')}
              className={`h-full px-2 xl:px-3.5 flex items-center text-[13px] xl:text-[14px] font-semibold whitespace-nowrap transition space-x-1 ${
                currentView === 'genie-page' ? 'bg-[#b81857] text-white shadow-inner border-b-2 border-white' : 'hover:bg-[#d11f67]'
              }`}
            >
              <span>Genie</span>
              <span className="bg-white text-[#e72e77] text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">NEW</span>
            </button>
          </nav>

          {/* Right Action CTAs */}
          <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
            <button 
              onClick={onOpenSearch}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-[#d11f67] flex items-center justify-center transition text-white"
              title="Search"
            >
              <span className="material-symbols-outlined text-[19px] sm:text-[20px]">search</span>
            </button>

            <button
              onClick={onOpenWishlist}
              className="relative p-1.5 sm:p-2 rounded-full hover:bg-[#d11f67] text-white transition"
              title="Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-white' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-white text-[#e72e77] text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </button>

            {!user ? (
              <button 
                onClick={() => onOpenAuth('couple')}
                className="bg-white text-[#e72e77] hover:bg-pink-50 font-bold text-[12px] sm:text-[13px] px-3 sm:px-5 py-1.5 sm:py-2 rounded-full transition shadow-sm whitespace-nowrap"
              >
                Log In
              </button>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => navigateAndClose(user.role === 'couple' ? 'planner' : user.role === 'vendor' ? 'vendor-portal' : 'admin')}
                  className="bg-white text-[#e72e77] font-bold text-xs px-2.5 sm:px-3 py-1.5 rounded-full whitespace-nowrap max-w-[135px] truncate"
                  title={user.name}
                >
                  {user.role === 'vendor'
                    ? user.name.replace(/^The\s+/i, '').split(' ').slice(0, 2).join(' ')
                    : user.role === 'couple'
                      ? user.name
                      : user.name.split(' ')[0]}
                </button>
                <button
                  onClick={onLogout}
                  className="text-white hover:text-pink-200 text-xs font-semibold hidden sm:inline whitespace-nowrap"
                >
                  Sign Out
                </button>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-[#d11f67] flex items-center justify-center transition text-white shrink-0"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white text-[#2c2c2c] border-t border-pink-200 shadow-2xl px-4 py-4 space-y-3 animate-in fade-in max-h-[85vh] overflow-y-auto">
            {/* Mobile City Selector */}
            <div className="flex items-center justify-between gap-2 bg-[#FAF8F5] border border-gray-200 rounded-xl px-3 py-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#e72e77]">
                <MapPin className="w-3.5 h-3.5" />
                <span>City:</span>
              </div>
              <select
                value={currentDisplayCity}
                onChange={(e) => handleSelectCity(e.target.value)}
                aria-label="Select Mobile City"
                className="bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#2c2c2c] outline-none focus:border-[#e72e77]"
              >
                {allKnownCities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => navigateAndClose('venues')} className={`p-2.5 rounded-xl text-xs font-bold text-left border ${currentView === 'venues' ? 'bg-pink-50 border-[#e72e77] text-[#e72e77]' : 'bg-[#FAF8F5] border-gray-200'}`}>🏰 Venues</button>
              <button onClick={() => openVendorCat('All Categories')} className={`p-2.5 rounded-xl text-xs font-bold text-left border ${currentView === 'vendors' ? 'bg-pink-50 border-[#e72e77] text-[#e72e77]' : 'bg-[#FAF8F5] border-gray-200'}`}>✨ Vendors</button>
              <button onClick={() => openPhotoCat('all')} className={`p-2.5 rounded-xl text-xs font-bold text-left border ${currentView === 'photos-gallery' ? 'bg-pink-50 border-[#e72e77] text-[#e72e77]' : 'bg-[#FAF8F5] border-gray-200'}`}>📸 Photos</button>
              <button onClick={() => navigateAndClose('real-weddings-page')} className={`p-2.5 rounded-xl text-xs font-bold text-left border ${currentView === 'real-weddings-page' ? 'bg-pink-50 border-[#e72e77] text-[#e72e77]' : 'bg-[#FAF8F5] border-gray-200'}`}>💍 Real Weddings</button>
              <button onClick={() => navigateAndClose('blog-page')} className={`p-2.5 rounded-xl text-xs font-bold text-left border ${currentView === 'blog-page' ? 'bg-pink-50 border-[#e72e77] text-[#e72e77]' : 'bg-[#FAF8F5] border-gray-200'}`}>📝 Blog</button>
              <button onClick={() => navigateAndClose('e-invites-page')} className={`p-2.5 rounded-xl text-xs font-bold text-left border ${currentView === 'e-invites-page' ? 'bg-pink-50 border-[#e72e77] text-[#e72e77]' : 'bg-[#FAF8F5] border-gray-200'}`}>💌 E-Invites</button>
            </div>
            <button onClick={() => navigateAndClose('genie-page')} className="w-full p-3 rounded-xl bg-gradient-to-r from-[#e72e77] to-[#b81857] text-white text-xs font-bold flex items-center justify-between">
              <span>👑 SmartShaadi.com Free Genie Concierge</span>
              <span className="bg-white text-[#e72e77] text-[9px] px-1.5 py-0.5 rounded uppercase">NEW</span>
            </button>
            <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-3 text-xs font-semibold text-[#555]">
              <button onClick={() => { setMobileMenuOpen(false); onOpenWriteReview?.(); }} className="hover:text-[#e72e77]">✍️ Write A Review</button>
              <button onClick={() => { setMobileMenuOpen(false); onOpenDownloadApp?.(); }} className="hover:text-[#e72e77]">📲 Download App</button>
              <button onClick={() => { setMobileMenuOpen(false); onOpenAuth?.('vendor'); }} className="hover:text-[#e72e77]">🏪 Vendor Login</button>
              {user && <button onClick={() => { setMobileMenuOpen(false); onLogout?.(); }} className="text-rose-600 font-bold">Sign Out</button>}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
