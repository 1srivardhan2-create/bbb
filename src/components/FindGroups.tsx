import { useState } from 'react';
import { MapPin, Users, Calendar, Filter, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';

interface FindGroupsProps {
  user: any;
  onNavigate: (page: string, data?: any) => void;
  onShowAuth: () => void;
  onBack: () => void;
}

const MOCK_GROUPS = [
  {
    id: '1',
    title: 'Friday Coffee & Chat',
    description: 'Friendly meetup to chill and network',
    cafe: 'Café Milano',
    location: 'Hitech City',
    distance: '1.2 km',
    members: 3,
    maxMembers: 6,
    time: 'Tomorrow, 6:00 PM',
    tags: ['Coffee', 'Networking'],
    type: 'public',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&h=300&fit=crop'
  },
  {
    id: '2',
    title: 'Weekend Gaming Night',
    description: 'Board games and fun conversations',
    cafe: 'Game Café',
    location: 'Banjara Hills',
    distance: '2.5 km',
    members: 5,
    maxMembers: 8,
    time: 'Saturday, 8:00 PM',
    tags: ['Gaming', 'Fun'],
    type: 'public',
    image: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=400&h=300&fit=crop'
  },
  {
    id: '3',
    title: 'Study & Tech Talk',
    description: 'Productive coding session',
    cafe: 'Code & Coffee',
    location: 'Gachibowli',
    distance: '0.8 km',
    members: 2,
    maxMembers: 6,
    time: 'Today, 4:00 PM',
    tags: ['Study', 'Tech'],
    type: 'public',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=300&fit=crop'
  },
  {
    id: '4',
    title: 'Sunday Brunch Club',
    description: 'Foodies unite for amazing brunch',
    cafe: 'The Brunch House',
    location: 'Jubilee Hills',
    distance: '3.2 km',
    members: 4,
    maxMembers: 8,
    time: 'Sunday, 11:00 AM',
    tags: ['Food', 'Brunch'],
    type: 'public',
    image: 'https://images.unsplash.com/photo-1533777324565-a040eb52facd?w=400&h=300&fit=crop'
  },
  {
    id: '5',
    title: 'Women in Tech Meetup',
    description: 'Female-only tech networking',
    cafe: 'Tech Hub Café',
    location: 'Madhapur',
    distance: '1.8 km',
    members: 3,
    maxMembers: 6,
    time: 'Wednesday, 5:00 PM',
    tags: ['Tech', 'Women-only'],
    type: 'public',
    image: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=400&h=300&fit=crop'
  },
  {
    id: '6',
    title: 'Startup Founders Circle',
    description: 'Network with entrepreneurs',
    cafe: 'Startup Café',
    location: 'Financial District',
    distance: '4.1 km',
    members: 6,
    maxMembers: 9,
    time: 'Thursday, 6:30 PM',
    tags: ['Business', 'Networking'],
    type: 'private',
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=400&h=300&fit=crop'
  }
];

export default function FindGroups({ user, onNavigate, onShowAuth, onBack }: FindGroupsProps) {
  const [filters, setFilters] = useState({
    gender: 'any',
    groupSize: [],
    interests: [],
    distance: '10'
  });

  const handleJoinGroup = (group: any) => {
    if (!user) {
      onShowAuth();
      return;
    }
    onNavigate('group-detail', group);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button 
          onClick={onBack}
          className="caffelino-back-btn mb-4"
        >
          ← Back
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl mb-2">Find Groups</h1>
          <p className="text-slate-600">Discover meetups near you</p>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filter Groups</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                <div>
                  <h3 className="mb-3">Gender Preference</h3>
                  <div className="space-y-2">
                    {['any', 'male', 'female', 'mixed'].map((option) => (
                      <div key={option} className="flex items-center">
                        <Checkbox 
                          id={option}
                          checked={filters.gender === option}
                          onCheckedChange={() => setFilters({...filters, gender: option})}
                        />
                        <Label htmlFor={option} className="ml-2 capitalize">
                          {option === 'any' ? 'Any' : option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3">Group Size</h3>
                  <div className="space-y-2">
                    {['4', '6', '8', '10'].map((size) => (
                      <div key={size} className="flex items-center">
                        <Checkbox id={`size-${size}`} />
                        <Label htmlFor={`size-${size}`} className="ml-2">
                          {size} people
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3">Interests</h3>
                  <div className="space-y-2">
                    {['Coffee', 'Gaming', 'Tech', 'Food', 'Business'].map((interest) => (
                      <div key={interest} className="flex items-center">
                        <Checkbox id={`interest-${interest}`} />
                        <Label htmlFor={`interest-${interest}`} className="ml-2">
                          {interest}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Button className="w-full">Apply Filters</Button>
              </div>
            </SheetContent>
          </Sheet>

          <Badge variant="secondary" className="cursor-pointer">
            Nearby First
          </Badge>
          <Badge variant="secondary" className="cursor-pointer">
            Today
          </Badge>
          <Badge variant="secondary" className="cursor-pointer">
            Weekend
          </Badge>
        </div>

        {/* Groups Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_GROUPS.map((group) => (
            <Card key={group.id} className="overflow-hidden hover:shadow-xl transition-shadow">
              <div className="aspect-video relative">
                <img 
                  src={group.image} 
                  alt={group.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  {group.distance}
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="flex-1">{group.title}</h3>
                </div>
                
                <p className="text-slate-600 text-sm mb-3">{group.description}</p>
                
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                  <MapPin className="w-4 h-4" />
                  <span>{group.cafe} • {group.location}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                  <Calendar className="w-4 h-4" />
                  <span>{group.time}</span>
                </div>

                <div className="flex gap-2 mb-4">
                  {group.tags.map((tag, i) => (
                    <Badge key={i} variant="secondary">{tag}</Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-500" />
                    <span className="text-sm text-slate-600">
                      {group.members}/{group.maxMembers}
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleJoinGroup(group)}
                    >
                      View
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => handleJoinGroup(group)}
                      disabled={group.members >= group.maxMembers}
                    >
                      {group.members >= group.maxMembers ? 'Full' : 'Join'}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <Button variant="outline">Load More Groups</Button>
        </div>
      </div>
    </div>
  );
}