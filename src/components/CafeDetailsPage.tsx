import { ArrowLeft, Star, MapPin, Clock, DollarSign, Phone, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Cafe } from '../utils/cafesData';
import POSMenuInterface from './POSMenuInterface';

interface CafeDetailsPageProps {
  cafe: Cafe;
  user: any;
  onBack: () => void;
  onNavigate: (page: string, data?: any) => void;
}

export default function CafeDetailsPage({ cafe, user, onBack, onNavigate }: CafeDetailsPageProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [orderItems, setOrderItems] = useState<any[]>([]);

  const handleOrderUpdate = (items: any[]) => {
    setOrderItems(items);
  };

  return (
    <div className="min-h-screen bg-[#fffbf5] pb-20">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[#be9d80] border-b border-black shadow-md">
        <div className="flex items-center justify-between px-4 py-3 h-[56px]">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-[15px] font-medium">Back</span>
          </button>
          <h1 className="text-white text-[16px] font-medium">Cafe Details</h1>
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <Share2 className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Cafe Hero Image */}
      <div className="relative h-[240px] md:h-[300px]">
        <img
          src={cafe.image}
          alt={cafe.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {cafe.isOpen ? (
          <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-[12px] font-medium">
            Open Now
          </div>
        ) : (
          <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-[12px] font-medium">
            Closed
          </div>
        )}
      </div>

      {/* Cafe Info */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-5">
          <h2 className="text-[24px] font-['Arial:Regular',_sans-serif] text-[#0a0a0a] mb-2">
            {cafe.name}
          </h2>
          
          <p className="text-[14px] text-gray-600 mb-3">{cafe.cuisine}</p>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="text-[14px] font-medium text-[#0a0a0a]">{cafe.rating}</span>
              <span className="text-[12px] text-gray-500">({cafe.reviews} reviews)</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-4 h-4" />
              <span className="text-[13px]">{cafe.deliveryTime}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-gray-600 mb-3">
            <MapPin className="w-4 h-4" />
            <span className="text-[13px]">{cafe.location} • {cafe.distance}</span>
          </div>

          <div className="flex items-center gap-1 text-gray-600">
            <DollarSign className="w-4 h-4" />
            <span className="text-[13px]">₹{cafe.priceForTwo} for two</span>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mt-4">
            {cafe.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-[rgba(139,89,67,0.1)] text-[#8b5943] text-[12px] rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* View Menu Button */}
      {!showMenu && (
        <div className="px-4 py-6">
          <button
            onClick={() => setShowMenu(true)}
            className="w-full bg-[#0a0a0a] text-white h-[52px] rounded-[16px] font-bold text-[16px] hover:bg-[#1a1a1a] transition-all shadow-md hover:shadow-xl flex items-center justify-center gap-2"
          >
            View Full Menu & Order
          </button>
        </div>
      )}

      {/* Ambiance Section - Cafe Photos */}
      {!showMenu && cafe.photos && cafe.photos.length > 0 && (
        <div className="px-4 py-6 bg-white border-t border-gray-200">
          <h3 className="text-[20px] font-['Arial:Regular',_sans-serif] text-[#0a0a0a] mb-4">
            Ambiance
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {cafe.photos.map((photo, index) => (
              <div
                key={index}
                className="relative aspect-square rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer"
              >
                <img
                  src={photo}
                  alt={`${cafe.name} ambiance ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
          {cafe.photos.length > 4 && (
            <p className="text-[13px] text-gray-500 text-center mt-3">
              Swipe to view all {cafe.photos.length} photos
            </p>
          )}
        </div>
      )}

      {/* Menu Section - Using POSMenuInterface */}
      {showMenu && (
        <div className="bg-white">
          <div className="sticky top-[56px] z-40 bg-[#8b5943] px-4 py-3 border-b border-[#7a4a35]">
            <div className="flex items-center justify-between">
              <h3 className="text-white text-[18px] font-medium">Menu & Order</h3>
              <button
                onClick={() => setShowMenu(false)}
                className="text-white text-[14px] hover:text-gray-200"
              >
                Close Menu
              </button>
            </div>
          </div>
          
          <POSMenuInterface
            menuItems={cafe.menu}
            orderItems={orderItems}
            onOrderUpdate={handleOrderUpdate}
            isAdmin={false}
            onConfirmOrder={() => {}}
            orderConfirmed={false}
          />
        </div>
      )}

      {/* Quick Preview - Menu Highlights */}
      {/* Removed Popular Items section */}
    </div>
  );
}