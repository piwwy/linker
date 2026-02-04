import React, { useEffect, useState } from 'react';
import { Briefcase, Building, Search, PlusCircle, Users } from 'lucide-react';
import { supabase } from '@/services/supabaseClient';

const AlumniJobs = () => {
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState<any[]>([]);
useEffect(() => {
  const fetchJobs = async () => {
    // Kinukuha ang data mula sa bagong gawang 'jobs' table
    const { data } = await supabase
      .from('jobs')
      .select('*')
      .eq('status', 'active'); 
    if (data) setJobs(data);
  };
  fetchJobs();
}, []);
  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">Career Center</h1>
           <p className="text-gray-500 text-sm">Find jobs, mentorships, and partnerships.</p>
        </div>
        <button className="px-6 py-2.5 bg-blue-900 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-blue-800">
           <PlusCircle className="w-5 h-5"/> Post a Job
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 overflow-x-auto">
        {['jobs', 'mentorship', 'partners'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-bold capitalize border-b-2 transition-colors ${
              activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'jobs' ? 'Job Board' : tab}
          </button>
        ))}
      </div>

      {/* Content Area */}
      {activeTab === 'jobs' && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Job Card */}
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:border-blue-300 transition-all group">
               <div className="flex justify-between items-start mb-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-600">L</div>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Full-time</span>
               </div>
               <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600">Software Engineer</h3>
               <p className="text-sm text-gray-500 mb-4">Linker Tech Solutions • Makati City</p>
               <div className="flex gap-2">
                  <button className="flex-1 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700">Apply Now</button>
                  <button className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"><Briefcase className="w-4 h-4 text-gray-500"/></button>
               </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'mentorship' && (
        <div className="grid md:grid-cols-3 gap-6">
           {/* Mentor Card */}
           {[1, 2].map(i => (
             <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto mb-3 flex items-center justify-center">
                   <Users className="w-8 h-8 text-blue-600"/>
                </div>
                <h3 className="font-bold text-gray-900">Engr. Juan Dela Cruz</h3>
                <p className="text-xs text-blue-600 font-bold uppercase mb-2">Senior Architect</p>
                <p className="text-xs text-gray-500 mb-4">"I can help you with portfolio reviews and career advice in construction."</p>
                <button className="w-full py-2 border border-blue-600 text-blue-600 text-xs font-bold rounded-lg hover:bg-blue-50">Request Mentorship</button>
             </div>
           ))}
        </div>
      )}

      {activeTab === 'partners' && (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center">
           <h3 className="font-bold text-gray-800 mb-6">Our Industry Partners</h3>
           <div className="flex flex-wrap justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all">
              {/* Partner Logos Placeholders */}
              <div className="text-2xl font-bold text-gray-400">ACCENTURE</div>
              <div className="text-2xl font-bold text-gray-400">IBM</div>
              <div className="text-2xl font-bold text-gray-400">SAMSUNG</div>
              <div className="text-2xl font-bold text-gray-400">GLOBE</div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AlumniJobs;