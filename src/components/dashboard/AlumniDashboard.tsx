import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Briefcase, Calendar, ChevronRight, User, 
  FileText, CreditCard, Award, MapPin, TrendingUp, AlertCircle
} from 'lucide-react';

const AlumniDashboard: React.FC = () => {
  const { user } = useAuth(); 

  // Mock Data (Sa Phase 2, papalitan natin ito ng Real Data galing Supabase)
  const profileProgress = 65; // Example: 65% complete
  const upcomingEvents = [
    { id: 1, title: 'Grand Alumni Homecoming 2026', date: 'Dec 15, 2026', type: 'Reunion' },
    { id: 2, title: 'Tech Career Fair', date: 'Oct 20, 2026', type: 'Career' }
  ];
  const recommendedJobs = [
    { id: 1, title: 'Frontend Developer', company: 'Accenture', location: 'Taguig' },
    { id: 2, title: 'IT Project Manager', company: 'BDO Unibank', location: 'Makati' }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* 1. HERO SECTION: Emotional & Personalized */}
      <div className="relative bg-gradient-to-r from-blue-900 to-blue-700 rounded-3xl p-8 text-white shadow-xl overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome Home, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-blue-100 max-w-xl">
              We're glad to see you again. Check out the latest updates from your alma mater and connect with batchmates.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/alumni/profile" className="px-5 py-2.5 bg-white text-blue-900 font-bold rounded-xl text-sm hover:bg-gray-50 transition-colors shadow-sm">
                Update Profile
              </Link>
              <Link to="/alumni/donate" className="px-5 py-2.5 bg-blue-600/50 border border-blue-400 text-white font-bold rounded-xl text-sm hover:bg-blue-600 transition-colors">
                Give Back
              </Link>
            </div>
          </div>

          {/* Profile Completeness Widget (TRACER STUDY STRATEGY) */}
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 w-full md:w-auto min-w-[280px]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-blue-100">Profile Completeness</span>
              <span className="text-sm font-bold">{profileProgress}%</span>
            </div>
            <div className="w-full bg-blue-900/50 rounded-full h-2.5 mb-3">
              <div className="bg-green-400 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${profileProgress}%` }}></div>
            </div>
            <p className="text-xs text-blue-200 mb-3">
              Complete your career details to unlock exclusive job offers.
            </p>
            <Link to="/alumni/profile" className="text-xs font-bold text-white flex items-center gap-1 hover:underline">
              Complete Now <ChevronRight className="w-3 h-3"/>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. LEFT COLUMN: Main Content (Jobs & Events) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Quick Actions Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'My ID', icon: CreditCard, color: 'text-purple-600', bg: 'bg-purple-50', link: '/alumni/id' },
              { label: 'Request Docs', icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50', link: '/alumni/requests' },
              { label: 'Job Board', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50', link: '/alumni/jobs' },
              { label: 'Events', icon: Calendar, color: 'text-pink-600', bg: 'bg-pink-50', link: '/alumni/events' },
            ].map((action, idx) => (
              <Link key={idx} to={action.link} className={`${action.bg} p-4 rounded-2xl hover:shadow-md transition-all flex flex-col items-center justify-center gap-2 text-center group`}>
                <div className={`p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform`}>
                  <action.icon className={`w-6 h-6 ${action.color}`} />
                </div>
                <span className="text-sm font-bold text-gray-700">{action.label}</span>
              </Link>
            ))}
          </div>

          {/* Job Recommendations */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-gray-500"/> Recommended for You
              </h3>
              <Link to="/alumni/jobs" className="text-sm text-blue-600 font-bold hover:underline">View All</Link>
            </div>
            <div className="space-y-4">
              {recommendedJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-blue-100 hover:bg-blue-50/50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-500">
                      {job.company.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 group-hover:text-blue-700">{job.title}</h4>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        {job.company} • <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">{job.location}</span>
                      </p>
                    </div>
                  </div>
                  <button className="text-sm font-bold text-blue-600 border border-blue-200 px-4 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-all">
                    Apply
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* 3. RIGHT COLUMN: Updates & Status */}
        <div className="space-y-8">
          
          {/* Upcoming Events Widget */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-500"/> Upcoming Events
            </h3>
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex gap-3">
                  <div className="flex flex-col items-center justify-center bg-blue-50 text-blue-700 rounded-xl w-14 h-14 p-1 flex-shrink-0">
                    <span className="text-[10px] font-bold uppercase">{event.date.split(' ')[0]}</span>
                    <span className="text-xl font-bold leading-none">{event.date.split(' ')[1].replace(',','')}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{event.title}</h4>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded mt-1 inline-block">
                      {event.type}
                    </span>
                  </div>
                </div>
              ))}
              <Link to="/alumni/events" className="block w-full py-2 text-center text-sm font-bold text-gray-500 hover:text-blue-600 bg-gray-50 rounded-lg mt-2">
                View Calendar
              </Link>
            </div>
          </div>

          {/* Tracer Study / Employment Status */}
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-lg">
             <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-white/10 rounded-lg">
                 <TrendingUp className="w-5 h-5 text-green-400" />
               </div>
               <div>
                 <p className="text-xs text-gray-400 uppercase font-bold">Employment Status</p>
                 <p className="font-bold">Employed (Full-time)</p>
               </div>
             </div>
             <div className="text-xs text-gray-400 border-t border-white/10 pt-3">
               Last updated: 3 months ago
               <button className="block mt-2 text-green-400 font-bold hover:underline">Update Status</button>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AlumniDashboard;