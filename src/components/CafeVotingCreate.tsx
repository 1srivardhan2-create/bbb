import { useState, useEffect } from 'react';
import { ArrowRight, Users, Coffee, Check, Trophy, Star, MapPin, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';

interface CafeVotingCreateProps {
  user: any;
  meetupData: {
    adminName: string;
    date: string;
    time: string;
    adminId: string;
    joinCode: string;
    selectedCafes: any[];
    members: any[];
  };
  onNavigate: (page: string, data?: any) => void;
  onBack: () => void;
}

export default function CafeVotingCreate({ user, meetupData, onNavigate, onBack }: CafeVotingCreateProps) {
  const [votes, setVotes] = useState<{ [cafeId: string]: string[] }>({});
  const [myVote, setMyVote] = useState<string | null>(null);
  const [votedMembers, setVotedMembers] = useState<string[]>([]);

  // Simulate other members voting
  useEffect(() => {
    const simulateVotes = () => {
      const initialVotes: { [cafeId: string]: string[] } = {};
      meetupData.selectedCafes.forEach(cafe => {
        initialVotes[cafe.id] = [];
      });

      const otherMembers = meetupData.members.filter(m => m.id !== user?.id);
      otherMembers.forEach((member, index) => {
        setTimeout(() => {
          const randomCafe = meetupData.selectedCafes[Math.floor(Math.random() * meetupData.selectedCafes.length)];
          setVotes(prev => ({
            ...prev,
            [randomCafe.id]: [...(prev[randomCafe.id] || []), member.id]
          }));
          setVotedMembers(prev => [...prev, member.id]);
        }, (index + 1) * 1500);
      });
    };

    simulateVotes();
  }, []);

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

  const handleVote = (cafeId: string) => {
    if (myVote) {
      setVotes(prev => ({
        ...prev,
        [myVote]: (prev[myVote] || []).filter(id => id !== user?.id)
      }));
    }

    setVotes(prev => ({
      ...prev,
      [cafeId]: [...(prev[cafeId] || []), user?.id]
    }));
    setMyVote(cafeId);

    if (!votedMembers.includes(user?.id)) {
      setVotedMembers(prev => [...prev, user?.id]);
    }

    toast.success('Vote submitted!');
    
    setTimeout(() => {
      const selectedCafeData = meetupData.selectedCafes.find(c => c.id === cafeId);
      const completeData = {
        ...meetupData,
        selectedCafe: selectedCafeData,
      };
      onNavigate('meetup-chat-billing', completeData);
    }, 2000);
  };

  const totalMembers = meetupData.members.length;
  const totalVoted = votedMembers.length + (myVote ? 1 : 0);

  return (
    <div className="min-h-screen bg-white">
      {/* Modern Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-gray-700 hover:text-gray-900 transition-colors font-medium flex items-center gap-2"
          >
            ← Back
          </button>
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-[#be9d80]" />
            <h1 className="text-gray-900 text-lg font-bold">Vote for Café</h1>
          </div>
          <div className="w-20"></div>
        </div>
      </div>

      {/* Success Banner (if voted) */}
      {myVote && (
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 py-4 px-6">
          <div className="max-w-5xl mx-auto flex items-center justify-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <Check className="w-6 h-6 text-green-600" strokeWidth={3} />
            </div>
            <p className="text-white font-bold text-lg">Your vote as admin has been recorded!</p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Meetup Summary Card */}
        <div className="bg-gradient-to-br from-[#f5ebe0] to-[#e3d5ca] rounded-2xl p-6 mb-8 border border-[#be9d80]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#be9d80]" />
                {meetupData.adminName}'s Meetup
              </h3>
              <p className="text-sm text-gray-700 mt-1">
                {formatDate(meetupData.date)} • {formatTime(meetupData.time)}
              </p>
            </div>
            <div className="bg-white px-4 py-2 rounded-xl shadow-sm">
              <p className="text-[#be9d80] font-mono font-bold tracking-wider">{meetupData.joinCode}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#be9d80]/30">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                <Users className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{totalMembers}</p>
              <p className="text-xs text-gray-600 mt-1">Total Members</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                <Check className="w-6 h-6 text-white" strokeWidth={3} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{totalVoted}</p>
              <p className="text-xs text-gray-600 mt-1">Members Voted</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                <span className="text-2xl">⏳</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{totalMembers - totalVoted}</p>
              <p className="text-xs text-gray-600 mt-1">Pending Votes</p>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-5 mb-8">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">Cast Your Vote as Admin</h3>
              <p className="text-sm text-gray-700">
                You selected {meetupData.selectedCafes.length} cafés for your group. Now vote for your favorite! The café with the most votes will be selected.
              </p>
            </div>
          </div>
        </div>

        {/* Café Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {meetupData.selectedCafes.map((cafe) => {
            const cafeVotes = votes[cafe.id] || [];
            const hasVoted = myVote === cafe.id;
            const votePercentage = totalVoted > 0 ? Math.round((cafeVotes.length / totalVoted) * 100) : 0;

            return (
              <div
                key={cafe.id}
                className={`bg-white rounded-2xl border-2 overflow-hidden transition-all ${
                  hasVoted
                    ? 'border-green-500 shadow-lg scale-[1.02]'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={cafe.image}
                    alt={cafe.name}
                    className="w-full h-full object-cover"
                  />
                  {hasVoted && (
                    <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1.5 rounded-full font-bold shadow-lg flex items-center gap-2">
                      <Check className="w-4 h-4" strokeWidth={3} />
                      <span className="text-sm">Voted</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-gray-800 text-sm">{cafe.rating}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{cafe.name}</h3>
                  
                  <div className="flex items-start gap-2 text-gray-600 mb-4">
                    <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#be9d80]" />
                    <div className="text-sm">
                      <p>{cafe.location}</p>
                    </div>
                  </div>

                  {/* Cost */}
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4">
                    <p className="text-xs text-gray-600 mb-1">Cost per person</p>
                    <p className="text-xl font-bold text-green-700">
                      ₹{cafe.costPerPerson}
                    </p>
                    {cafe.ambience && (
                      <p className="text-xs text-gray-600 mt-1">{cafe.ambience}</p>
                    )}
                  </div>

                  {/* Vote Stats */}
                  <div className="flex gap-2 mb-4">
                    <div className="flex-1 bg-blue-50 border border-blue-200 rounded-xl p-3">
                      <p className="text-xs text-gray-600 mb-1">Votes</p>
                      <p className="text-lg font-bold text-gray-900">{cafeVotes.length}</p>
                    </div>
                    <div className="flex-1 bg-purple-50 border border-purple-200 rounded-xl p-3">
                      <p className="text-xs text-gray-600 mb-1">Share</p>
                      <p className="text-lg font-bold text-purple-700">{votePercentage}%</p>
                    </div>
                  </div>

                  {/* Vote Button */}
                  <Button
                    onClick={() => handleVote(cafe.id)}
                    disabled={hasVoted}
                    className={`w-full py-3 text-base font-semibold rounded-xl transition-all ${
                      hasVoted
                        ? 'bg-green-500 hover:bg-green-600 text-white'
                        : 'bg-[#be9d80] hover:bg-[#a88968] text-white'
                    }`}
                  >
                    {hasVoted ? (
                      <span className="flex items-center justify-center gap-2">
                        <Check className="w-5 h-5" />
                        Voted
                      </span>
                    ) : (
                      'Vote for this Café'
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Members Section */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Members ({meetupData.members.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {meetupData.members.map(member => (
              <div key={member.id} className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2">
                <span className="text-lg">{member.avatarEmoji}</span>
                <span className="text-sm font-medium text-gray-700">{member.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
