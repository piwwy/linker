// src/pages/alumni/AlumniJobs.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { 
  Search, MapPin, Briefcase, Clock, Send, X, 
  Sparkles, Filter, ChevronRight, CheckCircle, 
  Loader2, Building2, LayoutGrid, History, TrendingUp, Globe,
  ShieldCheck, Zap
} from 'lucide-react';

interface Job {
  id: string; title: string; company: string; location: string;
  type: string; work_type: string; category: string;
  salary_range: string; description: string; created_at: string;
  target_courses: string[]; image_url?: string;
}

const AlumniJobs: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'discover' | 'my-apps'>('discover');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  const [userProfile, setUserProfile] = useState<any>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const departments = ['All', 'BSIT', 'BSCS', 'BSBA', 'BSHM', 'BSTM', 'BSOA', 'BSCrim', 'BSEd', 'BSPsych', 'BSA', 'BSEntrep', 'BSRealEstate', 'BSCustoms'];

  // Fetch user profile + applied job IDs (always)
  useEffect(() => {
    if (!user?.id) return;

    const fetchUserData = async () => {
      const { data: prof } = await supabase.from('profiles').select('*, course').eq('id', user.id).single();
      setUserProfile(prof);

      const { data: apps } = await supabase
        .from('job_applications')
        .select('job_id')
        .eq('alumni_id', user.id);

      if (apps) {
        setAppliedJobIds(new Set(apps.map(a => a.job_id)));
      }
    };

    fetchUserData();
  }, [user]);

  // Fetch tab-specific data
  useEffect(() => {
    const fetchTabData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'discover') {
          const { data } = await supabase
            .from('jobs')
            .select('*')
            .eq('status', 'active')
            .order('created_at', { ascending: false });
          setJobs(data || []);
        } else {
          const { data } = await supabase
            .from('job_applications')
            .select('*, jobs(*)')
            .eq('alumni_id', user?.id)
            .order('applied_at', { ascending: false });
          setMyApplications(data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTabData();
  }, [activeTab, user]);

  // --- INTERNAL UI COMPONENTS ---
  const StatusStepper = ({ status }: { status: string }) => {
    const steps = [
      { id: 'pending', label: 'Applied', icon: Send },
      { id: 'reviewed', label: 'Reviewing', icon: Search },
      { id: 'shortlisted', label: 'Shortlisted', icon: TrendingUp },
      { id: 'hired', label: 'Final Decision', icon: ShieldCheck },
    ];
    const currentStepIndex = steps.findIndex(s => s.id === status);

    return (
      <div className="flex items-center justify-between w-full mt-6 px-2">
        {steps.map((step, idx) => {
          const isCompleted = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          const Icon = step.icon;
          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center gap-2 relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  isCompleted ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white border-slate-100 text-slate-300'
                }`}>
                  <Icon className={`w-4 h-4 ${isCurrent ? 'animate-pulse' : ''}`} />
                </div>
                <span className={`text-[9px] font-black uppercase tracking-widest ${isCompleted ? 'text-blue-600' : 'text-slate-300'}`}>{step.label}</span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-[2px] mb-6 transition-all duration-1000 ${idx < currentStepIndex ? 'bg-blue-600' : 'bg-slate-100'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  // --- HANDLERS ---
  const handleWithdraw = async (appId: string, jobTitle: string) => {
    if (!window.confirm(`Are you sure you want to withdraw your application for "${jobTitle}"?`)) return;
    try {
      const { error } = await supabase.from('job_applications').delete().eq('id', appId);
      if (error) throw error;
      showToast({ title: 'Withdrawn', message: 'Application removed.', type: 'info' });
      setMyApplications(prev => prev.filter(a => a.id !== appId));
      // Refresh applied IDs
      const { data: apps } = await supabase
        .from('job_applications')
        .select('job_id')
        .eq('alumni_id', user?.id);
      if (apps) {
        setAppliedJobIds(new Set(apps.map(a => a.job_id)));
      }
    } catch (err: any) {
      showToast({ title: 'Failed', message: err.message, type: 'error' });
    }
  };

  const handleApply = async () => {
    if (!user || !selectedJob) return;
    if (appliedJobIds.has(selectedJob.id)) {
      showToast({ title: 'Already Applied', message: 'Check your My Tracks.', type: 'info' });
      return;
    }
    setApplying(true);
    try {
      const { error } = await supabase.from('job_applications').insert([{
        job_id: selectedJob.id,
        alumni_id: user.id,
        cover_letter: coverLetter,
        portfolio_url: portfolioUrl,
        status: 'pending',
        
      }]);
      if (error) throw error;
      showToast({ title: 'Success!', message: `Applied to ${selectedJob.company}`, type: 'success' });
      setAppliedJobIds(prev => new Set(prev).add(selectedJob.id));
      setShowApplyModal(false);
      setCoverLetter('');
    } catch (err: any) {
      showToast({ title: 'Failed', message: err.message, type: 'error' });
    } finally {
      setApplying(false);
    }
  };

  const handleJobClick = (job: Job) => {
    if (appliedJobIds.has(job.id)) {
      showToast({ title: 'Already Applied', message: 'Switching to My Tracks...', type: 'info' });
      setActiveTab('my-apps');
    } else {
      setSelectedJob(job);
      setShowApplyModal(true);
    }
  };

  const userCourse = userProfile?.course;

  const filteredAndSortedJobs = useMemo(() => {
    let filtered = jobs.filter(j =>
      (selectedDept === 'All' || j.target_courses?.includes(selectedDept)) &&
      (j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
       j.company.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Sort: Best matches first, then newest
    return filtered.sort((a, b) => {
      const aMatch = userCourse && a.target_courses?.includes(userCourse) ? 1 : 0;
      const bMatch = userCourse && b.target_courses?.includes(userCourse) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [jobs, searchTerm, selectedDept, userCourse]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-10">
      
      {/* 1. PREMIUM HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-900 flex items-center gap-3">
            <Zap className="w-10 h-10 text-blue-600 fill-blue-600"/> Career Port
          </h1>
          <p className="text-slate-400 font-bold">Exclusive career opportunities for Linker Alumni graduates.</p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full md:w-auto shadow-inner">
           <button onClick={() => setActiveTab('discover')} className={`flex-1 md:flex-none px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'discover' ? 'bg-white text-blue-600 shadow-xl shadow-blue-100/50' : 'text-slate-400 hover:text-slate-600'}`}>
              <LayoutGrid className="w-4 h-4"/> Discovery
           </button>
           <button onClick={() => setActiveTab('my-apps')} className={`flex-1 md:flex-none px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'my-apps' ? 'bg-white text-blue-600 shadow-xl shadow-blue-100/50' : 'text-slate-400 hover:text-slate-600'}`}>
              <History className="w-4 h-4"/> My Tracks {myApplications.length > 0 && <span className="ml-1 bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-md text-[9px]">{myApplications.length}</span>}
           </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* 2. SIDEBAR */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm space-y-6">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Search Engine</h3>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input placeholder="Search roles..." className="w-full pl-11 p-4 bg-slate-50 rounded-2xl border-none text-xs font-bold focus:ring-2 focus:ring-blue-100 outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
              <div className="space-y-2">
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 ml-1">Specialization</p>
                 <div className="flex flex-wrap gap-2">
                   {departments.slice(0, 8).map(d => (
                     <button key={d} onClick={() => setSelectedDept(d)} className={`px-4 py-2 rounded-full text-[10px] font-black uppercase transition-all ${selectedDept === d ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>{d}</button>
                   ))}
                 </div>
              </div>
           </div>
           
           <div className="bg-gradient-to-br from-indigo-900 to-blue-950 p-8 rounded-[2rem] text-white shadow-2xl relative overflow-hidden group">
              <Sparkles className="absolute -top-4 -right-4 w-24 h-24 text-white/5 group-hover:rotate-12 transition-transform duration-700"/>
              <h4 className="text-xl font-black mb-2 tracking-tighter uppercase">Verified Profile</h4>
              <p className="text-blue-200 text-xs leading-relaxed mb-6 font-medium">Your Academic Credentials are automatically synced for matching.</p>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full border border-white/10 w-fit">
                 <ShieldCheck className="w-3 h-3 text-emerald-400"/>
                 <span className="text-[9px] font-black uppercase tracking-widest">Active Status</span>
              </div>
           </div>
        </div>

        {/* 3. MAIN AREA */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 animate-pulse">
                  <div className="h-32 bg-slate-100 rounded-2xl mb-6"></div>
                  <div className="h-6 bg-slate-100 rounded-full w-3/4 mb-4"></div>
                  <div className="h-4 bg-slate-100 rounded-full w-1/2"></div>
                </div>
              ))}
            </div>
          ) : activeTab === 'discover' ? (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredAndSortedJobs.length === 0 ? (
                <div className="col-span-2 py-20 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                  <p className="text-slate-400 font-black uppercase tracking-widest">No opportunities match your filters yet.</p>
                </div>
              ) : filteredAndSortedJobs.map(job => {
                const isApplied = appliedJobIds.has(job.id);
                const isBestMatch = userCourse && job.target_courses?.includes(userCourse);

                return (
                  <div
                    key={job.id}
                    onClick={() => handleJobClick(job)}
                    className={`group relative bg-white p-8 rounded-[2.5rem] border ${isApplied ? 'border-emerald-500 shadow-xl shadow-emerald-100/30' : 'border-slate-100 hover:border-blue-200 hover:shadow-2xl hover:-translate-y-1'} cursor-pointer transition-all duration-500`}
                  >
                    {isBestMatch && (
                      <div className="absolute top-6 right-8">
                        <span className="bg-gradient-to-r from-rose-500 to-pink-600 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 shadow-lg shadow-rose-100 animate-pulse">
                          <Sparkles className="w-3 h-3"/> Best Match
                        </span>
                      </div>
                    )}
                    {isApplied && (
                      <div className="absolute top-6 left-8">
                        <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1">
                          <CheckCircle className="w-3 h-3"/> Applied
                        </span>
                      </div>
                    )}
                    <div className="flex gap-5 mb-8">
                      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform duration-500">
                        {job.image_url ? <img src={job.image_url} alt={job.company} className="w-full h-full object-cover rounded-2xl" /> : <Building2 className="w-8 h-8 text-blue-600"/>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tighter leading-none mb-1">{job.title}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{job.company}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-8">
                      <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100"><MapPin className="w-3.5 h-3.5 text-rose-500"/><span className="text-[10px] font-black text-slate-600 uppercase truncate">{job.location}</span></div>
                      <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100"><Clock className="w-3.5 h-3.5 text-blue-500"/><span className="text-[10px] font-black text-slate-600 uppercase truncate">{job.work_type}</span></div>
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                      <span className="text-sm font-black text-emerald-600">₱{job.salary_range || 'Negotiable'}</span>
                      <div className={`p-3 rounded-full transition-all duration-500 ${isApplied ? 'bg-emerald-600 text-white' : 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'}`}>
                        {isApplied ? <CheckCircle className="w-5 h-5"/> : <ChevronRight className="w-5 h-5"/>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* MY APPLICATIONS TRACKER */
            <div className="space-y-6">
              {myApplications.length === 0 ? (
                <div className="py-20 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                  <p className="text-slate-400 font-black uppercase tracking-widest text-xl">No active applications yet.<br/>Start exploring opportunities!</p>
                </div>
              ) : myApplications.map(app => (
                <div key={app.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-md transition-all space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                        <Briefcase className="w-8 h-8 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 tracking-tighter text-xl leading-none mb-1">{app.jobs?.title}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{app.jobs?.company}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Submitted On</p>
                      <p className="text-xs font-bold text-slate-600">{new Date(app.applied_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 border-dashed">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Application Progress</p>
                    <StatusStepper status={app.status} />
                  </div>
                  <div className="flex justify-end pt-2">
                    <button onClick={() => handleWithdraw(app.id, app.jobs?.title)} className="text-[10px] font-black text-slate-400 uppercase hover:text-rose-500 transition-all">Withdraw Application</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. APPLICATION MODAL */}
      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-xl rounded-[3.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="p-10 border-b border-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Express Submission</h3>
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.3em] mt-1">{selectedJob.company}</p>
              </div>
              <button onClick={() => setShowApplyModal(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><X /></button>
            </div>
            <div className="p-10 space-y-8">
               <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Role Overview</p>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">"{selectedJob.description}"</p>
               </div>
               
               <div className="space-y-3">
                
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Letter of Intent</label>
                  <div className="relative">
    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
    <input 
      type="url"
      className="w-full pl-11 p-4 bg-slate-50 rounded-full border-none font-bold text-xs outline-none focus:ring-2 focus:ring-blue-100 transition-all" 
      placeholder="https://yourportfolio.com" 
      value={portfolioUrl}
      onChange={e => setPortfolioUrl(e.target.value)}
    />
  </div>
                  <textarea rows={4} className="w-full p-6 bg-slate-50 rounded-[2.5rem] border-none text-sm font-medium text-slate-600 focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-all" placeholder="Tell the recruitment team why you are the ideal candidate for this path..." value={coverLetter} onChange={e => setCoverLetter(e.target.value)} />
               </div>
               <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-4 animate-in slide-in-from-bottom-2">
                  <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0"/>
                  <p className="text-[10px] text-emerald-700 font-bold leading-tight">Your verified profile and academic records will be shared automatically with {selectedJob.company}.</p>
               </div>
            </div>
            <div className="p-10 border-t border-slate-50 flex gap-4">
               <button onClick={() => setShowApplyModal(false)} className="flex-1 py-5 bg-slate-100 text-slate-500 font-black rounded-full uppercase text-[10px]">Discard</button>
               <button onClick={handleApply} disabled={applying || !coverLetter.trim()} className="flex-[2] py-5 bg-blue-600 text-white font-black rounded-full shadow-2xl shadow-blue-100 hover:bg-blue-700 uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-2">
                 {applying ? <Loader2 className="animate-spin w-4 h-4"/> : 'Submit Application'}
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniJobs;