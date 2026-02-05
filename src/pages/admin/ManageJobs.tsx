/* src/pages/admin/ManageJobs.tsx */
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import AdminResourceCard from './AdminResourceCard';
import { 
  Plus, Briefcase, MapPin, X, Loader2, Search, 
  Archive, CheckCircle, Clock, Building2, 
  Users, TrendingUp, DollarSign, Target, Sparkles, Filter
} from 'lucide-react';
import AdminPageLayout from '../../components/admin/AdminPageLayout';

const ManageJobs = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterTab, setFilterTab] = useState<'active' | 'archived'>('active');
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isApplicantsModalOpen, setIsApplicantsModalOpen] = useState(false);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [fetchingApplicants, setFetchingApplicants] = useState(false);
  const [activeJobTitle, setActiveJobTitle] = useState('');

  // 13 DEPARTMENTS FOR ALIGNMENT
  const departments = [
    'BSIT', 'BSCS', 'BSBA', 'BSHM', 'BSTM', 'BSOA', 
    'BSCrim', 'BSEd', 'BSPsych', 'BSA', 'BSEntrep', 
    'BSRealEstate', 'BSCustoms'
  ];

  const [formData, setFormData] = useState({
  title: '', 
  company: '', 
  location: '', 
  type: 'Full-time', // Employment Type (Full-time, Part-time)
  work_type: 'On-site', // Work Setup (Remote, Hybrid)
  category: 'BSIT', 
  description: '', 
  target_courses: [] as string[], // Array para sa pills
  salary_range: ''
});

// Function para magdagdag ng Dept sa Pill list
const addDept = (dept: string) => {
  if (dept !== 'Select' && !formData.target_courses.includes(dept)) {
    setFormData({ ...formData, target_courses: [...formData.target_courses, dept] });
  }
};

