import React from 'react';
import { MapPin, ArrowRight, Sparkles } from 'lucide-react';

export const POPULAR_CITIES = [
  {
    name: 'Delhi NCR',
    subtitle: 'Banquets, Farmhouses & 5-Stars',
    count: '2,840+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/1/delhi.png',
    tag: 'Trending'
  },
  {
    name: 'Mumbai',
    subtitle: 'Seafront Lawns & Luxury Ballrooms',
    count: '1,920+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/6/bombay.png',
    tag: 'Bespoke'
  },
  {
    name: 'Bangalore',
    subtitle: 'Lush Gardens & Heritage Villas',
    count: '1,450+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/9/banglore.png',
    tag: 'Green Lawns'
  },
  {
    name: 'Jaipur',
    subtitle: 'Royal Havelis & Imperial Forts',
    count: '1,180+ Venues & Forts',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/17/jaipur.png',
    tag: 'Royal Heritage'
  },
  {
    name: 'Udaipur',
    subtitle: 'Lake Pichola Palaces & Royal Vivah',
    count: '780+ Heritage Palaces',
    image: 'https://image.wedmegood.com/resized/500X/uploads/option_image/368/heritage.jpg',
    tag: 'Crown Gem'
  },
  {
    name: 'Goa',
    subtitle: 'Sun-Kissed Beachfront Mandaps',
    count: '620+ Beach Resorts',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/16/goa.png',
    tag: 'Beach Vows'
  },
  {
    name: 'Hyderabad',
    subtitle: 'Nizami Grandeur & Historic Courtyards',
    count: '890+ Nizami Palaces',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/11/hyderabad.png',
    tag: 'Nizami Grandeur'
  },
  {
    name: 'Chennai',
    subtitle: 'Coastal Mandapams & Luxury Resorts',
    count: '740+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/10/chennai.png',
    tag: 'Temple Heritage'
  },
  {
    name: 'Kolkata',
    subtitle: 'Colonial Mansions & Grand Banquets',
    count: '810+ Heritage Spaces',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/12/kolkata.png',
    tag: 'City of Joy'
  },
  {
    name: 'Pune',
    subtitle: 'Hillview Resorts & Open Lawns',
    count: '650+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/7/pune.jpg',
    tag: 'Scenic Vows'
  },
  {
    name: 'Lucknow',
    subtitle: 'Nawabi Havelis & Royal Banquets',
    count: '540+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/22/lucknow.png',
    tag: 'Nawabi Grandeur'
  },
  {
    name: 'Chandigarh',
    subtitle: 'Lush Farmhouses & Modern Clubs',
    count: '490+ Venues',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/15/chandigarh.png',
    tag: 'Modern Chic'
  },
  {
    name: 'Ahmedabad',
    subtitle: 'Heritage Havelis & Party Plots',
    count: '610+ Spaces',
    image: 'https://image.wedmegood.com/resized/500X/uploads/city_image/14/ahmedabad.png',
    tag: 'Heritage Vivah'
  },
  {
    name: 'Jodhpur',
    subtitle: 'Golden Sandstone Forts & Palaces',
    count: '380+ Palaces',
    image: 'https://image.wedmegood.com/resized/300X/uploads/option_image/62/4-star-above-hotels.png',
    tag: 'Marwar Royalty'
  },
  {
    name: 'Jim Corbett',
    subtitle: 'Himalayan Forest & River Resorts',
    count: '240+ Resorts',
    image: 'https://image.wedmegood.com/resized/300X/uploads/option_image/67/resorts.jpg',
    tag: 'Nature Vows'
  },
  {
    name: 'Varanasi',
    subtitle: 'Sacred Ganga Ghat Palaces',
    count: '190+ Heritage Venues',
    image: 'https://image.wedmegood.com/resized/300X/uploads/option_image/368/heritage.jpg',
    tag: 'Spiritual Vivah'
  }
];

export default function WmgPopularCities({ selectedCity, onSelectCity }) {
  return (
    <section className="py-14 bg-[#FAF8F5] border-t border-gray-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E72E77] mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Destination Explorer</span>
            </div>
            <h2 className="font-serif text-3xl font-bold text-[#1A1715]">
              Popular Wedding Cities & Destinations
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Find palaces, 5-star banquet lawns, and beach resorts across India&apos;s most sought-after wedding hubs.
            </p>
          </div>
        </div>

        {/* 8-Card Circular/Card Explorer Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {POPULAR_CITIES.map((city) => {
            const isSelected = selectedCity.toLowerCase().includes(city.name.toLowerCase().split(' ')[0]);
            return (
              <button
                key={city.name}
                onClick={() => onSelectCity(city.name)}
                className={`flex flex-col items-center text-center p-3 rounded-2xl transition-all duration-300 group ${
                  isSelected
                    ? 'bg-white shadow-lg ring-2 ring-[#E72E77] scale-105'
                    : 'bg-white/80 hover:bg-white hover:shadow-md'
                }`}
              >
                {/* Circular Photo */}
                <div className="relative w-20 h-20 rounded-full overflow-hidden mb-2.5 ring-2 ring-gray-100 group-hover:ring-[#D4AF37] transition-all">
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-115 transition-transform duration-500"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#E72E77]/20 flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-[#E72E77] ring-2 ring-white" />
                    </div>
                  )}
                </div>

                <h4 className="text-xs font-bold text-[#1A1715] group-hover:text-[#E72E77] transition-colors leading-tight">
                  {city.name}
                </h4>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5">
                  {city.count}
                </p>
              </button>
            );
          })}
        </div>

      </div>
    </section>
  );
}
