import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import { DollarSign, Download, PieChart, TrendingUp } from 'lucide-react';

const DonationCollections = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [summary, setSummary] = useState({ total: 0, gcash: 0, stripe: 0, maya: 0 });

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    // Fetch ONLY Verified Donations
    const { data } = await supabase
      .from('donations')
      .select('*, donation_campaigns(title)')
      .eq('status', 'verified') // Only counted if money is received
      .order('created_at', { ascending: false });

    if (data) {
      setTransactions(data);
      // Calculate Totals
      const stats = data.reduce((acc: any, curr: any) => {
        acc.total += curr.amount;
        const method = curr.payment_method?.toLowerCase() || 'other';
        if(method.includes('gcash')) acc.gcash += curr.amount;
        else if(method.includes('stripe')) acc.stripe += curr.amount;
        else if(method.includes('maya')) acc.maya += curr.amount;
        return acc;
      }, { total: 0, gcash: 0, stripe: 0, maya: 0 });
      setSummary(stats);
    }
  };

  return (
    <AdminPageLayout title="Financial Collections" subtitle="Verified donation records and financial reports" icon={DollarSign}>
      
      {/* 1. Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
         <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Total Collected</p>
            <h2 className="text-3xl font-bold text-green-600">₱{summary.total.toLocaleString()}</h2>
         </div>
         <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold mb-1">GCash</p>
            <h2 className="text-2xl font-bold text-blue-600">₱{summary.gcash.toLocaleString()}</h2>
         </div>
         <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Stripe / Card</p>
            <h2 className="text-2xl font-bold text-indigo-600">₱{summary.stripe.toLocaleString()}</h2>
         </div>
         <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Maya / Bank</p>
            <h2 className="text-2xl font-bold text-purple-600">₱{summary.maya.toLocaleString()}</h2>
         </div>
      </div>

      {/* 2. Transaction Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
         <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-gray-800">Verified Ledger</h3>
            <button className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-blue-600 border px-3 py-2 rounded-lg">
               <Download className="w-4 h-4" /> Export Report
            </button>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
               <thead className="bg-gray-50 text-gray-500 font-semibold uppercase text-xs">
                  <tr>
                     <th className="p-4">Reference No.</th>
                     <th className="p-4">Date</th>
                     <th className="p-4">Campaign</th>
                     <th className="p-4">Donor</th>
                     <th className="p-4">Method</th>
                     <th className="p-4 text-right">Amount</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {transactions.map((t) => (
                     <tr key={t.id} className="hover:bg-gray-50">
                        <td className="p-4 font-mono text-gray-600 text-xs">{t.reference_number || 'N/A'}</td>
                        <td className="p-4 text-gray-600">{new Date(t.created_at).toLocaleDateString()}</td>
                        <td className="p-4 font-medium text-gray-800">{t.donation_campaigns?.title}</td>
                        <td className="p-4 text-gray-600">{t.guest_name || 'Alumni Member'}</td>
                        <td className="p-4"><span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold">{t.payment_method}</span></td>
                        <td className="p-4 text-right font-bold text-green-600">₱{t.amount.toLocaleString()}</td>
                     </tr>
                  ))}
                  {transactions.length === 0 && (
                     <tr><td colSpan={6} className="p-8 text-center text-gray-400">No verified collections yet.</td></tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>

    </AdminPageLayout>
  );
};

export default DonationCollections;