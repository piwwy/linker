import React, { useState } from 'react';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import { FileText, Download, Filter, Lock, Loader2, AlertCircle } from 'lucide-react';

const ReportGenerator = () => {
  const [generating, setGenerating] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [error, setError] = useState('');

  // Mock Filters
  const [filters, setFilters] = useState({
    batch: 'All',
    course: 'BSIT',
    status: 'Employed'
  });

  const handleGenerateClick = () => {
    // Open Security Modal first
    setPasswordInput('');
    setError('');
    setShowPasswordModal(true);
  };

  const confirmDownload = () => {
    setGenerating(true);
    setError('');

    // Simulate Password Check (In real world, this hits an API)
    if (passwordInput !== 'admin123') {
      setError('Incorrect Admin Password. Access Denied.');
      setGenerating(false);
      return;
    }

    // Simulate PDF Generation Process
    setTimeout(() => {
      setGenerating(false);
      setShowPasswordModal(false);
      alert(`Report Generated: ${filters.course}_${filters.batch}_Report.pdf \n(This would trigger a file download in production)`);
    }, 2000);
  };

  return (
    <AdminPageLayout title="Report Generator" subtitle="Generate tracer study reports and analytics" icon={FileText}>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left: Configuration */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Filter className="w-4 h-4"/> Filter Data
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Batch Year</label>
                <select 
                  className="w-full mt-1 p-2 border rounded-lg bg-white"
                  value={filters.batch}
                  onChange={e => setFilters({...filters, batch: e.target.value})}
                >
                  <option>All Batches</option>
                  <option>2023</option>
                  <option>2024</option>
                  <option>2025</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Course</label>
                <select 
                  className="w-full mt-1 p-2 border rounded-lg bg-white"
                  value={filters.course}
                  onChange={e => setFilters({...filters, course: e.target.value})}
                >
                  <option>BSIT</option>
                  <option>BSCS</option>
                  <option>BSBA</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Employment Status</label>
                <select 
                  className="w-full mt-1 p-2 border rounded-lg bg-white"
                  value={filters.status}
                  onChange={e => setFilters({...filters, status: e.target.value})}
                >
                  <option>Employed</option>
                  <option>Unemployed</option>
                  <option>Underemployed</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleGenerateClick}
              className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" /> Generate PDF
            </button>
          </div>
        </div>

        {/* Right: Preview Area */}
        <div className="md:col-span-2">
          <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl h-full min-h-[400px] flex flex-col items-center justify-center text-gray-400">
             <FileText className="w-16 h-16 mb-4 text-gray-300" />
             <p className="font-medium">Document Preview</p>
             <p className="text-sm">Select filters and click Generate to view report.</p>
          </div>
        </div>

      </div>

      {/* PASSWORD PROTECTION MODAL */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
           <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-4 text-gray-800">
                 <div className="p-2 bg-red-100 text-red-600 rounded-lg"><Lock className="w-5 h-5"/></div>
                 <h3 className="font-bold text-lg">Security Check</h3>
              </div>
              
              <p className="text-sm text-gray-500 mb-4">
                This document contains sensitive alumni data. Please enter your admin password to authorize the download.
              </p>

              <input 
                type="password" 
                placeholder="Enter Admin Password"
                className="w-full p-3 border rounded-xl mb-3 focus:ring-2 focus:ring-red-500 outline-none"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
              />

              {error && (
                <div className="flex items-center gap-2 text-xs text-red-600 font-bold mb-4 bg-red-50 p-2 rounded">
                  <AlertCircle className="w-3 h-3" /> {error}
                </div>
              )}

              <div className="flex gap-3">
                 <button onClick={() => setShowPasswordModal(false)} className="flex-1 py-2 bg-gray-100 font-bold text-gray-600 rounded-lg">Cancel</button>
                 <button 
                   onClick={confirmDownload} 
                   disabled={generating}
                   className="flex-1 py-2 bg-red-600 font-bold text-white rounded-lg flex justify-center items-center gap-2"
                 >
                   {generating ? <Loader2 className="w-4 h-4 animate-spin"/> : 'Authorize'}
                 </button>
              </div>
           </div>
        </div>
      )}

    </AdminPageLayout>
  );
};

export default ReportGenerator;