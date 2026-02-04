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

  // Android-style Time Picker States
  const [timeParts, setTimeParts] = useState({ hour: '1', minute: '00', ampm: 'PM' });
  const [datePart, setDatePart] = useState('');

  const combineDateAndTime = (d: string, tp: { hour: string; minute: string; ampm: string }) => {
    if (!d) return '';
    let h = parseInt(tp.hour);
    if (tp.ampm === 'PM' && h !== 12) h += 12;
    if (tp.ampm === 'AM' && h === 12) h = 0;
    return `${d}T${h.toString().padStart(2, '0')}:${tp.minute}`;
  };

  const parseExistingDate = (dateStr: string) => {
    if (!dateStr) return;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return;
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    setDatePart(`${y}-${m}-${day}`);
    let h = d.getHours();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    setTimeParts({ hour: h.toString(), minute: d.getMinutes().toString().padStart(2, '0'), ampm });
  };

  const handleDatePartChange = (newDate: string) => {
    setDatePart(newDate);
    setFormData(prev => ({ ...prev, date: combineDateAndTime(newDate, timeParts) }));
  };

  const handleTimePartChange = (field: string, value: string) => {
    const newParts = { ...timeParts, [field]: value };
    setTimeParts(newParts);
    if (datePart) {
      setFormData(prev => ({ ...prev, date: combineDateAndTime(datePart, newParts) }));
    }
  };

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
      `) // Gamit ang profiles table schema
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
      const _d = new Date(formData.date);
      const _dayName = _d.toLocaleDateString('en-US', { weekday: 'long' });
      const _monthDay = _d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const _time = _d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      showToast({ title: 'Event Scheduled!', message: `${formData.title} is set for ${_dayName}, ${_monthDay} at ${_time}`, type: 'success' });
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

        <button onClick={() => { setIsEditing(false); setFormData({title:'', description:'', date:'', location:'', category:'Webinars', image_url:'', is_featured:false}); setTimeParts({ hour: '1', minute: '00', ampm: 'PM' }); setDatePart(''); setFilePreview(null); setIsModalOpen(true); }} className="bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 shadow-xl shadow-blue-100 active:scale-95 transition-all">
          <Plus className="w-5 h-5" /> Launch New Event
        </button>
      </div>

      {/* 2. CALENDAR VIEW SECTION */}
      {viewMode === 'calendar' ? (
        <div className="bg-slate-900 rounded-[2.5rem] border border-slate-700 shadow-2xl overflow-hidden animate-in fade-in duration-500">
          {/* Calendar Header */}
          <div className="p-8 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
            <h2 className="text-2xl font-black text-white tracking-tighter">
              {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-2">
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-3 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-600 transition-all"><ChevronLeft/></button>
              <button onClick={() => setCurrentMonth(new Date())} className="px-5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700 border border-slate-600 rounded-xl transition-all">Today</button>
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-3 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-600 transition-all"><ChevronRight/></button>
            </div>
          </div>

          {/* Weekdays Header */}
          <div className="grid grid-cols-7 border-b border-slate-700 bg-slate-800/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-400">{day}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, idx) => (
              <div
                key={idx}
                onClick={() => {
                  if (day) {
                    const y = day.getFullYear();
                    const m = (day.getMonth() + 1).toString().padStart(2, '0');
                    const d = day.getDate().toString().padStart(2, '0');
                    const clickedDate = `${y}-${m}-${d}`;
                    const defaultTime = { hour: '1', minute: '00', ampm: 'PM' };
                    setIsEditing(false);
                    setTimeParts(defaultTime);
                    setDatePart(clickedDate);
                    setFormData({ title: '', description: '', date: combineDateAndTime(clickedDate, defaultTime), location: '', category: 'Webinars', image_url: '', is_featured: false });
                    setFilePreview(null);
                    setIsModalOpen(true);
                  }
                }}
                className={`min-h-[140px] border-r border-b border-slate-700/50 p-3 transition-colors ${!day ? 'bg-slate-800/30' : 'hover:bg-slate-700/30 cursor-pointer'}`}
              >
                {day && (
                  <>
                    <span className={`text-sm font-black ${day.toDateString() === new Date().toDateString() ? 'bg-blue-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow-lg shadow-blue-500/30' : 'text-slate-400'}`}>
                      {day.getDate()}
                    </span>
                    <div className="mt-2 space-y-1">
                      {getEventsForDate(day).map(event => (
                        <div key={event.id} onClick={(e) => { e.stopPropagation(); setFormData(event); setEditingId(event.id); setIsEditing(true); parseExistingDate(event.date); setIsModalOpen(true); }} className="p-2 bg-blue-600 rounded-lg shadow-sm cursor-pointer hover:scale-105 transition-transform">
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
               onEdit={() => { setFormData(event); setEditingId(event.id); setIsEditing(true); parseExistingDate(event.date); setIsModalOpen(true); }}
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
  <input placeholder="Location / Meeting Link" className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />

              {/* DATE PICKER */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Schedule Date</label>
                <div className="relative">
                  <input
                    type="date"
                    className="w-full p-5 bg-blue-50 border-2 border-blue-100 rounded-[2rem] text-lg font-black text-blue-900 focus:ring-4 focus:ring-blue-200 transition-all outline-none"
                    value={datePart}
                    onChange={e => handleDatePartChange(e.target.value)}
                  />
                  <CalendarIcon className="absolute right-6 top-1/2 -translate-y-1/2 text-blue-400" />
                </div>
              </div>

              {/* ANDROID-STYLE TIME PICKER (Hour | Minute | AM/PM) */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Select Time</label>
                <div className="flex gap-3 bg-slate-50 p-4 rounded-[2rem] border-2 border-slate-100">
                  {/* Hour Wheel */}
                  <div className="flex-1 flex flex-col items-center">
                    <span className="text-[9px] font-black uppercase text-slate-300 mb-2">Hour</span>
                    <div className="h-40 overflow-y-auto rounded-2xl bg-white w-full snap-y snap-mandatory" style={{ scrollbarWidth: 'none' }}>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                        <div
                          key={h}
                          onClick={() => handleTimePartChange('hour', h.toString())}
                          className={`snap-center py-2.5 text-center cursor-pointer rounded-xl mx-1 transition-all text-lg ${
                            timeParts.hour === h.toString()
                              ? 'bg-blue-600 text-white font-black shadow-lg shadow-blue-200'
                              : 'text-slate-400 hover:bg-slate-50 font-bold'
                          }`}
                        >
                          {h}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Minute Wheel */}
                  <div className="flex-1 flex flex-col items-center">
                    <span className="text-[9px] font-black uppercase text-slate-300 mb-2">Minute</span>
                    <div className="h-40 overflow-y-auto rounded-2xl bg-white w-full snap-y snap-mandatory" style={{ scrollbarWidth: 'none' }}>
                      {['00','05','10','15','20','25','30','35','40','45','50','55'].map(m => (
                        <div
                          key={m}
                          onClick={() => handleTimePartChange('minute', m)}
                          className={`snap-center py-2.5 text-center cursor-pointer rounded-xl mx-1 transition-all text-lg ${
                            timeParts.minute === m
                              ? 'bg-blue-600 text-white font-black shadow-lg shadow-blue-200'
                              : 'text-slate-400 hover:bg-slate-50 font-bold'
                          }`}
                        >
                          {m}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AM/PM Wheel */}
                  <div className="w-24 flex flex-col items-center">
                    <span className="text-[9px] font-black uppercase text-slate-300 mb-2">Period</span>
                    <div className="flex flex-col gap-2 w-full">
                      {['AM', 'PM'].map(p => (
                        <div
                          key={p}
                          onClick={() => handleTimePartChange('ampm', p)}
                          className={`py-4 text-center cursor-pointer rounded-2xl transition-all text-lg ${
                            timeParts.ampm === p
                              ? 'bg-blue-600 text-white font-black shadow-lg shadow-blue-200'
                              : 'bg-white text-slate-400 hover:bg-slate-50 font-bold'
                          }`}
                        >
                          {p}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-blue-400 font-bold ml-4">Scroll to pick: Hour | Minute | AM/PM</p>
              </div>

            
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
