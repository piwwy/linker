import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import { ClipboardList, ShieldCheck, History } from 'lucide-react';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import AdminResourceCard from './AdminResourceCard';

const AuditTrail = () => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    const { data } = await supabase
      .from('audit_logs')
      .select('*, profiles:admin_id(first_name, last_name)')
      .order('created_at', { ascending: false });
    if (data) setLogs(data);
  };

  return (
    <AdminPageLayout title="System Audit Trail" subtitle="Track all administrative actions and security logs" icon={ClipboardList}>
      
      {/* Reusable Cards for Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <AdminResourceCard title="Total Actions" status="active" category="System">
           <p className="text-2xl font-black text-blue-600">{logs.length}</p>
        </AdminResourceCard>
        <AdminResourceCard title="Recent Rejections" status="pending" category="Donations">
           <p className="text-2xl font-black text-rose-600">{logs.filter(l => l.action === 'REJECTED_DONATION').length}</p>
        </AdminResourceCard>
        <AdminResourceCard title="Security Status" status="active" category="Protection">
           <div className="flex items-center gap-2 text-emerald-600 font-bold"><ShieldCheck className="w-4 h-4"/> RLS Active</div>
        </AdminResourceCard>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center gap-2">
           <History className="w-5 h-5 text-gray-400" />
           <h3 className="font-bold text-gray-800">Activity History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
              <tr>
                <th className="p-5">Admin</th>
                <th className="p-5">Action</th>
                <th className="p-5">Module</th>
                <th className="p-5">Details / Reason</th>
                <th className="p-5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 font-medium text-gray-600">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/50">
                  <td className="p-5 font-bold text-gray-800">{log.profiles?.first_name} {log.profiles?.last_name}</td>
                  <td className="p-5">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${
                      log.action.includes('REJECT') ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-5">{log.module}</td>
                  <td className="p-5 italic text-xs">{log.details}</td>
                  <td className="p-5 text-gray-400 text-xs">{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPageLayout>
  );
};

export default AuditTrail;