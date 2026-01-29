// src/pages/alumni/AlumniEvents.tsx
// EVENTS PAGE FOR ALUMNI - View and Register for Events
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, MapPin, Clock, Users, ArrowLeft, Search,
  CheckCircle, X,  Sparkles, CalendarCheck,
  UserCheck, PartyPopper
} from 'lucide-react';

interface Event {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'Reunion' | 'Career' | 'Seminar' | 'Social' | 'Batch';
  attendees_limit?: number;
  current_attendees: number;
  is_featured?: boolean;
  organizer: string;
}

const AlumniEvents: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registeredEvents, setRegisteredEvents] = useState<string[]>(['1']);

  const [events] = useState<Event[]>([
    {
      id: '1',
      name: 'Grand Alumni Homecoming 2025',
      description: 'Join us for the biggest alumni gathering of the year! Reconnect with old friends and celebrate our shared memories.',
      date: '2025-02-20',
      time: '5:00 PM',
      location: 'BCP Main Campus Gymnasium',
      type: 'Reunion',
      attendees_limit: 500,
      current_attendees: 234,
      is_featured: true,
      organizer: 'Alumni Relations Office'
    },
    {
      id: '2',
      name: 'Career Fair & Job Expo 2025',
      description: 'Meet top employers and explore career opportunities. Bring your resume and dress professionally!',
      date: '2025-03-05',
      time: '9:00 AM',
      location: 'University Hall',
      type: 'Career',
      attendees_limit: 200,
      current_attendees: 87,
      organizer: 'Career Development Center'
    },
    {
      id: '3',
      name: 'Batch 2020 Reunion',
      description: 'Special reunion for Class of 2020. Celebrate 5 years since graduation!',
      date: '2025-03-15',
      time: '6:00 PM',
      location: 'Alumni Center',
      type: 'Batch',
      attendees_limit: 100,
      current_attendees: 45,
      organizer: 'Batch 2020 Committee'
    },
    {
      id: '4',
      name: 'Tech Talk: AI in Business',
      description: 'Learn how AI is transforming industries from our alumni experts in tech.',
      date: '2025-03-22',
      time: '2:00 PM',
      location: 'Online via Zoom',
      type: 'Seminar',
      current_attendees: 156,
      organizer: 'IT Alumni Chapter'
    },
    {
      id: '5',
      name: 'Alumni Night Out',
      description: 'Casual get-together for alumni. Food, drinks, and great company!',
      date: '2025-04-05',
      time: '7:00 PM',
      location: 'The Social Club, BGC',
      type: 'Social',
      attendees_limit: 50,
      current_attendees: 32,
      organizer: 'Young Alumni Network'
    }
  ]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || event.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleRegister = async () => {
    if (!selectedEvent) return;
    setRegistering(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRegisteredEvents(prev => [...prev, selectedEvent.id]);
    setRegistering(false);
    setShowRegisterModal(false);
  };

  const handleUnregister = async (eventId: string) => {
    if (!confirm('Are you sure you want to cancel your registration?')) return;
    setRegisteredEvents(prev => prev.filter(id => id !== eventId));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-PH', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });
  };

  const typeColors: Record<string, string> = {
    'Reunion': 'bg-purple-100 text-purple-700',
    'Career': 'bg-blue-100 text-blue-700',
    'Seminar': 'bg-emerald-100 text-emerald-700',
    'Social': 'bg-pink-100 text-pink-700',
    'Batch': 'bg-amber-100 text-amber-700'
  };

  const isRegistered = (eventId: string) => registeredEvents.includes(eventId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Link to="/alumni/dashboard" className="inline-flex items-center gap-2 text-purple-200 hover:text-white mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Calendar className="w-8 h-8" /> Alumni Events
              </h1>
              <p className="text-purple-100 mt-2">Discover and register for upcoming alumni events</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                <span className="text-2xl font-bold">{registeredEvents.length}</span>
                <span className="text-purple-200 text-sm ml-2">Registered</span>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="text"
                placeholder="Search events..."
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="px-4 py-3 rounded-xl bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-300"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="Reunion">Reunion</option>
              <option value="Career">Career</option>
              <option value="Seminar">Seminar</option>
              <option value="Social">Social</option>
              <option value="Batch">Batch</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* My Registrations */}
        {registeredEvents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-emerald-600" /> My Registered Events
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {events.filter(e => isRegistered(e.id)).map(event => (
                <div key={event.id} className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[event.type]}`}>
                      {event.type}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                      <CheckCircle className="w-4 h-4" /> Registered
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900">{event.name}</h3>
                  <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {formatDate(event.date)}
                  </p>
                  <button 
                    onClick={() => handleUnregister(event.id)}
                    className="mt-3 text-xs text-red-600 hover:text-red-700 font-medium"
                  >
                    Cancel Registration
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Events */}
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <PartyPopper className="w-5 h-5 text-purple-600" /> Upcoming Events
        </h2>
        
        <div className="space-y-4">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-xl"></div>
                  <div className="flex-1 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))
          ) : filteredEvents.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-200">
              <Calendar className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Events Found</h3>
              <p className="text-gray-500">Try adjusting your search or filter</p>
            </div>
          ) : (
            filteredEvents.map(event => (
              <div 
                key={event.id}
                className={`bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all ${
                  event.is_featured ? 'ring-2 ring-purple-200' : ''
                }`}
              >
                {event.is_featured && (
                  <div className="bg-gradient-to-r from-purple-500 to-violet-500 text-white text-xs font-bold px-4 py-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Featured Event
                  </div>
                )}
                
                <div className="p-5">
                  <div className="flex flex-col lg:flex-row gap-5">
                    {/* Date Card */}
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-violet-100 rounded-xl flex flex-col items-center justify-center border border-purple-200">
                        <span className="text-xs font-bold text-purple-600 uppercase">
                          {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-2xl font-bold text-gray-900">
                          {new Date(event.date).getDate()}
                        </span>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${typeColors[event.type]}`}>
                            {event.type}
                          </span>
                          <h3 className="text-xl font-bold text-gray-900 mt-2">{event.name}</h3>
                          <p className="text-gray-600 mt-1 line-clamp-2">{event.description}</p>
                        </div>
                        
                        {isRegistered(event.id) ? (
                          <span className="flex items-center gap-1 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium whitespace-nowrap">
                            <CheckCircle className="w-4 h-4" /> Registered
                          </span>
                        ) : (
                          <button
                            onClick={() => { setSelectedEvent(event); setShowRegisterModal(true); }}
                            className="px-4 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors whitespace-nowrap"
                          >
                            Register
                          </button>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" /> {event.time}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" /> {event.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" /> 
                          {event.current_attendees}{event.attendees_limit ? `/${event.attendees_limit}` : ''} attending
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Register Modal */}
      {showRegisterModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Confirm Registration</h3>
                <button onClick={() => setShowRegisterModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="bg-purple-50 rounded-xl p-4 mb-4">
                <h4 className="font-bold text-gray-900">{selectedEvent.name}</h4>
                <p className="text-sm text-gray-600 mt-1">{formatDate(selectedEvent.date)} at {selectedEvent.time}</p>
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" /> {selectedEvent.location}
                </p>
              </div>
              
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-blue-700 flex items-start gap-2">
                  <UserCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  You will receive a confirmation email with event details and QR code for check-in.
                </p>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowRegisterModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleRegister}
                disabled={registering}
                className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {registering ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Registering...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" /> Confirm Registration
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniEvents;