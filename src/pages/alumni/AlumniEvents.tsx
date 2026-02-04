import React, { useEffect, useState, useMemo } from 'react'; // FIXED: Added useMemo here
import { supabase } from '../../services/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { 
  Calendar, MapPin, Clock, Share2, CalendarPlus, 
  CheckCircle2, Loader2, ImageIcon, ArrowRight, Timer 
} from 'lucide-react';

const AlumniEvents = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('All');

  useEffect(() => { fetchEvents(); }, []);

  const fetchEvents = async () => {
    const { data } = await supabase.from('alumni_events').select('*, event_attendees(count)').eq('status', 'active');
    if (data) setEvents(data);
    setLoading(false);
  };

  const handleRSVP = async (eventId: string) => {
    const { error } = await supabase.from('event_attendees').upsert({ event_id: eventId, alumni_id: user?.id });
    if (!error) {
      showToast({ title: 'Success', message: 'You are now registered!', type: 'success' });
      fetchEvents();
    }
  };

  // DYNAMIC CATEGORIES
  const dynamicCategories = useMemo(() => {
    const cats = events.map(e => e.category);
    return ['All', ...Array.from(new Set(cats))];
  }, [events]);

  // FEATURED Logic
  const featured = useMemo(() => {
    return events.find(e => e.is_featured === true) || events[0];
  }, [events]);

  const addToCalendar = (event: any) => {
    const start = new Date(event.date).toISOString().replace(/-|:|\.\d\d\d/g, "");
    const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${start}/${start}&location=${encodeURIComponent(event.location)}&sf=true&output=xml`;
    window.open(url, '_blank');
  };

  const handleShare = async (event: any) => {
    const shareData = {
      title: event.title,
      text: `Join me at ${event.title}!`,
      url: window.location.origin + '/alumni/events'
    };

    if (navigator.share) {
      try { await navigator.share(shareData); } catch (err) { console.log(err); }
    } else {
      await navigator.clipboard.writeText(shareData.url);
      showToast({ title: 'Link Copied', message: 'Event link copied to clipboard!', type: 'info' });
    }
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-10 animate-in fade-in pb-20">
      
      {/* 1. DYNAMIC FEATURED HERO */}
      {featured && (
        <div className="relative h-[500px] rounded-[3.5rem] overflow-hidden group shadow-2xl border-4 border-white">
          <img src={featured.image_url} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-[2s]" alt="Banner" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
          
          <div className="relative z-10 h-full flex flex-col justify-end p-16 text-white max-w-4xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-blue-600 px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">★ Featured Event</span>
              <span className="bg-white/20 backdrop-blur px-5 py-1.5 rounded-full text-[10px] font-black uppercase border border-white/30">{featured.category}</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter leading-[0.9] drop-shadow-2xl">{featured.title}</h1>
            
            <div className="flex flex-wrap gap-8 text-sm font-bold text-slate-200 mb-10">
              <div className="flex items-center gap-3 bg-white/10 p-3 px-5 rounded-2xl border border-white/10 backdrop-blur">
                <Calendar className="text-blue-400"/> {new Date(featured.date).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
              <div className="flex items-center gap-3 bg-white/10 p-3 px-5 rounded-2xl border border-white/10 backdrop-blur">
                <MapPin className="text-rose-400"/> {featured.location}
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={() => handleRSVP(featured.id)} className="bg-white text-slate-900 px-12 py-5 rounded-[2rem] font-black text-lg hover:bg-blue-50 transition-all shadow-2xl active:scale-95">RSVP Now</button>
              <button onClick={() => addToCalendar(featured)} className="bg-white/10 backdrop-blur text-white px-8 py-5 rounded-[2rem] font-bold border border-white/20 hover:bg-white/20 transition-all"><CalendarPlus/></button>
            </div>
          </div>
        </div>
      )}

      {/* 2. DYNAMIC CATEGORY PILLS (FIXED LINE 131) */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {dynamicCategories.map(c => (
          <button 
            key={c} 
            onClick={() => setActiveCat(c)} 
            className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeCat === c ? 'bg-slate-900 text-white shadow-xl' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* 3. EVENT GRID */}
      <div className="grid md:grid-cols-3 gap-8">
        {events.filter(e => activeCat === 'All' || e.category === activeCat).map(event => (
          <div key={event.id} className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all group">
            <div className="h-48 relative overflow-hidden">
              <img src={event.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" />
              <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-2xl text-center font-black text-slate-900 shadow-xl">
                <p className="text-[10px] leading-none text-blue-600">{new Date(event.date).toLocaleString('default', {month:'short'}).toUpperCase()}</p>
                <p className="text-xl leading-none mt-1">{new Date(event.date).getDate()}</p>
              </div>
            </div>
            <div className="p-8">
              <h3 className="text-xl font-black text-slate-900 mb-4 line-clamp-2">{event.title}</h3>
              <div className="space-y-2 mb-8">
                <p className="flex items-center gap-2 text-xs font-bold text-slate-400"><Clock className="w-4 h-4 text-blue-500"/> 1:00 PM onwards</p>
                <p className="flex items-center gap-2 text-xs font-bold text-slate-400"><MapPin className="w-4 h-4 text-rose-500"/> {event.location}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleRSVP(event.id)} className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 transition-all">Confirm Attendance</button>
                <button onClick={() => handleShare(event)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-blue-600 transition-all"><Share2 className="w-4 h-4"/></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. PAST GALLERY SAMPLES */}
      <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-100">
        <div className="flex justify-between items-end mb-8">
          <div><h3 className="text-2xl font-black text-slate-900">Relive the Memories</h3><p className="text-slate-400 text-sm">Flashbacks from previous LCP events.</p></div>
          <button className="text-blue-600 font-bold flex items-center gap-2">Explore Gallery <ArrowRight/></button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['https://images.unsplash.com/photo-1511795409834-ef04bbd61622', 'https://images.unsplash.com/photo-1540575861501-7ce0e220abb1', 'https://images.unsplash.com/photo-1523580494863-6f3031224c94', 'https://images.unsplash.com/photo-1541252260730-0412e8e2108e'].map((img, i) => (
            <div key={i} className="aspect-square rounded-3xl overflow-hidden bg-gray-200 group">
              <img src={img} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500 opacity-80" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AlumniEvents;