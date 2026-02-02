import React from 'react';
import { Calendar, MapPin, Clock, Image as ImageIcon } from 'lucide-react';

const AlumniEvents = () => {
  return (
    <div className="space-y-8 animate-in fade-in">
       {/* Featured Event Hero */}
       <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden bg-gray-900 flex items-end p-8 group">
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent z-10"></div>
          {/* Placeholder Image BG */}
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1523580494863-6f3031224c94?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80')] bg-cover bg-center opacity-60 group-hover:scale-105 transition-transform duration-700"></div>
          
          <div className="relative z-20 text-white w-full">
             <span className="bg-blue-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">Featured</span>
             <h1 className="text-3xl md:text-4xl font-bold mb-2">Grand Alumni Homecoming 2026</h1>
             <div className="flex flex-col md:flex-row gap-4 text-sm text-gray-200 mb-6">
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4"/> December 15, 2026</span>
                <span className="flex items-center gap-2"><MapPin className="w-4 h-4"/> School Gymnasium</span>
             </div>
             <button className="bg-white text-gray-900 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors">RSVP Now</button>
          </div>
       </div>

       {/* Categories */}
       <div className="flex gap-3 overflow-x-auto pb-2">
          {['All Events', 'Reunions', 'Webinars', 'Sports', 'Career Fairs'].map((cat, idx) => (
             <button key={idx} className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap ${idx === 0 ? 'bg-blue-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {cat}
             </button>
          ))}
       </div>

       {/* Event Grid */}
       <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
             <div key={i} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="h-40 bg-gray-200 relative">
                   <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-lg text-center shadow-sm">
                      <p className="text-xs text-gray-500 uppercase font-bold">OCT</p>
                      <p className="text-xl font-bold text-gray-900">20</p>
                   </div>
                </div>
                <div className="p-5">
                   <h3 className="font-bold text-gray-900 mb-1">Tech Career Summit</h3>
                   <p className="text-xs text-gray-500 mb-4 flex items-center gap-1"><Clock className="w-3 h-3"/> 1:00 PM - 5:00 PM</p>
                   <button className="w-full py-2 border border-blue-200 text-blue-600 font-bold rounded-lg hover:bg-blue-50 text-sm">View Details</button>
                </div>
             </div>
          ))}
       </div>

       {/* Past Gallery */}
       <div className="bg-gray-50 rounded-3xl p-8 border border-gray-200">
          <div className="flex justify-between items-end mb-6">
             <div>
                <h3 className="text-xl font-bold text-gray-900">Past Events Gallery</h3>
                <p className="text-gray-500 text-sm">Relive the memories.</p>
             </div>
             <button className="text-blue-600 text-sm font-bold flex items-center gap-1">View All <ImageIcon className="w-4 h-4"/></button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {[1, 2, 3, 4].map(i => (
                <div key={i} className="aspect-square bg-gray-300 rounded-xl hover:opacity-90 transition-opacity cursor-pointer"></div>
             ))}
          </div>
       </div>
    </div>
  );
};

export default AlumniEvents;