import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import { 
  Search, 
  Loader2,  Database
} from 'lucide-react';

interface Alumni {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  course: string;
  batch_year: string;
  status: string;
  student_id: string;
}

const AllAlumniRecords: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<Alumni[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('status', 'rejected') // Hide rejected, show verified, pending, and master_list
        .order('last_name', { ascending: true });

      if (error) throw error;
      setRecords(data || []);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter Logic
  const filteredRecords = records.filter(record => {
    const matchesSearch = 
      `${record.first_name} ${record.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.student_id?.toString().includes(searchTerm);
    
    const matchesStatus = filterStatus === 'All' || record.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <AdminPageLayout 
      title="All Alumni Records" 
      subtitle="View Verified Alumni and Master List Entries"
      icon={Database}
    >
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by Name or Student ID..." 
            className="w-full pl-10 pr-4 py-2 border rounded-lg"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="p-2 border rounded-lg bg-white"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="verified">Verified Alumni</option>
          <option value="pending_approval">Pending</option>
          <option value="master_list">Unclaimed (Master List)</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Name</th>
              <th className="p-4 font-semibold text-gray-600">Details</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={3} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto"/></td></tr>
            ) : filteredRecords.length === 0 ? (
               <tr><td colSpan={3} className="p-8 text-center text-gray-500">No records found.</td></tr>
            ) : (
              filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div className="font-bold text-gray-900">{rec.last_name}, {rec.first_name}</div>
                    <div className="text-xs text-gray-500 font-mono">ID: {rec.student_id}</div>
                  </td>
                  <td className="p-4 text-gray-600">
                    {rec.course} - Batch {rec.batch_year}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                      rec.status === 'verified' ? 'bg-green-100 text-green-700' :
                      rec.status === 'pending_approval' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-600' // master_list
                    }`}>
                      {rec.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminPageLayout>
  );
};

export default AllAlumniRecords;