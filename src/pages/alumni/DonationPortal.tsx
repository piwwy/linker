import React, { useState, useEffect } from 'react';
import { supabase } from '../../services/supabaseClient';
import { 
  Heart, Target, CreditCard, Upload, CheckCircle, 
  Loader2, Filter, DollarSign, Image as ImageIcon 
} from 'lucide-react';
import DonationReceipt from './DonationReceipt'; // We will create this next

interface Campaign {
  id: string;
  title: string;
  description: string;
  target_amount: number;
  current_amount: number;
  category: string;
  image_url: string;
}

const DonationPortal: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [amount, setAmount] = useState<number>(500);
  const [paymentMethod, setPaymentMethod] = useState('GCash');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastDonation, setLastDonation] = useState<any>(null);

  // Fetch Campaigns
  useEffect(() => {
    const fetchCampaigns = async () => {
      const { data } = await supabase.from('donation_campaigns').select('*').eq('status', 'active');
      setCampaigns(data || []);
    };
    fetchCampaigns();
  }, []);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign || !proofFile) return;
    setLoading(true);

    try {
      // 1. Upload Proof
      const fileExt = proofFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('donation-proofs')
        .upload(fileName, proofFile);

      if (uploadError) throw uploadError;

      const proofUrl = `https://YOUR_SUPABASE_URL/storage/v1/object/public/donation-proofs/${fileName}`;

      // 2. Insert Donation Record
      const { data: donationData, error: donationError } = await supabase
        .from('donations')
        .insert([{
          campaign_id: selectedCampaign.id,
          amount: amount,
          payment_method: paymentMethod,
          proof_url: proofUrl,
          status: 'pending' // Starts as pending
        }])
        .select()
        .single();

      if (donationError) throw donationError;

      setLastDonation(donationData);
      setShowReceipt(true);
      
    } catch (error) {
      console.error(error);
      alert('Donation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Make an Impact</h1>
        <p className="text-gray-500">Choose a cause close to your heart and support the next generation.</p>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {campaigns.map((camp) => (
          <div key={camp.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
            <div className="h-48 bg-gray-200 relative overflow-hidden">
               {/* Placeholder for Image */}
               <img src={camp.image_url || `https://placehold.co/600x400?text=${camp.category}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
               <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-blue-700 uppercase">
                 {camp.category}
               </div>
            </div>
            
            <div className="p-6">
              <h3 className="font-bold text-lg text-gray-900 mb-2">{camp.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-4">{camp.description}</p>
              
              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-blue-600">₱{camp.current_amount.toLocaleString()} raised</span>
                  <span className="text-gray-400">Target: ₱{camp.target_amount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min((camp.current_amount / camp.target_amount) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedCampaign(camp)}
                className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
              >
                <Heart className="w-4 h-4 fill-current" /> Donate Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- DONATION MODAL --- */}
      {selectedCampaign && !showReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Donate to {selectedCampaign.title}</h3>
            </div>
            
            <form onSubmit={handleDonate} className="p-6 space-y-4">
              {/* Amount Selection */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Select Amount</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {[500, 1000, 5000].map((amt) => (
                    <button
                      type="button"
                      key={amt}
                      onClick={() => setAmount(amt)}
                      className={`py-2 rounded-lg text-sm font-bold border transition-colors ${amount === amt ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-blue-200'}`}
                    >
                      ₱{amt}
                    </button>
                  ))}
                </div>
                <div className="mt-2 relative">
                   <span className="absolute left-3 top-2.5 text-gray-400">₱</span>
                   <input 
                     type="number" 
                     value={amount} 
                     onChange={(e) => setAmount(parseInt(e.target.value))}
                     className="w-full pl-8 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                   />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Payment Method</label>
                <select 
                  className="w-full mt-2 p-2 border rounded-lg bg-white"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="GCash">GCash (Manual Send)</option>
                  <option value="Bank Transfer">Bank Transfer (BDO/BPI)</option>
                </select>
                
                {/* Account Details Display */}
                <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm border border-gray-200">
                   <p className="font-bold text-gray-800">Send to:</p>
                   <p className="text-gray-600">0917-123-4567 (Juan Dela Cruz)</p>
                   <p className="text-xs text-gray-400 mt-1">Please take a screenshot of your payment.</p>
                </div>
              </div>

              {/* Upload Proof */}
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Upload Proof of Payment</label>
                <div className="mt-2 border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors relative cursor-pointer">
                   <input 
                     type="file" 
                     accept="image/*" 
                     required
                     onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                   />
                   {proofFile ? (
                     <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
                       <CheckCircle className="w-5 h-5" /> {proofFile.name}
                     </div>
                   ) : (
                     <div className="text-gray-500">
                       <Upload className="w-6 h-6 mx-auto mb-2 text-gray-400" />
                       <span className="text-sm">Click to upload screenshot</span>
                     </div>
                   )}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setSelectedCampaign(null)} className="flex-1 py-3 text-gray-600 font-bold hover:bg-gray-100 rounded-xl">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 flex items-center justify-center gap-2">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Donation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- RECEIPT MODAL --- */}
      {showReceipt && lastDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-300">
           <div className="relative">
              <button 
                onClick={() => { setShowReceipt(false); setSelectedCampaign(null); }}
                className="absolute -top-10 right-0 text-white hover:text-gray-300"
              >
                Close
              </button>
              <DonationReceipt donation={lastDonation} campaign={selectedCampaign} />
           </div>
        </div>
      )}

    </div>
  );
};

export default DonationPortal;