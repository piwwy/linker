import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import { DollarSign, Check, X, Eye, Loader2 } from 'lucide-react';

const DonationManager = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchDonations = async () => {
    setLoading(true);
    // Fetch Donation + Campaign Title + Alumni Name (Profile)
    const { data, error } = await supabase
      .from('donations')
      .select(`
        *,
        donation_campaigns (title),
        profiles (first_name, last_name, email)
      `)
      .order('created_at', { ascending: false });

    if (!error) setDonations(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchDonations(); }, []);

  const handleStatusUpdate = async (id: string, newStatus: string, campaignId: string, amount: number) => {
    setProcessingId(id);
    try {
      // 1. Update Donation Status
      const { error: updateError } = await supabase
        .from('donations')
        .update({ status: newStatus })
        .eq('id', id);
      
      if (updateError) throw updateError;

      // 2. If Approved, Update Campaign Current Amount
      if (newStatus === 'verified') {
        // Fetch current campaign amount first to be safe, or use RPC for atomic increment
        // For simplicity:
        const { error: campError } = await supabase.rpc('increment_campaign_amount', { 
          row_id: campaignId, 
          amount_to_add: amount 
        });
        // Note: You need to create this RPC function in Supabase or do a fetch-then-update logic
      }

      // Update Local State
      setDonations(donations.map(d => d.id === id ? { ...d, status: newStatus } : d));

    } catch (err) {
      alert('Error updating status');
      console.error(err);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <AdminPageLayout title="Donation Collections" subtitle="Verify proofs of payment" icon={DollarSign}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase font-bold text-xs">
            <tr>
              <th className="p-4">Donor</th>
              <th className="p-4">Campaign</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Proof</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {donations.map((d) => (
              <tr key={d.id} className="hover:bg-gray-50">
                <td className="p-4 font-bold text-gray-900">
                  {d.profiles?.first_name} {d.profiles?.last_name}
                </td>
                <td className="p-4 text-gray-600 truncate max-w-[150px]">{d.donation_campaigns?.title}</td>
                <td className="p-4 font-mono font-bold text-green-600">₱{d.amount.toLocaleString()}</td>
                <td className="p-4">
                  <a href={d.proof_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                    <Eye className="w-3 h-3" /> View
                  </a>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                    d.status === 'verified' ? 'bg-green-100 text-green-700' :
                    d.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {d.status}
                  </span>
                </td>
                <td className="p-4 flex justify-center gap-2">
                  {d.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleStatusUpdate(d.id, 'verified', d.campaign_id, d.amount)}
                        disabled={!!processingId}
                        className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                        title="Approve"
                      >
                        {processingId === d.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Check className="w-4 h-4"/>}
                      </button>
                      <button 
                        onClick={() => handleStatusUpdate(d.id, 'rejected', d.campaign_id, 0)}
                        disabled={!!processingId}
                        className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                        title="Reject"
                      >
                        <X className="w-4 h-4"/>
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminPageLayout>
  );
};

export default DonationManager;