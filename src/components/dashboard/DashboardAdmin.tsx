import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../services/supabaseClient';
import { 
  Users, Clock, CheckCircle, AlertTriangle, 
  ArrowRight, Activity, Calendar, Loader2 // <--- Added Loader2
} from 'lucide-react';

const DashboardAdmin: React.FC = () => {
  // Ang 'loading' ay yellow dati kase di ginagamit. Ngayon gagamitin na natin.
  const [loading, setLoading] = useState(true);
  
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    verified: 0,
    rejected: 0
  });
  
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
    
    const subscription = supabase
      .channel('public:profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, fetchDashboardData)
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true); // Start loading
      
      const { count: total } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'alumni');
      const { count: pending } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'pending_approval');
      const { count: verified } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'verified');
      const { count: rejected } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'rejected');

      setStats({ total: total || 0, pending: pending || 0, verified: verified || 0, rejected: rejected || 0 });

      const { data: recents } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'alumni')
        .order('created_at', { ascending: false })
        .limit(5);

      if (recents) setRecentUsers(recents);

    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false); // Stop loading
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'verified': return 'bg-green-100 text-green-700';
      case 'pending_approval': return 'bg-yellow-100 text-yellow-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // --- FIX: Loading State Display ---
  // Ito ang solusyon para mawala ang yellow warning sa 'loading'.
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-sm text-gray-500 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">System Overview & Recent Activities</p>
        </div>
        <div className="text-sm text-gray-500 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2">
           <Activity className="w-4 h-4 text-green-500" /> System Online
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* PENDING APPROVALS */}
        <Link to="/admin/alumni/verify" className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group bg-gradient-to-br from-blue-600 to-blue-800 text-white">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Clock className="w-32 h-32 text-white transform rotate-12 translate-x-8 -translate-y-8" />
           </div>
           <div className="p-6 relative z-10 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start">
                 <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm"><Clock className="w-6 h-6 text-white" /></div>
                 {stats.pending > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">ACTION NEEDED</span>}
              </div>
              <div className="mt-6">
                 <h3 className="text-blue-100 text-sm font-medium uppercase tracking-wider">Pending Approvals</h3>
                 <h1 className="text-5xl font-extrabold mt-1">{stats.pending}</h1>
                 <div className="mt-4 flex items-center gap-2 text-sm text-blue-100 font-medium group-hover:gap-3 transition-all">
                    Review Applications <ArrowRight className="w-4 h-4" />
                 </div>
              </div>
           </div>
        </Link>

        {/* Total Alumni */}
        <Link to="/admin/alumni/directory" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
           <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600"><Users className="w-6 h-6" /></div>
           </div>
           <h3 className="text-gray-500 text-sm font-medium uppercase">Total Alumni</h3>
           <h1 className="text-4xl font-extrabold text-gray-900 mt-1">{stats.total}</h1>
        </Link>

        {/* Verified Alumni */}
        <Link to="/admin/alumni/records" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
           <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-green-100 text-green-600"><CheckCircle className="w-6 h-6" /></div>
           </div>
           <h3 className="text-gray-500 text-sm font-medium uppercase">Verified</h3>
           <h1 className="text-4xl font-extrabold text-gray-900 mt-1">{stats.verified}</h1>
        </Link>

        {/* Rejected/Issues */}
        <Link to="/admin/alumni/requests" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
           <div className="flex justify-between items-start mb-4">
              <div className="p-3 rounded-xl bg-orange-100 text-orange-600"><AlertTriangle className="w-6 h-6" /></div>
           </div>
           <h3 className="text-gray-500 text-sm font-medium uppercase">Rejected/Issues</h3>
           <h1 className="text-4xl font-extrabold text-gray-900 mt-1">{stats.rejected}</h1>
        </Link>
      </div>

      {/* Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4">Analytics Overview</h3>
            <div className="h-64 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border-2 border-dashed">
               Chart Integration Coming Soon
            </div>
         </div>

         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-gray-800">Recent Registrations</h3>
               <Link to="/admin/alumni/verify" className="text-xs text-blue-600 hover:underline">View All</Link>
            </div>
            
            <div className="space-y-4">
               {recentUsers.length === 0 ? (
                 <p className="text-gray-400 text-sm text-center py-4">No recent registrations.</p>
               ) : (
                 recentUsers.map((user) => (
                   <Link key={user.id} to="/admin/alumni/verify" className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-gray-100">
                      <img 
                        src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}`} 
                        className="w-10 h-10 rounded-full border border-gray-200" 
                        alt="avatar"
                      />
                      <div className="flex-1 min-w-0">
                         <h4 className="font-bold text-gray-900 text-sm truncate">{user.first_name} {user.last_name}</h4>
                         <p className="text-xs text-gray-500 flex items-center gap-1">
                           <Calendar className="w-3 h-3" /> {new Date(user.created_at).toLocaleDateString()}
                         </p>
                      </div>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getStatusColor(user.status)}`}>
                        {user.status === 'pending_approval' ? 'PENDING' : user.status}
                      </span>
                   </Link>
                 ))
               )}
            </div>
         </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;