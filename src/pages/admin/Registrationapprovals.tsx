import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import { 
  CheckCircle, XCircle,  
  Loader2, UserCheck, GraduationCap
} from 'lucide-react';

interface Alumni {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  batch_year: string;
  course: string;
  student_id: string;
  verification_answer: string;
  avatar_url: string;
  created_at: string;
}

const RegistrationApprovals: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<Alumni[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // 1. Fetch Pending
  const fetchPendingUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('status', 'pending_approval')
        .order('created_at', { ascending: true }); // Pinaka-una ang uunahin

      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error("Error fetching pending:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  // 2. Approve Function
  const handleApprove = async (id: string) => {
    if (!window.confirm("Are you sure you want to verify this alumni?")) return;
    setActionLoading(id);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'verified' }) // <--- DITO NANGYAYARI ANG MAGIC
        .eq('id', id);

      if (error) throw error;

      // Remove from list visually
      setUsers(users.filter(u => u.id !== id));
      alert("Alumni Successfully Verified!");
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // 3. Reject Function
  const handleReject = async (id: string) => {
    if (!window.confirm("Reject this application? This cannot be undone.")) return;
    setActionLoading(id);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'rejected' })
        .eq('id', id);

      if (error) throw error;
      setUsers(users.filter(u => u.id !== id));
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <AdminPageLayout 
      title="Registration Approvals" 
      subtitle="Verify identity against Master List"
      icon={UserCheck}
    >
      {loading ? (
        <div className="flex justify-center p-12">
           <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center p-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
           <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
           <h3 className="text-lg font-bold text-gray-700">All caught up!</h3>
           <p className="text-gray-500">No pending registrations at the moment.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {users.map((user) => (
            <div key={user.id} className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 items-start">
               
               {/* Left: Info */}
               <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{user.first_name} {user.last_name}</h3>
                    <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                      Pending
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-600 mb-3">
                     <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-gray-400" />
                        {user.course} (Batch {user.batch_year})
                     </div>
                     <div className="font-mono text-gray-500">
                        ID: {user.student_id || 'N/A'}
                     </div>
                  </div>

                  {/* Verification Answer (Adviser/Section) */}
                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-sm">
                    <p className="text-xs font-bold text-blue-600 uppercase mb-1">Verification Proof Provided:</p>
                    <p className="text-blue-900 font-medium">"{user.verification_answer}"</p>
                  </div>
               </div>

               {/* Right: Actions */}
               <div className="flex gap-3 w-full md:w-auto mt-2 md:mt-0">
                  <button 
                    onClick={() => handleReject(user.id)}
                    disabled={actionLoading === user.id}
                    className="flex-1 md:flex-none px-4 py-2 border border-red-200 text-red-600 font-bold rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                  <button 
                    onClick={() => handleApprove(user.id)}
                    disabled={actionLoading === user.id}
                    className="flex-1 md:flex-none px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    {actionLoading === user.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <CheckCircle className="w-4 h-4" />}
                    Approve
                  </button>
               </div>
            </div>
          ))}
        </div>
      )}
    </AdminPageLayout>
  );
};

export default RegistrationApprovals;