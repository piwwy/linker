import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import AdminResourceCard from './AdminResourceCard';
import {
  Plus, Calendar as CalendarIcon, MapPin, X, Loader2, Timer,
  UploadCloud, Download, ChevronLeft, ChevronRight, LayoutGrid
} from 'lucide-react';
import AdminPageLayout from '../../components/admin/AdminPageLayout';

const ManageEvents = () => {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'management' | 'calendar'>('calendar');

  // Calendar Navigation States
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eventFile, setEventFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  // RSVP List States
  const [isRSVPModalOpen, setIsRSVPModalOpen] = useState(false);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [fetchingAttendees, setFetchingAttendees] = useState(false);

  const [formData, setFormData] = useState({
    title: '', description: '', date: '', location: '', category: 'Webinars', image_url: '', is_featured: false
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const { data } = await supabase.from('alumni_events').select('*, event_attendees(count)').order('date', { ascending: false });
    if (data) setEvents(data);
  };

  const handleArchive = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'archived' : 'active';
    const { error } = await supabase.from('alumni_events').update({ status: newStatus }).eq('id', id);
    if (!error) {
      fetchData();
      showToast({ title: 'Status Updated', message: `Event is now ${newStatus}.`, type: 'success' });
    }
  };

  const openRSVPList = async (eventId: string) => {
    setIsRSVPModalOpen(true);
    setFetchingAttendees(true);
    try {
      const { data, error } = await supabase
        .from('event_attendees')
        .select(`
          created_at,
          profiles:alumni_id ( first_name, last_name, email )
        `)
        .eq('event_id', eventId);

      if (error) throw error;
      setAttendees(data || []);
    } catch (err: any) {
      showToast({ title: 'Fetch Error', message: err.message, type: 'error' });
    } finally {
      setFetchingAttendees(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    let finalImageUrl = formData.image_url;
    try {
      if (eventFile) {
        const filePath = `events/${Math.random()}.${eventFile.name.split('.').pop()}`;
        await supabase.storage.from('campaigns').upload(filePath, eventFile);
        const { data: { publicUrl } } = supabase.storage.from('campaigns').getPublicUrl(filePath);
        finalImageUrl = publicUrl;
      }

      const payload = { ...formData, image_url: finalImageUrl };
      if (isEditing && editingId) {
        await supabase.from('alumni_events').update(payload).eq('id', editingId);
      } else {
        await supabase.from('alumni_events').insert([{ ...payload, status: 'active' }]);
      }
      setIsModalOpen(false);
      fetchData();
      showToast({ title: 'Success', message: 'Event list updated!', type: 'success' });
    } finally { setLoading(false); }
  };

  // --- CALENDAR LOGIC (Google Calendar Style) ---
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  }, [currentMonth]);

  const getEventsForDate = (date: Date) => {
    return events.filter(e => new Date(e.date).toDateString() === date.toDateString());
  };

  return (
    <AdminPageLayout title="Event Management" subtitle="Schedule and visualize alumni activities" icon={CalendarIcon}>

      {/* 1. VIEW SWITCHER & CONTROLS */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex bg-slate-100 p-1 rounded-2xl">
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${viewMode === 'calendar' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
          >
            <CalendarIcon className="w-4 h-4"/> Calendar View
          </button>
          <button
            onClick={() => setViewMode('management')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${viewMode === 'management' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
          >
            <LayoutGrid className="w-4 h-4"/> Event List
          </button>
        </div>

        <button onClick={() => { setIsEditing(false); setFormData({title:'', description:'', date:'', location:'', category:'Webinars', image_url:'', is_featured:false}); setFilePreview(null); setIsModalOpen(true); }} className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 transition-all">
          <Plus className="w-5 h-5" /> Launch New Event
        </button>
      </div>

      {/* 2. CALENDAR VIEW SECTION */}
      {viewMode === 'calendar' ? (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in duration-500">
          {/* Calendar Header */}
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter">
              {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-3 hover:bg-white rounded-xl border border-slate-200 transition-all"><ChevronLeft/></button>
              <button onClick={() => setCurrentMonth(new Date())} className="px-5 py-2 text-xs font-bold text-slate-600 hover:bg-white border border-slate-200 rounded-xl transition-all">Today</button>
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-3 hover:bg-white rounded-xl border border-slate-200 transition-all"><ChevronRight/></button>
            </div>
          </div>

          {/* Weekdays Header */}
          <div className="grid grid-cols-7 border-b border-slate-50 bg-slate-50/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-400">{day}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => (
              <div key={idx} className={`min-h-[140px] border-r border-b border-slate-50 p-3 transition-colors ${!day ? 'bg-slate-50/30' : 'hover:bg-blue-50/30'}`}>
                {day && (
                  <>
                    <span className={`text-sm font-black ${day.toDateString() === new Date().toDateString() ? 'bg-blue-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow-lg shadow-blue-200' : 'text-slate-400'}`}>
                      {day.getDate()}
                    </span>
                    <div className="mt-2 space-y-1">
                      {getEventsForDate(day).map(event => (
                        <div key={event.id} className="p-2 bg-blue-600 rounded-lg shadow-sm cursor-pointer hover:scale-105 transition-transform">
                          <p className="text-[9px] font-black text-white truncate leading-none uppercase">{event.title}</p>
                          <p className="text-[8px] text-blue-100 font-bold mt-1 uppercase">{event.category}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* 3. MANAGEMENT LIST VIEW */
        <div className="grid md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
           {events.filter(e => e.status === 'active').map(event => (
             <AdminResourceCard
               key={event.id}
               title={event.title}
               image={event.image_url}
               category={event.category}
               status={event.status}
               subtitle={new Date(event.date).toLocaleDateString()}
               onEdit={() => { setFormData(event); setEditingId(event.id); setIsEditing(true); setIsModalOpen(true); }}
               onDelete={() => handleArchive(event.id, event.status)}
               onView={() => openRSVPList(event.id)}
             >
               <div className="mt-4 flex flex-col gap-2">
                 <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
                   <MapPin className="w-3 h-3"/> {event.location}
                 </div>
                 <button
                   onClick={() => openRSVPList(event.id)}
                   className="w-full py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase hover:bg-blue-100 transition-colors"
                 >
                   {event.event_attendees?.[0]?.count || 0} Alumni Registered
                 </button>
               </div>
             </AdminResourceCard>
           ))}
        </div>
      )}

      {/* 4. MODAL: CREATE / EDIT EVENT */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in overflow-y-auto">
          <div className="bg-white p-10 rounded-[3rem] w-full max-w-2xl shadow-2xl relative my-auto">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-3xl font-black tracking-tighter text-slate-900">Event Scheduler</h3>
               <button onClick={() => setIsModalOpen(false)} className="p-3 bg-slate-100 rounded-full hover:rotate-90 transition-transform"><X/></button>
            </div>

            <div className="space-y-6">
              {/* IMAGE PREVIEW */}
              <div className="h-48 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative group">
                {filePreview || formData.image_url ? (
                  <img src={filePreview || formData.image_url} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <div className="text-center"><UploadCloud className="mx-auto mb-2 text-slate-300"/><p className="text-xs font-bold text-slate-400">UPLOAD BANNER</p></div>
                )}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                  const f = e.target.files?.[0];
                  if(f) { setEventFile(f); setFilePreview(URL.createObjectURL(f)); }
                }} />
              </div>

              {/* DYNAMIC CATEGORY */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Title</label>
                  <input placeholder="Ex. Tech Summit 2026" className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Custom Category</label>
                  <input placeholder="Webinars, Gala, etc." className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold text-blue-600" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
              </div>

              {/* LARGE CALENDAR UI */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Schedule Date & Time</label>
                <div className="relative">
                  <input
                    type="datetime-local"
                    className="w-full p-6 bg-blue-50 border-2 border-blue-100 rounded-[2rem] text-xl font-black text-blue-900 focus:ring-4 focus:ring-blue-200 transition-all outline-none"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                  <CalendarIcon className="absolute right-6 top-1/2 -translate-y-1/2 text-blue-400" />
                </div>
                <p className="text-[10px] text-blue-400 font-bold ml-4">Tip: Select date and time using the large calendar picker.</p>
              </div>

              <input placeholder="Location / Meeting Link" className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />

              <div
                onClick={() => setFormData({...formData, is_featured: !formData.is_featured})}
                className={`flex items-center justify-between p-6 rounded-[2rem] cursor-pointer transition-all border-2 ${formData.is_featured ? 'bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-200' : 'bg-slate-50 border-transparent text-slate-400'}`}
              >
                <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-xl ${formData.is_featured ? 'bg-white/20' : 'bg-slate-200'}`}><Timer/></div>
                   <span className="font-black uppercase text-xs tracking-widest">Feature on Main Banner</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${formData.is_featured ? 'bg-white' : 'bg-slate-300'}`}>
                   <div className={`w-4 h-4 rounded-full shadow-md transform transition-transform ${formData.is_featured ? 'translate-x-6 bg-blue-600' : 'translate-x-0 bg-white'}`} />
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-10">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-5 bg-slate-100 rounded-3xl font-bold text-slate-500 hover:bg-slate-200 transition-all">Discard</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-[2] py-5 bg-blue-600 text-white rounded-3xl font-black shadow-2xl hover:bg-blue-700 active:scale-95 transition-all">
                {loading ? <Loader2 className="animate-spin mx-auto"/> : (isEditing ? 'Update Schedule' : 'Launch Event')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MODAL: RSVP GUEST LIST */}
      {isRSVPModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[120] animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-white">
              <h3 className="text-xl font-black text-slate-900">Guest List</h3>
              <button onClick={() => setIsRSVPModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X/></button>
            </div>
            <div className="max-h-[400px] overflow-y-auto p-6 space-y-4 bg-white">
              {fetchingAttendees ? (
                <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-500" /></div>
              ) : attendees.length === 0 ? (
                <p className="text-center text-gray-400 py-10 italic">No registrations yet.</p>
              ) : (
                attendees.map((att, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black">
                      {att.profiles?.first_name?.charAt(0) || 'A'}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {att.profiles ? `${att.profiles.first_name} ${att.profiles.last_name}` : 'Anonymous Alumni'}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium truncate">{att.profiles?.email}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-6 bg-slate-50 border-t border-gray-100">
              <button onClick={() => window.print()} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors">
                <Download className="w-4 h-4"/> Download Attendance
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminPageLayout>
  );
};

export default ManageEvents;
