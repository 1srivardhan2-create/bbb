import { useState } from 'react';
import { ArrowLeft, Search, Star, MapPin, Clock, Filter, ChevronDown } from 'lucide-react';
import { CAFES, Cafe } from '../utils/cafesData';

interface AllCafesPageProps {
  onNavigate: (page: string, data?: any) => void;
  onBack: () => void;
}

export default function AllCafesPage({ onNavigate, onBack }: AllCafesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'rating' | 'delivery' | 'price'>('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  // Filter and search cafes
  const filteredCafes = CAFES.filter(cafe => {
    const matchesSearch = cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         cafe.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         cafe.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Sort cafes based on selected filter
  const sortedCafes = [...filteredCafes].sort((a, b) => {
    switch (selectedFilter) {
      case 'rating':
        return b.rating - a.rating;
      case 'delivery':
        return parseInt(a.deliveryTime) - parseInt(b.deliveryTime);
      case 'price':
        return a.priceForTwo - b.priceForTwo;
      default:
        return 0;
    }
  });

  const filterOptions = [
    { value: 'all', label: 'All Cafes', icon: '🏪' },
    { value: 'rating', label: 'Highest Rated', icon: '⭐' },
    { value: 'delivery', label: 'Fastest Delivery', icon: '⚡' },
    { value: 'price', label: 'Price: Low to High', icon: '💰' },
  ];

  return (
    <div className="min-h-screen bg-[#fffbf5]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-[#0a0a0a]" />
            </button>
            <div>
              <h1 className="font-['Arial:Bold',sans-serif] text-[24px] text-[#0a0a0a]">
                All Cafes
              </h1>
              <p className="font-['Arial:Regular',sans-serif] text-[14px] text-gray-600">
                {sortedCafes.length} cafes available
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for cafes, cuisines, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#8b5943] font-['Arial:Regular',sans-serif] text-[16px] text-[#0a0a0a] placeholder:text-gray-400"
            />
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className="flex items-center gap-2 px-4 py-2 bg-[#8b5943] text-white rounded-full text-[14px] font-medium whitespace-nowrap transition-all hover:bg-[#7a4a35]"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilterMenu ? 'rotate-180' : ''}`} />
            </button>
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  setSelectedFilter(option.value as any);
                  setShowFilterMenu(false);
                }}
                className={`px-4 py-2 rounded-full text-[14px] font-medium whitespace-nowrap transition-all ${
                  selectedFilter === option.value
                    ? 'bg-[#8b5943] text-white'
                    : 'bg-white border border-gray-300 text-[#0a0a0a] hover:border-[#8b5943]'
                }`}
              >
                <span className="mr-1">{option.icon}</span>
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Dropdown Menu */}
      {showFilterMenu && (
        <div className="bg-white border-b border-gray-200 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <p className="font-['Arial:Bold',sans-serif] text-[14px] text-gray-700 mb-3">Sort By</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setSelectedFilter(option.value as any);
                    setShowFilterMenu(false);
                  }}
                  className={`p-4 rounded-xl text-left transition-all border-2 ${
                    selectedFilter === option.value
                      ? 'bg-[#8b5943]/10 border-[#8b5943]'
                      : 'bg-white border-gray-200 hover:border-[#8b5943]/50'
                  }`}
                >
                  <div className="text-[24px] mb-1">{option.icon}</div>
                  <p className="font-['Arial:Bold',sans-serif] text-[14px] text-[#0a0a0a]">
                    {option.label}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cafes Grid */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {sortedCafes.length === 0 ? (
          // Empty State
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <p className="font-['Arial:Bold',sans-serif] text-[20px] text-[#0a0a0a] mb-2">
              No cafes found
            </p>
            <p className="font-['Arial:Regular',sans-serif] text-[14px] text-gray-600">
              Try searching with different keywords
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedCafes.map((cafe) => (
              <div
                key={cafe.id}
                onClick={() => onNavigate('cafe-details', { cafeId: cafe.id })}
                className="bg-white rounded-[16px] shadow-md hover:shadow-2xl transition-all cursor-pointer overflow-hidden border border-gray-200 hover:scale-[1.03] active:scale-[0.98] group"
              >
                {/* Cafe Image */}
                <div className="relative h-[180px] overflow-hidden">
                  <img
                    src={cafe.image}
                    alt={cafe.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {cafe.isOpen ? (
                    <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1 rounded-full text-[12px] font-bold shadow-lg">
                      OPEN
                    </div>
                  ) : (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-[12px] font-bold shadow-lg">
                      CLOSED
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Cafe Info */}
                <div className="p-4">
                  <h3 className="font-['Arial:Bold',sans-serif] text-[18px] text-[#0a0a0a] mb-1 line-clamp-1">
                    {cafe.name}
                  </h3>
                  <p className="text-[13px] text-gray-600 mb-3 line-clamp-1">{cafe.cuisine}</p>

                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-['Arial:Bold',sans-serif] text-[14px] text-[#0a0a0a]">{cafe.rating}</span>
                      <span className="text-[12px] text-gray-500">({cafe.reviews})</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span className="text-[12px] font-medium">{cafe.deliveryTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-gray-600 mb-3">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="text-[12px] line-clamp-1">{cafe.location}</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-[13px] text-gray-600">
                      ₹{cafe.priceForTwo} for two
                    </span>
                    <span className="text-[12px] text-[#8b5943] font-medium">
                      {cafe.distance}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {cafe.tags.slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-0.5 bg-[rgba(139,89,67,0.1)] text-[#8b5943] text-[11px] rounded-full font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Info Banner */}
      {sortedCafes.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-[#8b5943] to-[#a88968] text-white py-3 shadow-lg z-10">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
            <p className="font-['Arial:Regular',sans-serif] text-[14px]">
              🎉 All cafes available for order and meetups
            </p>
            <button 
              onClick={onBack}
              className="bg-white text-[#8b5943] px-4 py-1.5 rounded-full text-[12px] font-bold hover:bg-gray-100 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
