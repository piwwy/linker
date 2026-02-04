/* src/pages/admin/ManageJobs.tsx */
import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import AdminResourceCard from './AdminResourceCard';
import { 
  Plus, Briefcase, MapPin, X, Loader2, Search, 
  Archive, CheckCircle, Clock, Building2 
} from 'lucide-react';
import AdminPageLayout from '../../components/admin/AdminPageLayout';

const ManageJobs = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterTab, setFilterTab] = useState<'active' | 'archived'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '', company: '', location: '', type: 'Full-time', category: 'Tech', description: ''
  });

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
      showToast({ title: 'Status Updated', message: `Job is now ${newStatus}.`, type: 'success' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = isEditing 
      ? await supabase.from('jobs').update(formData).eq('id', editingId)
      : await supabase.from('jobs').insert([{ ...formData, status: 'active' }]);

    if (!error) {
      showToast({ title: 'Success', message: isEditing ? 'Job updated!' : 'New job posted!', type: 'success' });
      setIsModalOpen(false);
      fetchJobs();
    }
    setLoading(false);
  };

  const filteredJobs = jobs.filter(j => j.status === filterTab);

  return (
    <AdminPageLayout title="Job Board Manager" subtitle="Manage career opportunities for alumni" icon={Briefcase}>
      
      {/* HEADER & FILTERS */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-sm">
          <button onClick={() => setFilterTab('active')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${filterTab === 'active' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}>
            <CheckCircle className="w-3.5 h-3.5"/> Active Jobs
          </button>
          <button onClick={() => setFilterTab('archived')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${filterTab === 'archived' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400'}`}>
            <Archive className="w-3.5 h-3.5"/> Archived
          </button>
        </div>
        <button onClick={() => { setIsEditing(false); setIsModalOpen(true); }} className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 shadow-xl transition-all">
          <Plus className="w-5 h-5" /> Post New Job
        </button>
      </div>

      {/* GRID */}
      <div className="grid md:grid-cols-3 gap-6">
        {filteredJobs.map(job => (
          <AdminResourceCard 
            key={job.id}
            title={job.title}
            category={job.category}
            status={job.status}
            subtitle={job.company}
            onEdit={() => { setFormData(job); setEditingId(job.id); setIsEditing(true); setIsModalOpen(true); }}
            onDelete={() => handleStatusToggle(job.id, job.status)}
          >
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
                <MapPin className="w-3 h-3 text-rose-500"/> {job.location}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
                <Clock className="w-3 h-3 text-blue-500"/> {job.type}
              </div>
            </div>
          </AdminResourceCard>
        ))}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in">
          <div className="bg-white p-10 rounded-[3rem] w-full max-w-xl shadow-2xl">
            <h3 className="text-3xl font-black text-slate-900 mb-8 uppercase italic tracking-tighter">
              {isEditing ? 'Update Job' : 'Post Opportunity'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <input placeholder="Job Title" className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Company" className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} required />
                <input placeholder="Location" className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select className="w-full p-4 bg-slate-50 rounded-2xl font-bold appearance-none" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Remote</option>
                </select>
                <input placeholder="Category (e.g. IT, HR)" className="w-full p-4 bg-blue-50 text-blue-600 rounded-2xl border-none font-black" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
              </div>
              <textarea placeholder="Job Description" rows={3} className="w-full p-4 bg-slate-50 rounded-2xl border-none font-medium text-sm" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-slate-100 rounded-3xl font-black text-slate-400 uppercase text-xs">Cancel</button>
                <button type="submit" disabled={loading} className="flex-[2] py-5 bg-slate-900 text-white rounded-3xl font-black shadow-2xl hover:bg-black uppercase text-xs">
                  {loading ? <Loader2 className="animate-spin mx-auto"/> : (isEditing ? 'Update Job' : 'Post Job Now')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default ManageJobs;