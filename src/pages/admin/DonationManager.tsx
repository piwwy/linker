import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
// Dagdag natin ang 'Image' as ImageIcon dito para hindi mag-error
import { Plus, TrendingUp, X, Loader2, DollarSign, Image as ImageIcon, CheckCircle, ExternalLink } from 'lucide-react';
import AdminPageLayout from '../../components/admin/AdminPageLayout';
import AdminResourceCard from './AdminResourceCard';
import { useToast } from '../../context/ToastContext';

const DonationManager = () => {
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);


  
  // NEW: State para sa Image Preview Modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
const [rejectionReason, setRejectionReason] = useState('');
const [activeDonationId, setActiveDonationId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({ 
    title: '', 
    target_amount: '', 
    category: 'Scholarship',
    description: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  

  const fetchData = async () => {
    const { data: campData } = await supabase.from('donation_campaigns').select('*').order('created_at', { ascending: false });
    // Sinisigurado nating kasama ang 'proof_image_url' sa select
    const { data: donData } = await supabase.from('donations').select('*, profiles(first_name, last_name)').order('created_at', { ascending: false });
    
    if (campData) setCampaigns(campData);
    if (donData) setDonations(donData);
  };

  const openCreateModal = () => {
    setFormData({ title: '', target_amount: '', category: 'Scholarship', description: '' });
    setIsEditing(false);
    setEditingId(null);
    setIsModalOpen(true);
  };

  const openEditModal = (campaign: any) => {
    setFormData({
      title: campaign.title,
      target_amount: campaign.target_amount,
      category: campaign.category,
      description: campaign.description || ''
    });
    setIsEditing(true);
    setEditingId(campaign.id);
    setIsModalOpen(true);
  };

  const handleRejectSubmit = async () => {
  if (!rejectionReason.trim()) {
    showToast({ title: 'Required', message: 'Please provide a reason for rejection.', type: 'warning' });
    return;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Update Donation Status and Reason
    await supabase.from('donations').update({ 
      status: 'rejected',
      rejection_reason: rejectionReason 
    }).eq('id', activeDonationId);

    // 2. Insert into Audit Trail
    await supabase.from('audit_logs').insert([{
      admin_id: user?.id,
      action: 'REJECTED_DONATION',
      module: 'Donations',
      details: `Reason: ${rejectionReason} | ID: ${activeDonationId}`
    }]);

    showToast({ title: 'Rejected', message: 'Donor will see the reason in their records.', type: 'info' });
    setIsRejectModalOpen(false);
    setRejectionReason('');
    fetchData();
  } catch (err) {
    showToast({ title: 'Error', message: 'Failed to record rejection.', type: 'error' });
  }
};

  const handleSubmit = async () => {
    if(!formData.title || !formData.target_amount) {
        showToast({ title: 'Validation Error', message: 'Please fill in required fields.', type: 'warning' });
        return;
    }

    setLoading(true);
    const amount = parseFloat(formData.target_amount.toString());
    let error;

    if (isEditing && editingId) {
      const { error: updateError } = await supabase
        .from('donation_campaigns')
        .update({
          title: formData.title,
          target_amount: amount,
          category: formData.category,
          description: formData.description
        })
        .eq('id', editingId);
      error = updateError;
    } else {
      const { error: createError } = await supabase
        .from('donation_campaigns')
        .insert([{
          title: formData.title,
          target_amount: amount,
          category: formData.category,
          description: formData.description,
          current_amount: 0,
          status: 'active'
        }]);
      error = createError;
    }

    setLoading(false);
    if (!error) {
      setIsModalOpen(false);
      fetchData(); 
      showToast({ 
        title: isEditing ? 'Updated' : 'Launched', 
        message: isEditing ? 'Campaign details updated.' : 'New campaign is now live.', 
        type: 'success' 
      });
    } else {
      showToast({ title: 'Error', message: error.message || 'Operation failed.', type: 'error' });
    }
  };

  const verifyDonation = async (donationId: string, campaignId: string, amount: number) => {
    try {
        // Step 1: I-update ang donation status
        await supabase.from('donations').update({ status: 'verified' }).eq('id', donationId);
        
        // Step 2: I-update ang Campaign Total
        const { data: campaign } = await supabase.from('donation_campaigns').select('current_amount').eq('id', campaignId).single();
        const newTotal = (campaign?.current_amount || 0) + amount;
        await supabase.from('donation_campaigns').update({ current_amount: newTotal }).eq('id', campaignId);
        
        fetchData(); 
        showToast({ title: 'Verified', message: 'Funds successfully added to campaign.', type: 'success' });
    } catch (err) {
        showToast({ title: 'Error', message: 'Verification failed.', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    if(confirm("Are you sure? This will remove the campaign.")) {
      const { error } = await supabase.from('donation_campaigns').delete().eq('id', id);
      if (!error) {
          fetchData();
          showToast({ title: 'Deleted', message: 'Campaign removed.', type: 'info' });
      }
    }
  };

  // --- REJECT DONATION LOGIC ---
const rejectDonation = async (donationId: string) => {
  if (window.confirm("Are you sure you want to reject this donation? This will mark the transaction as invalid.")) {
    try {
      const { error } = await supabase
        .from('donations')
        .update({ status: 'rejected' })
        .eq('id', donationId);

      if (error) throw error;

      fetchData(); // I-refresh ang listahan
      showToast({ 
        title: 'Transaction Rejected', 
        message: 'The donation proof was marked as invalid.', 
        type: 'info' 
      });
    } catch (err: any) {
      showToast({ title: 'Error', message: err.message, type: 'error' });
    }
  }
};



  return (
    <AdminPageLayout title="Donation & Campaigns" subtitle="Verify transactions and track fundraising impact" icon={TrendingUp}>
      
      {/* 1. Statistics Row */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex gap-3 w-full md:w-auto">
           <div className="bg-white px-5 py-4 rounded-2xl border border-gray-100 shadow-sm flex-1 md:flex-none">
              <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Active</p>
              <p className="text-2xl font-black text-gray-800">{campaigns.filter(c => c.status === 'active').length}</p>
           </div>
           <div className="bg-white px-5 py-4 rounded-2xl border border-gray-100 shadow-sm flex-1 md:flex-none">
              <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Total Raised</p>
              <p className="text-2xl font-black text-blue-600">₱{campaigns.reduce((acc, curr) => acc + (curr.current_amount || 0), 0).toLocaleString()}</p>
           </div>
        </div>
        <button 
          onClick={openCreateModal} 
          className="bg-blue-600 text-white px-6 py-3.5 rounded-2xl flex items-center gap-2 text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all hover:-translate-y-0.5 w-full md:w-auto justify-center"
        >
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {/* 2. Pending Verifications Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-12">
        <div className="p-6 border-b border-gray-50 flex items-center gap-2">
           <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
           <h3 className="font-bold text-gray-800">Pending Proof of Payments</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/50 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
              <tr>
                <th className="p-5">Donor Name</th>
                <th className="p-5">Amount</th>
                <th className="p-5">Method & Proof</th>
                <th className="p-5">Status</th>
                <th className="p-5 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {donations.filter(d => d.status === 'pending').map(don => (
                <tr key={don.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs uppercase">
                        {don.guest_name ? don.guest_name.charAt(0) : 'A'}
                      </div>
                      <span className="font-bold text-gray-700">{don.guest_name || 'Alumni Member'}</span>
                    </div>
                  </td>
                  <td className="p-5 text-emerald-600 font-black">₱{don.amount.toLocaleString()}</td>
                  <td className="p-5">
                    <span className="text-gray-600 block text-xs font-medium mb-1">{don.payment_method}</span>
                    {don.proof_image_url ? (
                      <button 
                        onClick={() => setPreviewImage(don.proof_image_url)}
                        className="text-[10px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 group/link"
                      >
                        <ImageIcon className="w-3 h-3" /> View Proof <ExternalLink className="w-2 h-2 opacity-0 group-hover/link:opacity-100 transition-opacity" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-400 italic">No attachment</span>
                    )}
                  </td>
                <td className="p-5">
          <span className="px-2.5 py-1 bg-yellow-50 text-yellow-600 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-yellow-100">
            Pending Review
          </span>
        </td>

        <td className="p-5 text-right">
          <div className="flex justify-end gap-2">
            <button 
  onClick={() => {
    setActiveDonationId(don.id);
    setIsRejectModalOpen(true);
  }}
  className="bg-rose-50 text-rose-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-rose-100 transition-all border border-rose-100"
>
  Reject
</button>
            <button 
              onClick={() => verifyDonation(don.id, don.campaign_id, don.amount)}
              className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-600 shadow-md shadow-emerald-100 transition-all hover:scale-105"
            >
              Verify Funds
            </button>
          </div>
        </td>
      </tr>
    ))}
  </tbody>
</table>
        </div>
      </div>

      {/* 3. Campaign Grid */}
      <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2 px-2">
        <TrendingUp className="w-5 h-5 text-blue-500" /> Active Campaigns
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaigns.map(camp => {
          const progress = Math.min((camp.current_amount / camp.target_amount) * 100, 100);
          return (
            <AdminResourceCard
              key={camp.id}
              title={camp.title}
              subtitle={`Target: ₱${Number(camp.target_amount).toLocaleString()}`}
              status={camp.status}
              category={camp.category}
              onEdit={() => openEditModal(camp)} 
              onDelete={() => handleDelete(camp.id)}
            >
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-gray-500">Collected: <span className="text-gray-800 font-bold">₱{camp.current_amount.toLocaleString()}</span></span>
                  <span className="text-blue-600 font-black">{progress.toFixed(0)}%</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000 ease-out" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </AdminResourceCard>
          );
        })}
      </div>

      {/* --- MODAL: IMAGE PROOF PREVIEW (The "Wow" Factor) --- */}
      {previewImage && (
  <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
    <div className="relative max-w-5xl w-full flex flex-col max-h-[95vh]">
      {/* Header */}
      <div className="p-4 bg-white rounded-t-3xl border-b border-gray-100 flex justify-between items-center">
         <h4 className="font-bold text-gray-800 flex items-center gap-2">
           <ImageIcon className="w-5 h-5 text-blue-600" /> Proof of Payment Review
         </h4>
         <button onClick={() => setPreviewImage(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
           <X className="w-6 h-6" />
         </button>
      </div>

      {/* Image Container: Auto-adjusts without distortion */}
      <div className="flex-1 bg-black/5 p-4 overflow-auto flex items-center justify-center rounded-b-3xl bg-slate-50">
         <img 
           src={previewImage} 
           alt="Payment Proof" 
           className="max-w-full max-h-[75vh] w-auto h-auto object-contain shadow-2xl rounded-lg border border-gray-200" 
         />
      </div>

      {/* Close Button at the bottom for convenience */}
      <div className="mt-4 flex justify-center">
        <button 
          onClick={() => setPreviewImage(null)} 
          className="px-10 py-4 bg-white text-gray-900 rounded-2xl font-bold hover:bg-gray-100 shadow-xl transition-all"
        >
          Close Preview
        </button>
      </div>
    </div>
  </div>
)}

      {/* --- MODAL: CREATE / EDIT CAMPAIGN --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-in fade-in duration-200">
          <div className="bg-white p-8 rounded-3xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
               <X className="w-6 h-6" />
            </button>
            <div className="mb-8">
               <h3 className="text-2xl font-black text-gray-900">{isEditing ? 'Update Campaign' : 'Launch New Campaign'}</h3>
               <p className="text-gray-500 text-sm">Define your fundraising goals below.</p>
            </div>
            
            <div className="space-y-5">
               <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Campaign Title</label>
                  <input 
                    className="w-full border border-gray-100 bg-gray-50 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-gray-800"
                    placeholder="e.g., LCP Scholarship Fund 2026"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div>
                     <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Target Amount (₱)</label>
                     <input 
                       type="number" 
                       className="w-full border border-gray-100 bg-gray-50 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-gray-800"
                       value={formData.target_amount}
                       onChange={e => setFormData({...formData, target_amount: e.target.value})}
                     />
                  </div>
                  <div>
                     <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Category</label>
                     <select 
                       className="w-full border border-gray-100 bg-gray-50 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-gray-800"
                       value={formData.category}
                       onChange={e => setFormData({...formData, category: e.target.value})}
                     >
                        <option>Scholarship</option>
                        <option>Infrastructure</option>
                        <option>Events</option>
                        <option>Calamity Aid</option>
                     </select>
                  </div>
               </div>
               
               <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Description</label>
                  <textarea 
                    rows={3}
                    className="w-full border border-gray-100 bg-gray-50 p-4 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-medium text-gray-600"
                    placeholder="Briefly explain the purpose of this campaign..."
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
               </div>
            </div>

            <div className="flex gap-3 justify-end mt-10 pt-6 border-t border-gray-50">
              <button onClick={() => setIsModalOpen(false)} className="px-6 py-3 bg-white border border-gray-200 text-gray-500 font-bold rounded-2xl hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSubmit} disabled={loading} className="px-8 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-100 flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isEditing ? 'Save Changes' : 'Start Campaign')}
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminPageLayout>
  );
};

export default DonationManager;