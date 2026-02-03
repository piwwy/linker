import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import AdminResourceCard from './AdminResourceCard';
import { Plus, Calendar, MapPin, Tag, Trash2, Edit, Loader2, X, Image as ImageIcon } from 'lucide-react';

const ManageEvents = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', date: '', location: '', category: 'Webinars', image_url: '', is_featured: false
  });

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    const { data } = await supabase.from('alumni_events').select('*').order('date', { ascending: false });
    setEvents(data || []);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('alumni_events').insert([form]);
      if (error) throw error;
      showToast({ title: 'Success', message: 'Event created successfully!', type: 'success' });
      setIsModalOpen(false);
      fetchEvents();
    } catch (err: any) {
      showToast({ title: 'Error', message: err.message, type: 'error' });
    } finally { setLoading(false); }
  };

  const deleteEvent = async (id: string) => {
    if (!window.confirm("Are you sure?")) return;
    await supabase.from('alumni_events').delete().eq('id', id);
    fetchEvents();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Event Management</h1>
          <p className="text-gray-500">Schedule and manage homecoming, webinars, and fairs.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-blue-700 transition-all">
          <Plus className="w-5 h-5" /> Add New Event
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {events.map(event => (
          <AdminResourceCard 
            key={event.id}
            title={event.title}
            subtitle={new Date(event.date).toLocaleDateString()}
            category={event.category}
            status={new Date(event.date) > new Date() ? 'active' : 'closed'}
            image={event.image_url}
            onDelete={() => deleteEvent(event.id)}
          >
            <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
              <MapPin className="w-3 h-3" /> {event.location}
            </div>
          </AdminResourceCard>
        ))}
      </div>

      {/* ADD EVENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-2xl font-black text-gray-900">Create Event</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-4">
              <input required placeholder="Event Title" className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500" onChange={e => setForm({...form, title: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input required type="datetime-local" className="w-full p-4 bg-gray-50 border-none rounded-2xl" onChange={e => setForm({...form, date: e.target.value})} />
                <select className="w-full p-4 bg-gray-50 border-none rounded-2xl" onChange={e => setForm({...form, category: e.target.value})}>
                  <option>Webinars</option><option>Sports</option><option>Career Fairs</option><option>Reunions</option>
                </select>
              </div>
              <input required placeholder="Location / Virtual Link" className="w-full p-4 bg-gray-50 border-none rounded-2xl" onChange={e => setForm({...form, location: e.target.value})} />
              <input placeholder="Image URL (Unsplash)" className="w-full p-4 bg-gray-50 border-none rounded-2xl" onChange={e => setForm({...form, image_url: e.target.value})} />
              <button disabled={loading} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black shadow-xl flex justify-center items-center gap-2">
                {loading ? <Loader2 className="animate-spin" /> : 'Publish Event'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEvents;