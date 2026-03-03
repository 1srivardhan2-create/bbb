import { useState } from 'react';
import { Coffee, Users, Key } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface JoinMeetupProps {
  onNavigate: (page: string, data?: any) => void;
  onBack: () => void;
}

// Mock meetup database
const MOCK_MEETUPS = {
  'ABC123': {
    adminName: 'Sarah Wilson',
    adminId: 'admin-1',
    date: '2025-12-28',
    time: '16:00',
    joinCode: 'ABC123',
    hasVoting: true,
    selectedCafes: [
      {
        id: 'cafe-1',
        name: 'Brew & Beans',
        address: 'MG Road, Bangalore',
        distance: '2.3 km',
        rating: 4.5,
        costPerPerson: '350-450',
        ambience: 'Cozy & Rustic',
        image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400',
      },
      {
        id: 'cafe-2',
        name: 'Coffee Culture',
        address: 'Indiranagar, Bangalore',
        distance: '3.1 km',
        rating: 4.7,
        costPerPerson: '400-550',
        ambience: 'Modern & Vibrant',
        image: 'https://images.unsplash.com/photo-1559496417-e7f25c7e4f09?w=400',
      },
      {
        id: 'cafe-3',
        name: 'The Daily Grind',
        address: 'Koramangala, Bangalore',
        distance: '1.8 km',
        rating: 4.3,
        costPerPerson: '300-400',
        ambience: 'Minimalist & Quiet',
        image: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=400',
      },
    ],
    members: [
      { id: 'member-1', name: 'Sarah Wilson', avatarEmoji: '👩‍💼' },
      { id: 'member-2', name: 'Mike Chen', avatarEmoji: '👨‍💻' },
      { id: 'member-3', name: 'Emily Davis', avatarEmoji: '👩‍🎨' },
    ],
  },
  'XYZ789': {
    adminName: 'John Smith',
    adminId: 'admin-2',
    date: '2025-12-29',
    time: '14:30',
    joinCode: 'XYZ789',
    hasVoting: false,
    selectedCafe: {
      id: 'cafe-1',
      name: 'Brew & Beans',
      address: 'MG Road, Bangalore',
      distance: '2.3 km',
      rating: 4.5,
      costPerPerson: '350-450',
      ambience: 'Cozy & Rustic',
      image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400',
    },
    members: [
      { id: 'member-1', name: 'John Smith', avatarEmoji: '👨‍💼' },
      { id: 'member-2', name: 'Lisa Anderson', avatarEmoji: '👩‍🔬' },
      { id: 'member-3', name: 'David Kim', avatarEmoji: '👨‍🎓' },
      { id: 'member-4', name: 'Rachel Green', avatarEmoji: '👩‍⚕️' },
    ],
  },
};

