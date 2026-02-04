/* src/components/alumni/AlumniJobs.tsx */
import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../../services/supabaseClient';
import { Briefcase, MapPin, Search, Loader2, Building2, ExternalLink } from 'lucide-react';

const AlumniJobs = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('All');

  useEffect(() => {
    const fetchJobs = async () => {
      const { data } = await supabase.from('jobs').select('*').eq('status', 'active').order('created_at', { ascending: false });
      if (data) setJobs(data);
      setLoading(false);
    };
    fetchJobs();
  }, []);

  const dynamicCategories = useMemo(() => {
    return ['All', ...Array.from(new Set(jobs.map(j => j.category)))];
  }, [jobs]);

  const filteredJobs = jobs.filter(j => {
    const matchesSearch = j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCat === 'All' || j.category === activeCat;
    return matchesSearch && matchesCat;
  });

  if (loading) return <div className="h-64 flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in pb-20">
      {/* SEARCH HEADER */}
      <div className="bg-slate-950 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-black mb-4 tracking-tighter uppercase italic">Career Opportunities</h1>
          <div className="max-w-xl relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5"/>
            <input 
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search job title or company..." 
              className="w-full pl-12 p-4 bg-white/10 backdrop-blur border border-white/10 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" 
            />
          </div>
        </div>
        <Briefcase className="absolute -right-10 -bottom-10 w-64 h-64 text-white/5 rotate-12" />
      </div>

      {/* DYNAMIC FILTERS */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {dynamicCategories.map(c => (
          <button key={c} onClick={() => setActiveCat(c)} className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCat === c ? 'bg-slate-900 text-white shadow-xl' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* JOBS GRID */}
      <div className="grid md:grid-cols-2 gap-8">
        {filteredJobs.length === 0 ? (
          <div className="col-span-2 py-20 text-center text-slate-400 font-bold italic">No matching job opportunities found.</div>
        ) : (
          filteredJobs.map(job => (
            <div key={job.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
              <div className="flex justify-between items-start mb-6">
                 <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-slate-300 text-2xl uppercase">
                    {job.company.charAt(0)}
                 </div>
                 <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{job.type}</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-2">{job.title}</h3>
              <p className="text-sm font-bold text-slate-400 mb-6 flex items-center gap-2"><Building2 className="w-4 h-4"/> {job.company}</p>
              
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-8">
                 <MapPin className="w-4 h-4 text-rose-500"/> {job.location}
              </div>

              <button className="w-full py-4 bg-slate-50 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2">
                 Apply Now <ExternalLink className="w-4 h-4"/>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlumniJobs;