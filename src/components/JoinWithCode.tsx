import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

// Mock meetups storage for Join with Code
export const MOCK_MEETUPS: Record<string, any> = {
  // Demo meetup for testing
  'DEMO01': {
    code: 'DEMO01',
    groupName: "Coffee Lovers Meetup",
    meetupName: "Sunday Brunch",
    adminName: "Admin User",
    adminId: "admin123",
    date: new Date().toISOString().split('T')[0],
    time: "14:00",
    state: "voting_open",
    votingEnabled: true,
    votingClosed: false,
    orderingStarted: false,
    orderConfirmed: false,
    numberOfPeople: 2,
    selectedCafes: [
      {
        id: '1',
        name: 'Brewed Awakening',
        location: 'Khan Market',
        distance: '2.5 km',
        rating: 4.7,
        avgCostPerPerson: 300,
        price: 300,
        ambiance: 'Cozy & Warm',
        image: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=800&h=600&fit=crop',
        description: 'A cozy café known for artisan coffee and freshly baked pastries.',
        reviewCount: 189,
        reviews: 189
      },
      {
        id: '2',
        name: 'The Daily Grind',
        location: 'Connaught Place',
        distance: '3.1 km',
        rating: 4.5,
        avgCostPerPerson: 350,
        price: 350,
        ambiance: 'Modern & Chic',
        image: 'https://images.unsplash.com/photo-1559496417-e7f25c0f4d21?w=800&h=600&fit=crop',
        description: 'Perfect blend of work-friendly atmosphere with excellent WiFi and charging points.',
        reviewCount: 245,
        reviews: 245
      },
      {
        id: '3',
        name: 'Café Mocha',
        location: 'Hauz Khas Village',
        distance: '4.2 km',
        rating: 4.8,
        avgCostPerPerson: 400,
        price: 400,
        ambiance: 'Artistic & Vibrant',
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&h=600&fit=crop',
        description: 'Trendy spot with amazing coffee, Instagram-worthy interiors, and live music on weekends.',
        reviewCount: 312,
        reviews: 312
      }
    ],
    members: [
      { id: 'admin123', name: 'Admin User', status: 'approved', isAdmin: true, hasVoted: true, votedCafeId: '2' }
    ],
    votes: {
      '1': 0,
      '2': 1,
      '3': 0
    }
  }
};

interface JoinWithCodeProps {
  user: any;
  onNavigate: (page: string, data?: any) => void;
  onBack: () => void;
}

export default function JoinWithCode({ user, onNavigate, onBack }: JoinWithCodeProps) {
  const [joinCode, setJoinCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleJoinMeetup = async () => {
    if (!joinCode.trim()) {
      toast.error('Please enter a join code');
      return;
    }

    if (!user) {
      toast.error('Please login to join a meetup');
      return;
    }

    setIsJoining(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Check if code exists
    const meetupData = MOCK_MEETUPS[joinCode.toUpperCase()];

    if (!meetupData) {
      toast.error('Invalid join code');
      setIsJoining(false);
      return;
    }

    // Check if user is already a member
    const existingMember = meetupData.members.find((m: any) => m.id === user.id);
    
    if (existingMember) {
      // User already joined - navigate based on voting state
      toast.success('Welcome back to the meetup!');
      
      // If voting is open, show voting page
      if (meetupData.votingEnabled && !meetupData.votingClosed && meetupData.selectedCafes && meetupData.selectedCafes.length > 0) {
        onNavigate('cafe-voting-page', {
          ...meetupData,
          isAdmin: existingMember.isAdmin === true
        });
      } else if (meetupData.selectedCafe || meetupData.winnerCafe) {
        // If voting is complete, go to chat with selected cafe
        const selectedCafe = meetupData.selectedCafe || meetupData.winnerCafe;
        onNavigate('meetup-chat', {
          ...meetupData,
          selectedCafe: selectedCafe,
          isAdmin: existingMember.isAdmin === true
        });
      } else {
        // Otherwise go to dashboard
        onNavigate('meetup-dashboard', {
          ...meetupData,
          isAdmin: existingMember.isAdmin === true
        });
      }
      setIsJoining(false);
      return;
    }

    // Add user as a new member with "Join User" role
    const newMember = {
      id: user.id,
      name: user.name || user.firstName || 'User',
      status: 'approved',
      isAdmin: false // Join User role
    };

    // Update members list
    meetupData.members = [...meetupData.members, newMember];
    MOCK_MEETUPS[joinCode.toUpperCase()] = meetupData;

    toast.success('Successfully joined the meetup!');

    // Navigate based on voting state
    // If voting is open, show voting page with the 3 selected cafés
    if (meetupData.votingEnabled && !meetupData.votingClosed && meetupData.selectedCafes && meetupData.selectedCafes.length > 0) {
      onNavigate('cafe-voting-page', {
        ...meetupData,
        isAdmin: false
      });
    } else if (meetupData.selectedCafe || meetupData.winnerCafe) {
      // If voting is complete, go to chat with selected cafe
      const selectedCafe = meetupData.selectedCafe || meetupData.winnerCafe;
      onNavigate('meetup-chat', {
        ...meetupData,
        selectedCafe: selectedCafe,
        isAdmin: false
      });
    } else {
      // Otherwise go to dashboard
      onNavigate('meetup-dashboard', {
        ...meetupData,
        isAdmin: false // Join User permissions
      });
    }

    setIsJoining(false);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-[#be9d80] px-4 py-4">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div>
              <h1 className="text-white text-[20px] font-['Arial:Regular',_sans-serif]">Join a Meetup</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Join Meetup Content - ALWAYS VISIBLE */}
      <div className="max-w-[600px] mx-auto px-4 py-12">
        <div className="bg-white rounded-xl border border-neutral-200 p-8 shadow-sm">
          <div className="text-center mb-8">
            <h2 className="text-2xl text-neutral-900 mb-2">Enter Join Code</h2>
            <p className="text-neutral-600 text-sm">
              Enter the 6-character code shared by the meetup host
            </p>
          </div>

          {/* Join Code Input */}
          <div className="mb-6">
            <label className="block text-sm text-neutral-700 mb-2">
              Join Code
            </label>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter code (e.g., DEMO01)"
              maxLength={6}
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#be9d80] text-center text-2xl tracking-widest uppercase"
              disabled={isJoining}
            />
          </div>

          {/* Example Codes */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-neutral-700 mb-2">Try these demo codes:</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setJoinCode('DEMO01')}
                className="px-3 py-1 bg-white border border-blue-200 rounded text-sm hover:bg-blue-50 transition-colors"
                disabled={isJoining}
              >
                DEMO01
              </button>
            </div>
          </div>

          {/* Join Button */}
          <button
            onClick={handleJoinMeetup}
            disabled={isJoining || !joinCode.trim()}
            className="w-full py-4 bg-[#be9d80] text-white rounded-lg hover:bg-[#a88968] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {isJoining ? 'Joining...' : 'Join Meetup'}
          </button>

          {/* Info Message */}
          <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
            <p className="text-sm text-neutral-600 text-center">
              Don't have a code? Ask your friend to share their meetup code with you.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}