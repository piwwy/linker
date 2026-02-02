import React, { useState } from 'react';
import { Search, MapPin, Filter, UserPlus, Mail } from 'lucide-react';

const AlumniDirectory = () => {
  const [filter, setFilter] = useState('All');

  // Mock Data
  const alumni = [
    { id: 1, name: 'Sarah Geronimo', batch: '2020', course: 'BSIT', company: 'Google', location: 'Singapore' },
    { id: 2, name: 'Coco Martin', batch: '2019', course: 'BSCS', company: 'Freelance', location: 'Manila' },
    { id: 3, name: 'Anne Curtis', batch: '2021', course: 'BSBA', company: 'Shopee', location: 'Makati' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in">
      {/* Header & Search */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Alumni Directory</h1>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input type="text" placeholder="Search by name, company, or course..." className="w-full pl-10 p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <button className="flex items-center gap-2 px-4 py-3 border rounded-xl hover:bg-gray-50 text-gray-600 font-medium">
            <Filter className="w-5 h-5" /> Filters
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Directory Grid */}
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
          {alumni.map((alum) => (
            <div key={alum.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
              <div className="w-20 h-20 bg-gray-200 rounded-full mb-3 overflow-hidden">
                <img src={`https://ui-avatars.com/api/?name=${alum.name}`} alt={alum.name} />
              </div>
              <h3 className="font-bold text-gray-800">{alum.name}</h3>
              <p className="text-sm text-blue-600 font-medium">{alum.course} Batch {alum.batch}</p>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1 justify-center">
                 <BriefcaseIcon className="w-3 h-3"/> {alum.company}
              </p>
              <div className="mt-4 flex gap-2 w-full">
                <button className="flex-1 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700">Connect</button>
                <button className="flex-1 py-2 border border-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-50">Message</button>
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar: Map & People You May Know */}
        <div className="space-y-6">
          {/* Interactive Map Placeholder */}
          <div className="bg-blue-900 rounded-2xl p-6 text-white text-center h-64 flex flex-col items-center justify-center relative overflow-hidden group">
            <MapPin className="w-12 h-12 mb-2 text-blue-300" />
            <h3 className="font-bold">Alumni Map</h3>
            <p className="text-sm text-blue-200">See where your batchmates are now.</p>
            <button className="mt-4 px-4 py-2 bg-white text-blue-900 text-xs font-bold rounded-lg">Open Map View</button>
            <div className="absolute inset-0 bg-black/20 hidden group-hover:block transition-all"></div>
          </div>

          {/* People You May Know */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-4">People You May Know</h3>
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">John Doe</p>
                    <p className="text-xs text-gray-500">Batch 2020 • Same Course</p>
                  </div>
                  <button className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100"><UserPlus className="w-4 h-4"/></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const BriefcaseIcon = ({className}: {className?: string}) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
)

export default AlumniDirectory;