export default function JoinMeetup({ onNavigate, onBack }: JoinMeetupProps) {
  const [joinCode, setJoinCode] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleJoin = () => {
    if (!joinCode.trim()) {
      toast.error('Please enter a join code');
      return;
    }

    const code = joinCode.toUpperCase().trim();

    setIsValidating(true);

    // Simulate API call
    setTimeout(() => {
      const meetup = MOCK_MEETUPS[code as keyof typeof MOCK_MEETUPS];

      if (!meetup) {
        setIsValidating(false);
        toast.error('Invalid join code. Please check and try again.');
        return;
      }

      // Success!
      toast.success('Meetup found! Joining...');

      // Simulate user joining
      const joiningUser = {
        id: `user-${Date.now()}`,
        firstName: 'You',
        name: 'You',
        avatarEmoji: '😊',
      };

      // Add user to members
      const updatedMeetup = {
        ...meetup,
        members: [...meetup.members, joiningUser],
      };

      setTimeout(() => {
        setIsValidating(false);

        if (meetup.hasVoting) {
          // Navigate to voting page
          onNavigate('join-voting', updatedMeetup);
        } else {
          // Navigate directly to chat page
          onNavigate('meetup-chat-billing', {
            ...updatedMeetup,
            user: joiningUser,
          });
        }
      }, 500);
    }, 1000);
  };

  return (
    <div 
      className="min-h-screen relative size-full"
      style={{ backgroundImage: "linear-gradient(235.157deg, rgb(139, 89, 67) 3.9852%, rgb(217, 191, 157) 42.96%, rgb(139, 89, 67) 81.936%)" }}
    >
      {/* Header */}
      <div className="bg-white border-b border-[#e5e7eb]">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="font-['Arial:Regular',sans-serif] text-[16px] text-[#364153] hover:text-[#101828] transition-colors"
          >
            ← Back
          </button>
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-[#8b5943]" />
            <h1 className="font-['Arial:Bold',sans-serif] text-[18px] text-[#101828]">Join Meetup</h1>
          </div>
          <div className="w-20"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-6 py-16">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-b from-[#8b5943] to-[#6b4423] rounded-2xl mb-6 shadow-lg">
            <Users className="w-10 h-10 text-white" strokeWidth={2.5} />
          </div>
          <h2 className="font-['Arial:Bold',sans-serif] text-[30px] text-[#101828] mb-3">
            Join a Café Meetup
          </h2>
          <p className="font-['Arial:Regular',sans-serif] text-[18px] text-[#4a5565]">
            Enter the meetup code shared by your friend to join
          </p>
        </div>

        {/* Join Code Card - Brown Gradient matching Figma */}
        <div 
          className="rounded-2xl p-8 mb-12 border border-[#e5e7eb] shadow-sm"
          style={{ 
            backgroundImage: "linear-gradient(247.573deg, rgb(139, 89, 67) 1.4667%, rgb(217, 191, 157) 49.297%, rgb(139, 89, 67) 99.968%)" 
          }}
        >
          <div className="mb-6">
            <label className="block font-['Arial:Bold',sans-serif] text-[14px] text-[#0a0a0a] mb-3">
              Meetup Join Code
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Key className="h-5 w-5 text-[#0a0a0a]" />
              </div>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
                placeholder="ENTER 6-DIGIT CODE (E.G., ABC123)"
                maxLength={6}
                className="w-full pl-12 pr-4 py-4 border-2 border-[#0a0a0a] rounded-2xl focus:outline-none focus:border-[#8b5943] font-['Consolas:Regular',sans-serif] text-[18px] text-[#0a0a0a] placeholder:text-[#0a0a0a]/60 tracking-widest uppercase bg-transparent"
              />
            </div>
            <p className="mt-3 font-['Arial:Regular',sans-serif] text-[14px] text-[#0a0a0a]">
              The code is case-insensitive and contains letters and numbers
            </p>
          </div>

          {/* Join Button - Matching Figma beige button */}
          <button
            onClick={handleJoin}
            disabled={isValidating || joinCode.trim().length < 6}
            className="w-full bg-[#c9b5a0] hover:bg-[#b8a48f] text-[#0a0a0a] py-4 rounded-2xl font-['Arial:Bold',sans-serif] text-[16px] shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isValidating ? (
              <>
                <div className="w-4 h-4 border-2 border-[#0a0a0a] border-t-transparent rounded-full animate-spin"></div>
                <span>Validating...</span>
              </>
            ) : (
              <>
                <span>Join Meetup</span>
                <span>→</span>
              </>
            )}
          </button>
        </div>

        {/* Info Cards */}
        <div className="space-y-4">
          {/* Example Codes - Blue */}
          <div className="bg-[#eff6ff] border border-[#bedbff] rounded-2xl p-5">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-[#2b7fff] rounded-2xl flex items-center justify-center">
                  <Coffee className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h4 className="font-['Arial:Bold',sans-serif] text-[16px] text-[#101828] mb-1">
                  Try Example Codes
                </h4>
                <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153] mb-3">
                  Test the app with these demo meetup codes:
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setJoinCode('ABC123')}
                    className="px-4 py-2 bg-white border-2 border-[#8ec5ff] text-[#1447e6] font-['Consolas:Bold',sans-serif] text-[16px] rounded-xl hover:bg-blue-50 transition-colors"
                  >
                    ABC123
                  </button>
                  <button
                    onClick={() => setJoinCode('XYZ789')}
                    className="px-4 py-2 bg-white border-2 border-[#8ec5ff] text-[#1447e6] font-['Consolas:Bold',sans-serif] text-[16px] rounded-xl hover:bg-blue-50 transition-colors"
                  >
                    XYZ789
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works - Green */}
          <div className="bg-[#f0fdf4] border border-[#b9f8cf] rounded-2xl p-5">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-[#00c950] rounded-2xl flex items-center justify-center">
                  <span className="text-[20px]">💡</span>
                </div>
              </div>
              <div>
                <h4 className="font-['Arial:Bold',sans-serif] text-[16px] text-[#101828] mb-3">
                  How It Works
                </h4>
                <div className="space-y-2">
                  <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153]">
                    1. Get the join code from your friend
                  </p>
                  <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153]">
                    2. Enter the 6-character code above
                  </p>
                  <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153]">
                    3. Vote for café options (if voting is enabled)
                  </p>
                  <p className="font-['Arial:Regular',sans-serif] text-[14px] text-[#364153]">
                    4. Chat, view menu, and split bills together!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Your Permissions - Yellow */}
          <div className="bg-[#fffbeb] border border-[#fee685] rounded-2xl p-5">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-[#fe9a00] rounded-2xl flex items-center justify-center">
                  <span className="text-[20px]">👥</span>
                </div>
              </div>
              <div>
                <h4 className="font-['Arial:Bold',sans-serif] text-[16px] text-[#101828] mb-3">
                  Your Permissions
                </h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[#00a63e] text-[16px]">✓</span>
                    <p className="font-['Arial:Regular',sans-serif] text-[16px] text-[#364153]">
                      Vote for cafés
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#00a63e] text-[16px]">✓</span>
                    <p className="font-['Arial:Regular',sans-serif] text-[16px] text-[#364153]">
                      View menu & chat
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#00a63e] text-[16px]">✓</span>
                    <p className="font-['Arial:Regular',sans-serif] text-[16px] text-[#364153]">
                      Pay your share of bill
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#e7000b] text-[16px]">✗</span>
                    <p className="font-['Arial:Regular',sans-serif] text-[16px] text-[#364153]">
                      Place orders (admin only)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