// Function para mag-remove ng Dept
const removeDept = (deptToRemove: string) => {
  setFormData({
    ...formData,
    target_courses: formData.target_courses.filter(d => d !== deptToRemove)
  });
};

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    const { data } = await supabase.from('jobs').select('*').order('created_at', { ascending: false });
    if (data) setJobs(data);
  };

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'archived' : 'active';
    const { error } = await supabase.from('jobs').update({ status: newStatus }).eq('id', id);
    if (!error) {
      fetchJobs();
      showToast({ 
        title: newStatus === 'archived' ? 'Job Archived' : 'Job Restored', 
        message: `Opportunity is now ${newStatus}.`, 
        type: 'success' 
      });
    }
  };

  const openApplicantsList = async (jobId: string, jobTitle: string) => {
    setIsApplicantsModalOpen(true);
    setActiveJobTitle(jobTitle);
    setFetchingApplicants(true);
    try {
      const { data } = await supabase
        .from('job_applications')
        .select('applied_at, profiles:alumni_id ( first_name, last_name, email, linkedin_url )')
        .eq('job_id', jobId);
      setApplicants(data || []);
    } catch (err: any) {
      showToast({ title: 'Error', message: err.message, type: 'error' });
    } finally {
      setFetchingApplicants(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { error } = isEditing 
        ? await supabase.from('jobs').update(formData).eq('id', editingId)
        : await supabase.from('jobs').insert([{ ...formData, status: 'active' }]);

      if (error) throw error;

      showToast({ 
        title: isEditing ? 'Update Successful' : 'Job Launched!', 
        message: isEditing ? 'Details have been updated.' : `${formData.title} is now live for alumni.`, 
        type: 'success' 
      });
      
      setIsModalOpen(false);
      fetchJobs();
    } catch (err: any) {
      showToast({ title: 'Post Failed', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminPageLayout title="Job Board Manager" subtitle="Approve and manage career opportunities" icon={Briefcase}>
      
      {/* 1. STATISTICS ROW */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex gap-3 w-full md:w-auto">
           <div className="bg-white px-5 py-4 rounded-2xl border border-gray-100 shadow-sm flex-1 md:flex-none min-w-[140px]">
              <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Active Roles</p>
              <p className="text-2xl font-black text-gray-800">{jobs.filter(j => j.status === 'active').length}</p>
           </div>
           <div className="bg-white px-5 py-4 rounded-2xl border border-gray-100 shadow-sm flex-1 md:flex-none min-w-[140px]">
              <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Applications</p>
              <p className="text-2xl font-black text-blue-600">--</p>
           </div>
        </div>
        <button 
          onClick={() => { setFormData({ title: '', company: '', location: '', type: 'Full-time', work_type: 'On-site', category: 'BSIT', description: '', target_courses: [], salary_range: '' }); setIsEditing(false); setIsModalOpen(true); }}
          className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" /> Launch New Job
        </button>
      </div>

      {/* 2. FILTER TABS */}
      <div className="flex items-center justify-between mb-6 px-2">
        <h3 className="text-lg font-black text-gray-800 flex items-center gap-2 uppercase tracking-tighter italic">
          <TrendingUp className="w-5 h-5 text-blue-500" /> 
          {filterTab === 'active' ? 'Live Opportunities' : 'Archived Path'}
        </h3>
        
        <div className="flex bg-gray-100 p-1 rounded-xl shadow-inner">
          <button 
            onClick={() => setFilterTab('active')}
            className={`px-6 py-2 text-xs font-black rounded-lg transition-all ${filterTab === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
          >
            ACTIVE
          </button>
          <button 
            onClick={() => setFilterTab('archived')}
            className={`px-6 py-2 text-xs font-black rounded-lg transition-all ${filterTab === 'archived' ? 'bg-white text-amber-600 shadow-sm' : 'text-gray-400'}`}
          >
            ARCHIVED
          </button>
        </div>
      </div>

      {/* 3. JOB CARDS GRID */}
      <div className="grid md:grid-cols-3 gap-6">
        {jobs.filter(j => j.status === filterTab).length === 0 ? (
          <div className="col-span-3 py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
             <Briefcase className="w-12 h-12 text-gray-200 mx-auto mb-3" />
             <p className="text-gray-400 font-bold italic">No records found.</p>
          </div>
        ) : (
          jobs.filter(j => j.status === filterTab).map(job => (
            <AdminResourceCard 
              key={job.id}
              title={job.title}
              subtitle={job.company}
              category={job.target_course}
              status={job.status}
              onEdit={() => { setFormData(job); setEditingId(job.id); setIsEditing(true); setIsModalOpen(true); }}
              onDelete={() => handleStatusToggle(job.id, job.status)}
            >
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
                    <MapPin className="w-3 h-3 text-rose-500"/> {job.location}
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-lg text-[9px] font-black uppercase">
                    {job.type}
                  </span>
                </div>

                <button 
                  onClick={() => openApplicantsList(job.id, job.title)}
                  className="w-full py-3 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2 border border-blue-100"
                >
                  <Users className="w-4 h-4" /> Track Applicants
                </button>
              </div>
            </AdminResourceCard>
          ))
        )}
      </div>

      {/* 4. REFINED MODAL: POST OPPORTUNITY */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in">
          <div className="bg-white p-10 rounded-[3rem] w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh] relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 p-2 hover:bg-slate-100 rounded-full transition-transform hover:rotate-90"><X /></button>
            
            <div className="mb-8">
              <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic">
                {isEditing ? 'Refine Posting' : 'Launch Opportunity'}
              </h3>
              <p className="text-sm text-slate-400 font-medium">Connect alumni with their next career milestone.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Job Title */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Position Title</label>
                <div className="relative">
                   <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
{/* */}
<input 
  className="w-full pl-11 p-4 bg-slate-50 rounded-2xl border-2 border-transparent font-bold outline-none focus:border-blue-500/20 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all duration-300" 
  value={formData.title} 
  onChange={e => setFormData({...formData, title: e.target.value})} 
  required 
  placeholder="e.g., Senior Software Developer" 
/>                </div>
              </div>

              {/* Company & Location */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Company Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input className="w-full pl-11 p-4 bg-slate-50 rounded-2xl border-none font-bold outline-none focus:ring-2 focus:ring-blue-100 transition-all" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} required placeholder="Google PH" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
  <div className="space-y-2">
    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Work Location</label>
    <input className="w-full p-4 bg-slate-50 rounded-full border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" 
      value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="City, Country" />
  </div>
  <div className="space-y-2">
    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Work Setup</label>
    <select className="w-full p-4 bg-slate-50 rounded-full font-bold appearance-none outline-none" 
      value={formData.work_type} onChange={e => setFormData({...formData, work_type: e.target.value})}>
      <option value="On-site"> On-site</option>
      <option value="Remote"> Remote</option>
      <option value="Hybrid"> Hybrid</option>
    </select>
  </div>
</div>
              </div>

              {/* Type, Salary, and Course Alignment */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Employment Type</label>
                  <select className="w-full p-4 bg-slate-50 rounded-2xl font-bold appearance-none outline-none border-none focus:ring-2 focus:ring-blue-100" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                    <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Remote</option>
                  </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Est. Salary Range</label>
                   <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                    {/* */}
<input 
  type="text"
  className="w-full pl-11 p-4 bg-emerald-50 text-emerald-700 rounded-2xl border-none font-bold outline-none focus:ring-2 focus:ring-emerald-100 transition-all" 
  value={formData.salary_range} 
  onChange={e => {
    // 1. Validation: Pinapayagan lang ang numero (bawal letters)
    const val = e.target.value.replace(/[^0-9]/g, '');
    setFormData({...formData, salary_range: val});
  }} 
  placeholder="00000" 
/>                   </div>
                </div>
              </div>

              {/* 13 COURSES ALIGNMENT */}
              <div className="space-y-3">
  <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Target Departments (Multi-select)</label>
  
  {/* Display selected pills */}
  <div className="flex flex-wrap gap-2 mb-2">
    {formData.target_courses.map(dept => (
      <span key={dept} className="bg-blue-600 text-white pl-4 pr-2 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 shadow-lg shadow-blue-100 animate-in zoom-in">
        {dept}
        <button type="button" onClick={() => removeDept(dept)} className="hover:bg-blue-700 rounded-full p-0.5 transition-colors">
          <X className="w-3 h-3" />
        </button>
      </span>
    ))}
    {formData.target_courses.length === 0 && <p className="text-[10px] italic text-slate-300 ml-2">No departments selected yet...</p>}
  </div>

  {/* Dropdown to add */}
  <select 
    className="w-full p-4 bg-blue-50 text-blue-600 rounded-full font-black appearance-none outline-none border-none focus:ring-2 focus:ring-blue-100 shadow-sm"
    onChange={(e) => { addDept(e.target.value); e.target.value = 'Select'; }}
  >
    <option value="Select">Add Department +</option>
    {departments.map(dept => (
      <option key={dept} value={dept}>{dept} Graduates</option>
    ))}
  </select>
</div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Job Description & Requirements</label>
                <textarea rows={4} className="w-full p-4 bg-slate-50 rounded-2xl border-none font-medium text-sm text-slate-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Detail the roles, responsibilities, and qualifications..." />
              </div>
              
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-slate-100 rounded-full font-black text-slate-400 uppercase text-[10px] tracking-widest hover:bg-slate-200 transition-all">Discard</button>
                <button type="submit" disabled={loading} className="flex-[2] py-5 bg-blue-600 text-white rounded-full font-black shadow-2xl hover:bg-blue-700 uppercase text-[10px] tracking-widest shadow-blue-100 transition-all hover:-translate-y-1">
                  {loading ? <Loader2 className="animate-spin mx-auto"/> : (isEditing ? 'Save Changes' : 'Launch Posting Now')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. APPLICANTS MODAL (Design Consistency) */}
      {isApplicantsModalOpen && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 z-[120] animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Applicants Tracking</h3>
                <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mt-1 italic">{activeJobTitle}</p>
              </div>
              <button onClick={() => setIsApplicantsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-gray-400"><X /></button>
            </div>
            <div className="p-6 max-h-[400px] overflow-y-auto space-y-4">
              {fetchingApplicants ? (
                <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-600" /></div>
              ) : applicants.length === 0 ? (
                <div className="text-center py-10"><Users className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-400 font-medium italic">No applications recorded.</p></div>
              ) : (
                applicants.map((app, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black">
                        {app.profiles?.first_name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{app.profiles?.first_name} {app.profiles?.last_name}</p>
                        <p className="text-[10px] font-bold text-slate-400">{app.profiles?.email}</p>
                      </div>
                    </div>
                    {app.profiles?.linkedin_url && (
                      <a href={app.profiles.linkedin_url} target="_blank" rel="noreferrer" className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md transition-all">
                         <Users className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
            <div className="p-6 bg-slate-50 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase">{applicants.length} Candidates</span>
              <button onClick={() => window.print()} className="bg-slate-900 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase">Export PDF</button>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default ManageJobs;