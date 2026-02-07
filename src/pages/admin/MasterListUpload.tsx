import React, { useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import AdminPageLayout from './AdminPageLayout';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const MasterListUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage({ type: 'info', text: 'Processing records...' });

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      const rows = text.split('\n').slice(1); // Skip header row

      // Parse CSV - Format: StudentID, LastName, FirstName, Course, Year
      const records = rows.map(row => {
        const [student_id, last_name, first_name, course, batch_year] = row.split(',');

        if (!student_id || !last_name) return null; // Skip empty/invalid rows

        return {
          student_id: student_id.trim(), // Keep as string (matches profiles table)
          last_name: last_name?.trim(),
          first_name: first_name?.trim(),
          middle_name: null, // Optional, can be added to CSV later
          course: course?.trim(),
          batch_year: batch_year?.trim(),
          role: 'alumni',
          status: 'master_list', // IMPORTANT: Ito ang palatandaan na galing sa upload
          email: `unregistered_${student_id.trim()}@linker.edu.ph`, // Placeholder email
          auth_provider: 'master_list', // Mark as from master list upload
        };
      }).filter(r => r !== null);

      try {
        // Use email as conflict column since it has unique constraint
        // Each master list entry gets a unique placeholder email based on student_id
        const { error } = await supabase
          .from('profiles')
          .upsert(records, { onConflict: 'email', ignoreDuplicates: true });

        if (error) throw error;
        setMessage({ type: 'success', text: `Successfully imported ${records.length} graduates to the Master List!` });
      } catch (err: any) {
        console.error('Upload Error:', err);
        setMessage({ type: 'error', text: 'Database error: ' + err.message });
      } finally {
        setUploading(false);
      }
    };

    reader.readAsText(file);
  };

  return (
    <AdminPageLayout
      title="Upload Master List"
      subtitle="Import official list of graduates (Source of Truth)"
      icon={Upload}
    >
      <div className="max-w-xl mx-auto mt-8">
        <div className="border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-xl p-12 text-center hover:bg-blue-50 transition-colors relative group">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={uploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          {uploading ? (
            <div className="flex flex-col items-center animate-pulse">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
              <p className="font-bold text-blue-700">Importing Data...</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
              <p className="font-bold text-gray-700 text-lg">Click to Upload CSV</p>
              <p className="text-sm text-gray-500 mt-2">
                Required Columns: <br />
                <code className="bg-gray-200 px-1 rounded text-xs">StudentID, LastName, FirstName, Course, BatchYear</code>
              </p>
            </>
          )}
        </div>

        {message.text && (
          <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 border ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' :
            message.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-blue-50 border-blue-200 text-blue-700'
            }`}>
            {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium">{message.text}</span>
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
};

export default MasterListUpload;