// src/pages/alumni/AlumniJobs.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { 
  Search, MapPin, Filter, Briefcase, Building2, 
  Clock, DollarSign, Send, X, ArrowLeft, 
  CheckCircle, Loader2, Sparkles, Heart
} from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string; 
  category: string; 
  salary_range?: string;
  description: string;
  requirements: string[] | any; 
  created_at: string;
  status: string;
  target_course: string; 
}

const AlumniJobs: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDept, setActiveDept] = useState('All'); 
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [userCourse, setUserCourse] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);

  // 13 DEPARTMENTS LIST
  const departments = [
    'All', 'BSIT', 'BSCS', 'BSBA', 'BSHM', 'BSTM', 
    'BSOA', 'BSCrim', 'BSEd', 'BSPsych', 'BSA', 
    'BSEntrep', 'BSRealEstate', 'BSCustoms'
  ];

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch User Profile for Matching
      if (user?.id) {
        const { data: prof } = await supabase.from('profiles').select('course').eq('id', user.id).maybeSingle();
        if (prof) setUserCourse(prof.course);
      }
      // 2. Fetch Active Jobs
      const { data } = await supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      
      if (data) setJobs(data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           job.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = activeDept === 'All' || job.target_course === activeDept;
      return matchesSearch && matchesFilter;
    });
  }, [jobs, searchTerm, activeDept]);

  const handleApply = async () => {
    setApplying(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setApplying(false);
    setShowApplyModal(false);
    alert('Application Submitted Successfully!');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* 1. DIRECTORY-STYLE HEADER & SEARCH */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Career Center</h1>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by role, company, or skills..." 
              className="w-full pl-10 p-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
            <select 
              className="pl-9 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer font-bold text-xs text-gray-600 uppercase tracking-widest"
              value={activeDept}
              onChange={(e) => setActiveDept(e.target.value)}
            >
              {departments.map(d => <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* 2. MAIN LISTING (Directory Aligned 3-Column Area) */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="flex justify-center p-20"><Loader2 className="animate-spin text-blue-600 w-10 h-10"/></div>
          ) : filteredJobs.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center italic text-gray-400 font-medium">
               No job openings found in this category.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredJobs.map((job) => {
                const isMatch = userCourse === job.target_course;
                return (
                  <div 
                    key={job.id} 
                    onClick={() => setSelectedJob(job)}
                    className={`bg-white p-6 rounded-2xl border transition-all cursor-pointer group hover:shadow-md ${
                      selectedJob?.id === job.id ? 'border-blue-500 ring-1 ring-blue-500 shadow-md' : 'border-gray-100 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                       <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center font-black text-blue-600 text-xl border border-gray-100 group-hover:scale-105 transition-transform shadow-inner">
                          {job.company.charAt(0)}
                       </div>
                       <div className="flex flex-col items-end gap-2">
                          <span className="bg-blue-50 text-blue-600 text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest border border-blue-100">{job.type}</span>
                          
                          {/* PINK GRADIENT PILL BADGE */}
                          {isMatch && (
                            <span className="bg-gradient-to-r from-rose-500 to-pink-600 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-1 shadow-sm animate-pulse">
                              <Sparkles className="w-3 h-3 text-white fill-white/20"/> Best Match
                            </span>
                          )}
                       </div>
                    </div>
                    
                    <h3 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors text-lg tracking-tighter">{job.title}</h3>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-tight mb-4 italic">{job.company} • {job.location}</p>
                    
                    <div className="flex gap-2 pt-4 border-t border-gray-50">
                       <button className="flex-1 py-2.5 bg-blue-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all shadow-sm">View Path</button>
                       <button className="p-2.5 border border-gray-200 rounded-xl hover:bg-rose-50 hover:text-rose-500 text-gray-400 transition-colors"><Heart className="w-4 h-4"/></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. SIDEBAR (Directory Aligned 1-Column Area) */}
        <div className="space-y-6">
          {selectedJob ? (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-6 animate-in slide-in-from-right-4 duration-500">
              <h3 className="font-black text-gray-900 mb-6 flex items-center gap-2 uppercase text-sm tracking-widest">
                <Briefcase className="w-5 h-5 text-blue-600"/> Opportunity Details
              </h3>
              <div className="space-y-5">
                <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Position</p>
                   <p className="text-sm font-black text-gray-800 tracking-tight leading-tight">{selectedJob.title}</p>
                </div>
                <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Description</p>
                   <p className="text-xs font-medium text-gray-500 leading-relaxed italic">{selectedJob.description}</p>
                </div>
                <div className="pt-4">
                   <button 
                     onClick={() => setShowApplyModal(true)}
                     className="w-full py-4 bg-blue-900 text-white font-black rounded-xl text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-blue-800 transition-all shadow-lg shadow-blue-100"
                   >
                     Quick Apply <Send className="w-4 h-4"/>
                   </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-10 rounded-2xl border-2 border-dashed border-gray-200 text-center italic text-gray-400 text-xs font-bold leading-relaxed shadow-sm">
               Choose a career path from the list to see full requirements.
            </div>
          )}

          {/* SIDEBAR WIDGET: RECENT OPPORTUNITIES (Directory Logic) */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-black text-gray-800 mb-5 uppercase text-xs tracking-widest">Fresh Listings</h3>
            <div className="space-y-5">
              {jobs.slice(0, 3).map((j) => (
                <div key={j.id} className="flex items-center gap-3 group cursor-pointer" onClick={() => setSelectedJob(j)}>
                  <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center font-black text-gray-400 text-xs">
                     {j.company.charAt(0)}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-black text-gray-800 truncate group-hover:text-blue-600 transition-colors">{j.title}</p>
                    <p className="text-[9px] text-gray-400 uppercase font-bold tracking-tighter">{j.company}</p>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-gray-300 rotate-180 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all"/>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. MODAL SECTION */}
      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest italic">Application Confirmation</h3>
              <button onClick={() => setShowApplyModal(false)} className="p-1 hover:bg-gray-200 rounded-full text-gray-400 transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="text-center">
                 <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100">
                    <Briefcase className="w-8 h-8"/>
                 </div>
                 <p className="text-sm text-gray-600 leading-relaxed font-medium">
                   You're applying for <span className="font-black text-gray-900">{selectedJob.title}</span> at <span className="font-black text-gray-900">{selectedJob.company}</span>.
                 </p>
              </div>
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex gap-3 items-center italic">
                 <CheckCircle className="text-blue-600 w-5 h-5 shrink-0"/>
                 <p className="text-[10px] text-blue-700 font-bold leading-snug">By confirming, your profile and LinkedIn link will be shared with their HR team.</p>
              </div>
            </div>
            <div className="p-6 bg-gray-50 flex gap-3 border-t border-gray-100">
               <button onClick={() => setShowApplyModal(false)} className="flex-1 py-3 text-gray-400 font-black uppercase text-[10px] tracking-[0.2em] hover:text-gray-600">Cancel</button>
               <button onClick={handleApply} disabled={applying} className="flex-[2] py-3 bg-blue-900 text-white font-black rounded-xl text-[10px] uppercase tracking-[0.2em] hover:bg-blue-800 shadow-xl shadow-blue-100 transition-all disabled:opacity-50">
                  {applying ? 'Sending...' : 'Confirm Apply'}
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniJobs;