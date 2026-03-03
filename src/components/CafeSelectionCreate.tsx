import { useState } from 'react';
import { ArrowRight, Users, Coffee, MapPin, Star, Check, Search, X, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';

interface CafeSelectionCreateProps {
  user: any;
  meetupData: {
    adminName: string;
    date: string;
    time: string;
    adminId: string;
    joinCode: string;
  };
  onNavigate: (page: string, data?: any) => void;
  onBack: () => void;
}

// Mock cafe data
const CAFES = [
  {
    id: 'cafe-1',
    name: 'Café Mocha',
    costPerPerson: 250,
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400',
    location: 'Koramangala',
    rating: 4.5,
    ambience: 'Cozy & Warm'
  },
  {
    id: 'cafe-2',
    name: 'The Coffee Bean',
    costPerPerson: 180,
    image: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=400',
    location: 'Indiranagar',
    rating: 4.3,
    ambience: 'Minimalist'
  },
  {
    id: 'cafe-3',
    name: 'Brew & Bites',
    costPerPerson: 300,
    image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400',
    location: 'HSR Layout',
    rating: 4.7,
    ambience: 'Premium'
  },
  {
    id: 'cafe-4',
    name: 'Urban Grind',
    costPerPerson: 220,
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400',
    location: 'Whitefield',
    rating: 4.4,
    ambience: 'Modern'
  },
  {
    id: 'cafe-5',
    name: 'Espresso House',
    costPerPerson: 200,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
    location: 'MG Road',
    rating: 4.6,
    ambience: 'Classic'
  },
  {
    id: 'cafe-6',
    name: 'Chai & Chatter',
    costPerPerson: 150,
    image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400',
    location: 'Jayanagar',
    rating: 4.2,
    ambience: 'Casual'
  },
];

// Mock members
const MOCK_MEMBERS = [
  { id: 'user-1', name: 'Alex', avatarEmoji: '👨' },
  { id: 'user-2', name: 'Sarah', avatarEmoji: '👩' },
  { id: 'user-3', name: 'Mike', avatarEmoji: '👨‍💼' },
  { id: 'user-4', name: 'Emma', avatarEmoji: '👩‍💻' },
];

export default function CafeSelectionCreate({ user, meetupData, onNavigate, onBack }: CafeSelectionCreateProps) {
  const [votingEnabled, setVotingEnabled] = useState(true);
  const [selectedCafes, setSelectedCafes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const formatDate = (dateStr: string) => {
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeStr: string) => {
    return new Date(`2000-01-01T${timeStr}`).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  };

  const handleToggleVoting = () => {
    setVotingEnabled(!votingEnabled);
    setSelectedCafes([]);
    toast.success(votingEnabled ? 'Voting disabled - Select 1 cafe' : 'Voting enabled - Select 3 cafes');
  };

  const handleSelectCafe = (cafeId: string) => {
    if (votingEnabled) {
      if (selectedCafes.includes(cafeId)) {
        setSelectedCafes(selectedCafes.filter(id => id !== cafeId));
      } else {
        if (selectedCafes.length < 3) {
          setSelectedCafes([...selectedCafes, cafeId]);
        } else {
          toast.error('You can only select 3 cafes for voting');
        }
      }
    } else {
      setSelectedCafes([cafeId]);
    }
  };

  const handleContinue = () => {
    const maxSelection = votingEnabled ? 3 : 1;
    const minSelection = votingEnabled ? 3 : 1;

    if (selectedCafes.length < minSelection) {
      toast.error(`Please select ${votingEnabled ? '3 cafes' : '1 cafe'}`);
      return;
    }

    const selectedCafeObjects = CAFES.filter(cafe => selectedCafes.includes(cafe.id));

    const completeData = {
      ...meetupData,
      votingEnabled,
      selectedCafes: selectedCafeObjects,
      members: MOCK_MEMBERS,
    };

    if (votingEnabled) {
      onNavigate('cafe-voting-create', completeData);
    } else {
      toast.success(`${selectedCafeObjects[0].name} selected!`);
      onNavigate('meetup-chat-billing', completeData);
    }
  };

  const filteredCafes = CAFES.filter(cafe => {
    const searchLower = searchQuery.toLowerCase();
    return (
      cafe.name.toLowerCase().includes(searchLower) ||
      cafe.location.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="min-h-screen bg-[#fffbf5] pb-32">
      {/* Brown Gradient Background */}
      <div 
        className="absolute top-0 left-0 right-0 h-full -z-10"
        style={{ 
          background: "linear-gradient(180deg, #967259 0%, #c9b5a0 100%)" 
        }}
      />

      {/* Header with Back Button and Title */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-[#0a0a0a] hover:text-[#525252] transition-colors font-['Arial:Regular',sans-serif] text-[16px] flex items-center gap-2"
          >
            ← Back
          </button>
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-[#a8825d]" />
            <h1 className="font-['Arial:Bold',sans-serif] text-[18px] text-[#0a0a0a]">Select Café</h1>
          </div>
          <div className="w-20"></div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#00c950] text-white flex items-center justify-center shadow-sm">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 20 20">
                <path d="M16.6667 5L7.50004 14.1667L3.33337 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="font-['Arial:Bold',sans-serif] text-[14px] text-[#0a0a0a]">Details</span>
          </div>
          <div className="w-20 h-0.5 bg-[#00c950]"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#00c950] text-white flex items-center justify-center shadow-sm">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 20 20">
                <path d="M16.6667 5L7.50004 14.1667L3.33337 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="font-['Arial:Bold',sans-serif] text-[14px] text-[#0a0a0a]">Code</span>
          </div>
          <div className="w-20 h-0.5 bg-[#00c950]"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#c9b5a0] text-[#0a0a0a] flex items-center justify-center shadow-sm">
              <span className="font-['Arial:Bold',sans-serif] text-[16px]">3</span>
            </div>
            <span className="font-['Arial:Bold',sans-serif] text-[14px] text-[#0a0a0a]">Café</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6">
        {/* Meetup Info Card */}
        <div className="bg-gradient-to-b from-[#f5ebe0] to-[#e3d5ca] rounded-2xl p-6 mb-6 border border-[#be9d80]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-5 h-5 text-[#be9d80]" />
                <h3 className="font-['Arial:Bold',sans-serif] text-[18px] text-[#101828]">
                  {meetupData.adminName}'s Meetup
                </h3>
              </div>
              <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153]">
                {formatDate(meetupData.date)} • {formatTime(meetupData.time)}
              </p>
            </div>
            <div className="bg-white rounded-2xl px-4 py-2 shadow-sm">
              <p className="font-['Consolas:Bold',sans-serif] text-[16px] text-[#be9d80] tracking-widest">
                {meetupData.joinCode}
              </p>
            </div>
          </div>
          
          <div className="border-t border-[rgba(190,157,128,0.3)] pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-[#364153]" />
              <span className="font-['Arial:Bold',sans-serif] text-[14px] text-[#364153]">
                Members ({MOCK_MEMBERS.length})
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {MOCK_MEMBERS.map((member) => (
                <div
                  key={member.id}
                  className="bg-white rounded-full px-3 py-2 shadow-sm flex items-center gap-2"
                >
                  <span className="text-[18px]">{member.avatarEmoji}</span>
                  <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153]">{member.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Enable Voting Toggle */}
        <div className="bg-white rounded-2xl p-6 border border-[#e5e7eb] shadow-sm mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-['Arial:Bold',sans-serif] text-[18px] text-[#101828] mb-1">
                Enable Voting
              </h3>
              <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#4a5565]">
                Select 3 cafés for members to vote
              </p>
            </div>
            <button
              onClick={handleToggleVoting}
              className={`relative w-16 h-8 rounded-full transition-colors ${
                votingEnabled ? 'bg-[#00c950]' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                  votingEnabled ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#2c1810]" />
          <input
            type="text"
            placeholder="Search cafés by name or area"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-[#a8825d] rounded-2xl focus:outline-none focus:border-[#8b5943] font-['Arial:Regular',sans-serif] text-[16px] text-[#2c1810] placeholder:text-[#2c1810] bg-[rgba(168,130,93,0.15)]"
          />
        </div>

        {/* Select Cafes Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-['Arial:Bold',sans-serif] text-[18px] text-[#101828]">
              Select 3 Cafés
            </h2>
            <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#1e1e1e]">
              {selectedCafes.length} / 3 selected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCafes.map(cafe => {
              const isSelected = selectedCafes.includes(cafe.id);
              return (
                <button
                  key={cafe.id}
                  onClick={() => handleSelectCafe(cafe.id)}
                  className={`relative bg-white rounded-2xl border-2 overflow-hidden transition-all text-left hover:shadow-lg ${
                    isSelected
                      ? 'border-[#00c950] shadow-md scale-[1.02]'
                      : 'border-[#e5e7eb] hover:border-[#8b5943]'
                  }`}
                >
                  {/* Image */}
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={cafe.image}
                      alt={cafe.name}
                      className="w-full h-full object-cover"
                    />
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-8 h-8 bg-[#00c950] rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 20 20">
                          <path d="M16.6667 5L7.50004 14.1667L3.33337 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h4 className="font-['Arial:Bold',sans-serif] text-[16px] text-[#101828] mb-2">{cafe.name}</h4>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#4a5565]" />
                        <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#4a5565]">{cafe.location}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 fill-[#FFB900] text-[#FFB900]" />
                        <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#4a5565]">{cafe.rating}</span>
                        <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#99a1af]">•</span>
                        <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#6a7282]">{cafe.ambience}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                        <span className="font-['Arial:Bold',sans-serif] text-[16px] text-[#be9d80]">₹{cafe.costPerPerson}</span>
                        <span className="font-['Arial:Regular',sans-serif] text-[14px] text-[#6a7282]">per person</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {filteredCafes.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No cafés found matching your search</p>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Bottom Button */}
      <div className="fixed bottom-0 left-0 right-0 py-4 z-20 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <button
            onClick={handleContinue}
            disabled={selectedCafes.length < (votingEnabled ? 3 : 1)}
            className="w-full py-4 bg-[#c9b5a0] text-[#0a0a0a] rounded-2xl font-['Arial:Bold',sans-serif] text-[16px] hover:bg-[#b8a490] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            Send for Voting →
          </button>
        </div>
      </div>
    </div>
  );
}