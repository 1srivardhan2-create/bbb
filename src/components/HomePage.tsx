import { useState, useEffect } from 'react';
import { Users, Calendar, Receipt, Coffee, Sparkles, Crown, Star, MapPin, Clock } from 'lucide-react';
import { Badge } from './ui/badge';
import Footer from './Footer';
import MyGroupCard from './MyGroupCard';
import { getUserGroups, clearOldTestGroups } from '../utils/groupStateManager';
import { getActiveGroupId } from '../utils/sessionManager';
import { CAFES } from '../utils/cafesData';

interface HomePageProps {
  user: any;
  onNavigate: (page: string, data?: any) => void;
  onShowAuth: () => void;
}

export default function HomePage({ user, onNavigate, onShowAuth }: HomePageProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Get active group ID for this user
  const activeGroupId = user ? getActiveGroupId(user.id) : null;
  
  // Get user's groups (both created and joined) - re-fetch when refreshKey changes
  const allUserGroups = user ? getUserGroups(user.id).filter(g => g.currentStage !== 'completed') : [];
  
  // SINGLE ACTIVE GROUP RULE: Show only the active group, or all groups if no active session
  const userGroups = activeGroupId 
    ? allUserGroups.filter(g => g.groupId === activeGroupId)
    : allUserGroups;
  
  // STRICT FILTERING: Created groups = ONLY where userRole === 'creator'
  const createdGroups = userGroups.filter(g => g.userRole === 'creator');
  
  // STRICT FILTERING: Joined groups = ONLY where userRole === 'member' AND isApproved
  const joinedGroups = userGroups.filter(g => g.userRole === 'member' && g.isApproved);

  const handleResumeGroup = (group: any) => {
    // Use the saved navigation page and data
    const page = group.lastNavigationPage || 'home';
    const data = group.navigationData || {
      meetupId: group.groupId,
      meetupName: group.groupName,
      cafeName: group.cafeName,
      isAdmin: group.userRole === 'creator',
      groupCode: group.groupCode,
    };
    onNavigate(page, data);
  };

  return (
    <div className="bg-[#fffbf5] box-border flex flex-col pb-0 pt-[0.8px] px-0 relative w-full overflow-x-hidden" data-name="Caffélino App">
      {/* Main Content */}
      <div className="relative w-full" data-name="HomePage">
        {/* Hero Section - Legendary Brown Gradient */}
        <div className="relative box-border content-stretch flex flex-col h-auto md:h-[420px] items-start justify-center pb-[40px] md:pb-[80px] pt-[40px] md:pt-[80px] px-3 md:px-[24px] w-full" data-name="Section" style={{ background: "linear-gradient(70.915deg, rgb(139, 89, 67) 2.259%, rgb(217, 191, 157) 50.958%, rgb(139, 89, 67) 99.733%)" }}>
          <div className="w-full max-w-[1400px] mx-auto content-stretch flex flex-col gap-[16px] md:gap-[24px] items-center mb-8 md:mb-0 px-4" data-name="Container">
            <div className="h-auto relative shrink-0 w-full" data-name="Heading 1">
              <p className="font-['Advent_Pro:Regular',_sans-serif] font-normal leading-[36px] md:leading-[60px] text-[26px] md:text-[48px] text-center text-[#4a2c1a] w-full px-2" style={{ fontVariationSettings: "'wdth' 100" }}>
                Plan Meetups with Friends & Family
              </p>
            </div>
            <div className="h-auto relative shrink-0 w-full" data-name="Paragraph">
              <p className="font-['Archivo_Narrow:Regular',_sans-serif] font-normal leading-[24px] md:leading-[28px] text-[16px] md:text-[20px] text-center text-[#4a2c1a] w-full px-2">Create Groups. Split Bills. Enjoy Together.</p>
            </div>
            <div className="content-stretch flex flex-col md:flex-row gap-[10px] md:gap-[16px] items-center justify-center w-full mt-[8px]" data-name="Container">
              <button 
                className="bg-[#0a0a0a] h-[52px] md:h-[56px] rounded-[16px] px-8 md:px-10 cursor-pointer hover:bg-[#1a1a1a] transition-all shadow-md hover:shadow-xl w-full md:w-auto font-bold text-[15px] md:text-[16px] text-white hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2" 
                onClick={() => user ? onNavigate('admin-details') : onShowAuth()}
              >
                <Sparkles className="w-5 h-5" />
                Create Meetup
              </button>
              <button 
                className="bg-[#0a0a0a] border-2 border-[#be9d80] h-[52px] md:h-[56px] rounded-[16px] px-8 md:px-10 cursor-pointer hover:bg-[#1a1a1a] transition-all shadow-sm w-full md:w-auto font-bold text-[15px] md:text-[16px] text-white hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2" 
                onClick={() => onNavigate('join-meetup')}
              >
                <Users className="w-5 h-5" />
                Join Meetup
              </button>
            </div>
          </div>
        </div>

        {/* Your Meetups Section - Show all groups when no active session */}
        {user && !activeGroupId && allUserGroups.length > 0 && (
          <div className="max-w-[1400px] mx-auto w-full bg-[#be9d80] border-y border-[#a88a6f]">
            <div className="box-border content-stretch flex flex-col gap-[16px] items-start pb-[32px] pt-[32px] px-3 md:px-[24px] w-full" data-name="Section">
              <div className="w-full">
                <div className="content-stretch flex flex-col gap-2 h-auto items-start w-full px-1 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#8b5943] flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[32px] md:leading-[40px] text-[22px] md:text-[28px] text-neutral-950">
                      Your Meetups
                    </p>
                  </div>
                  <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600">
                    All your active groups
                  </p>
                </div>
                
                <div className="w-full px-1 space-y-3">
                  {allUserGroups.map((group) => (
                    <MyGroupCard
                      key={group.groupId}
                      group={group}
                      onClick={() => handleResumeGroup(group)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State - No Meetups */}
        {user && allUserGroups.length === 0 && (
          <div className="max-w-[1400px] mx-auto w-full">
            <div className="box-border content-stretch flex flex-col gap-[16px] items-center pb-[32px] pt-[32px] px-3 md:px-[24px] w-full" data-name="Section">
              <div className="w-full max-w-2xl mx-auto bg-slate-50 rounded-[16px] p-8 text-center border-2 border-dashed border-slate-300">
                <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-slate-400" />
                </div>
                <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-neutral-950 mb-2">
                  No Active Meetups
                </p>
                <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600">
                  You haven't joined or created any meetups yet.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Continue Where You Left Off Section - Show active group if exists */}
        {user && activeGroupId && userGroups.length > 0 && (
          <div className="max-w-[1400px] mx-auto w-full bg-gradient-to-br from-emerald-50 to-teal-50 border-y border-emerald-200">
            <div className="box-border content-stretch flex flex-col gap-[16px] items-start pb-[32px] pt-[32px] px-3 md:px-[24px] w-full" data-name="Section">
              <div className="w-full">
                <div className="content-stretch flex flex-col gap-2 h-auto items-start w-full px-1 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
                      <span className="text-white text-[18px]">▶</span>
                    </div>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[32px] md:leading-[40px] text-[22px] md:text-[28px] text-neutral-950">
                      Continue Where You Left Off
                    </p>
                  </div>
                  <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600">
                    Resume your active group session
                  </p>
                </div>
                
                <div className="w-full px-1">
                  {userGroups.map((group) => (
                    <MyGroupCard
                      key={group.groupId}
                      group={group}
                      onClick={() => handleResumeGroup(group)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* How It Works Section */}
        <div className="max-w-[1400px] mx-auto w-full">
          <div className="box-border content-stretch flex flex-col gap-[24px] md:gap-[32px] items-start pb-[48px] md:pb-[64px] pt-[32px] md:pt-[48px] px-3 md:px-[24px] w-full" data-name="Section">
            <div className="content-stretch flex h-auto items-start w-full px-1" data-name="Heading 2">
              <p className="font-['Arial:Regular',_sans-serif] leading-[32px] md:leading-[40px] not-italic text-[24px] md:text-[32px] text-neutral-950 text-center w-full">How It Works</p>
            </div>
            
            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 px-1">
              {/* Step 1 */}
              <div className="box-border content-stretch flex flex-col gap-[16px] items-center p-6 rounded-[16px] bg-gradient-to-br from-[#8b5943]/20 to-[#d9bf9d]/20">
                <div className="w-16 h-16 rounded-full bg-[#8b5943] flex items-center justify-center">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-neutral-950 mb-2">1. Sign Up & Create Profile</p>
                  <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600">Join Caffélino and set up your personal profile</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="box-border content-stretch flex flex-col gap-[16px] items-center p-6 rounded-[16px] bg-gradient-to-br from-[#8b5943]/20 to-[#d9bf9d]/20">
                <div className="w-16 h-16 rounded-full bg-[#8b5943] flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-neutral-950 mb-2">2. Create Group</p>
                  <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600">Invite friends or family to your meetup</p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="box-border content-stretch flex flex-col gap-[16px] items-center p-6 rounded-[16px] bg-gradient-to-br from-[#8b5943]/20 to-[#d9bf9d]/20">
                <div className="w-16 h-16 rounded-full bg-[#8b5943] flex items-center justify-center">
                  <Receipt className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-neutral-950 mb-2">3. Split Bills Easily</p>
                  <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600">Order together and split the bill equally</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cafes Section - Like Swiggy/Zomato */}
        <div className="max-w-[1400px] mx-auto w-full bg-white border-t border-gray-200">
          <div className="box-border content-stretch flex flex-col gap-[24px] items-start pb-[48px] pt-[48px] px-3 md:px-[24px] w-full" data-name="Section">
            <div className="w-full px-1">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-['Arial:Regular',_sans-serif] text-[28px] md:text-[32px] text-[#0a0a0a]">
                  Cafes
                </h2>
                <button
                  className="px-4 py-2 bg-[#8b5943] text-white rounded-full text-[14px] font-['Arial:Bold',sans-serif] hover:bg-[#7a4a35] transition-all shadow-sm hover:shadow-md"
                  onClick={() => user ? onNavigate('all-cafes') : onShowAuth()}
                >
                  See All →
                </button>
              </div>
              <p className="font-['Arial:Regular',_sans-serif] text-[14px] text-gray-600 mb-6">
                Browse menus and order from your favorite cafes
              </p>
            </div>

            {/* Cafes Grid */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-1">
              {CAFES.slice(0, 3).map((cafe) => (
                <div
                  key={cafe.id}
                  onClick={() => user ? onNavigate('cafe-details', { cafeId: cafe.id }) : onShowAuth()}
                  className="bg-white rounded-[16px] shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden border border-gray-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {/* Cafe Image */}
                  <div className="relative h-[180px] overflow-hidden">
                    <img
                      src={cafe.image}
                      alt={cafe.name}
                      className="w-full h-full object-cover"
                    />
                    {cafe.isOpen ? (
                      <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-[11px] font-medium">
                        Open
                      </div>
                    ) : (
                      <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full text-[11px] font-medium">
                        Closed
                      </div>
                    )}
                  </div>

                  {/* Cafe Info */}
                  <div className="p-4">
                    <h3 className="font-['Arial:Regular',_sans-serif] text-[18px] text-[#0a0a0a] mb-1 line-clamp-1">
                      {cafe.name}
                    </h3>
                    <p className="text-[13px] text-gray-600 mb-3 line-clamp-1">{cafe.cuisine}</p>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-[14px] font-medium text-[#0a0a0a]">{cafe.rating}</span>
                        <span className="text-[12px] text-gray-500">({cafe.reviews})</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="text-[12px]">{cafe.deliveryTime}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-gray-600 mb-3">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="text-[12px] line-clamp-1">{cafe.location}</span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {cafe.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 bg-[rgba(139,89,67,0.1)] text-[#8b5943] text-[11px] rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-[1400px] mx-auto w-full" style={{ background: "linear-gradient(159.042deg, rgb(139, 89, 67) 0%, rgb(217, 191, 157) 49.038%, rgba(139, 89, 67, 0.98) 95.673%)" }}>
          <div className="box-border content-stretch flex flex-col gap-[24px] md:gap-[32px] items-start pb-[48px] md:pb-[64px] pt-[48px] md:pt-[64px] px-3 md:px-[24px] w-full" data-name="Section">
            <div className="content-stretch flex h-auto items-start w-full px-1" data-name="Heading 2">
              <p className="font-['Arial:Regular',_sans-serif] leading-[32px] md:leading-[40px] not-italic text-[24px] md:text-[32px] text-[#0a0a0a] text-center w-full">Perfect for Gatherings</p>
            </div>
            
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 px-1">
              {/* Feature 1 - Friends & Family */}
              <div className="bg-white rounded-[16px] p-6 shadow-md">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[rgba(139,89,67,0.2)] flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-[#8b5943]" />
                  </div>
                  <div>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-[#0a0a0a] mb-2">Friends & Family</p>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-[#525252]">Create groups with people you know</p>
                  </div>
                </div>
              </div>

              {/* Feature 2 - Vote on Café */}
              <div className="bg-white rounded-[16px] p-6 shadow-md">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[rgba(139,89,67,0.2)] flex items-center justify-center flex-shrink-0">
                    <Coffee className="w-6 h-6 text-[#8b5943]" />
                  </div>
                  <div>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-[#0a0a0a] mb-2">Vote on Café Together</p>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-[#525252]">Choose from up to 3 cafés and let everyone vote on their favorite spot.</p>
                  </div>
                </div>
              </div>

              {/* Feature 3 - Bill Splitting */}
              <div className="bg-white rounded-[16px] p-6 shadow-md">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[rgba(139,89,67,0.2)] flex items-center justify-center flex-shrink-0">
                    <Receipt className="w-6 h-6 text-[#8b5943]" />
                  </div>
                  <div>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-[#0a0a0a] mb-2">Equal Bill Splitting</p>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-[#525252]">Bills are automatically split equally among all group members.</p>
                  </div>
                </div>
              </div>

              {/* Feature 4 - Group Chat */}
              <div className="bg-white rounded-[16px] p-6 shadow-md">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[rgba(139,89,67,0.2)] flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-6 h-6 text-[#8b5943]" />
                  </div>
                  <div>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[18px] text-[#0a0a0a] mb-2">Group Chat & Menu</p>
                    <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-[#525252]">Chat with your group and share food orders with images in real-time.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Restaurant Owner Demo Section */}
        <div className="max-w-[1400px] mx-auto w-full border-t border-neutral-200">
          <div className="box-border content-stretch flex flex-col gap-[16px] items-center pb-[32px] pt-[32px] px-3 md:px-[24px] w-full text-center" data-name="Section">
            {/* Admin Earnings Dashboard - Only for Platform Admins */}
            {user?.email === 'admin@caffelino.com' && (
              <div className="w-full max-w-4xl">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-[16px] p-6 border-2 border-dashed border-green-200">
                  <p className="font-['Arial:Regular',_sans-serif] leading-[24px] text-[16px] text-neutral-950 mb-2">
                    💰 <strong>Platform Admin:</strong> Earnings Dashboard
                  </p>
                  <p className="font-['Arial:Regular',_sans-serif] leading-[20px] text-[14px] text-neutral-600 mb-4">
                    Track revenue, manage payouts, and generate tax reports
                  </p>
                  <button
                    className="bg-green-600 hover:bg-green-700 h-[40px] rounded-[8px] px-6 text-white font-['Arial:Regular',_sans-serif] text-[14px] transition-colors w-full"
                    onClick={() => onNavigate('admin-earnings-dashboard')}
                  >
                    View Earnings Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer onNavigate={onNavigate} user={user} onShowAuth={onShowAuth} />
    </div>
  );
}