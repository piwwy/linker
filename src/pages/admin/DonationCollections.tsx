import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  TrendingUp, Users, DollarSign, Calendar, Filter, Download, 
  CheckCircle2, Clock, AlertCircle, Building, ArrowRightLeft
} from 'lucide-react';

const DonationCollections = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, count: 0, avg: 0, highest: 0 });
  const [donations, setDonations] = useState<any[]>([]);
  const [campaignSummary, setCampaignSummary] = useState<any[]>([]);

  const COLORS = ['#059669', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

  useEffect(() => {
    fetchComprehensiveData();
  }, []);

  const fetchComprehensiveData = async () => {
    try {
      setLoading(true);
      // Fetching verified donations with linked campaign and donor details
      const { data, error } = await supabase
        .from('donations')
        .select(`
          *,
          donation_campaigns (id, title, target_amount, category)
        `)
        .eq('status', 'verified')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDonations(data || []);

      // Calculate Summary Stats
      if (data) {
        const total = data.reduce((sum, d) => sum + d.amount, 0);
        setStats({
          total,
          count: data.length,
          avg: total / (data.length || 1),
          highest: Math.max(...data.map(d => d.amount), 0)
        });

        // Grouping for Campaign Linkage stats
        const grouped = data.reduce((acc: any, d) => {
          const title = d.donation_campaigns?.title || 'General';
          if (!acc[title]) acc[title] = { name: title, value: 0, target: d.donation_campaigns?.target_amount || 0 };
          acc[title].value += d.amount;
          return acc;
        }, {});
        setCampaignSummary(Object.values(grouped));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8 bg-gray-50/30 min-h-screen">
      {/* 1. TOP HEADER & EXPORT */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <Building className="text-blue-600" /> Donation Collections
          </h1>
          <p className="text-slate-500 font-medium">Verified Financial Reconciliations & Campaign Attribution</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 shadow-sm transition-all">
            <Filter className="w-4 h-4" /> Advanced Filter
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-black shadow-xl shadow-slate-200 transition-all">
            <Download className="w-4 h-4" /> Export Audit Report
          </button>
        </div>
      </div>

      {/* 2. SUMMARY STATS (Financial Details) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Verified Funds', val: `₱${stats.total.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Unique Donors', val: stats.count, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Average Donation', val: `₱${stats.avg.toLocaleString(undefined, {maximumFractionDigits:0})}`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Highest Contribution', val: `₱${stats.highest.toLocaleString()}`, icon: ArrowRightLeft, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center mb-4`}>
              <s.icon className="w-6 h-6" />
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
            <h2 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">{s.val}</h2>
          </div>
        ))}
      </div>

      {/* 3. CHARTS: CAMPAIGN PERFORMANCE & ANALYTICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" /> Collection Target vs. Actual
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignSummary}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" name="Collected" fill="#3b82f6" radius={[10, 10, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <h3 className="text-lg font-bold text-slate-800 mb-2">Fund Allocation</h3>
           <p className="text-xs text-slate-400 mb-8">Breakdown of collections by campaign categories.</p>
           <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={campaignSummary} innerRadius={60} outerRadius={100} paddingAngle={8} dataKey="value">
                    {campaignSummary.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
           </div>
           <div className="space-y-3 mt-4">
              {campaignSummary.map((c, i) => (
                <div key={i} className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2 font-bold text-slate-600">
                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}} /> {c.name}
                  </span>
                  <span className="font-black text-slate-900">₱{c.value.toLocaleString()}</span>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* 4. VERIFICATION LOG: INDIVIDUAL DONATION ENTRIES */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Financial Log & Audit Trail</h3>
            <p className="text-xs text-slate-500 mt-1">Status and reconciliation details for every transaction.</p>
          </div>
          <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-widest">
            {donations.length} Verified Entries
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4">Transaction / ID</th>
                <th className="px-8 py-4">Donor / Alumni</th>
                <th className="px-8 py-4">Campaign Linkage</th>
                <th className="px-8 py-4">Amount & Method</th>
                <th className="px-8 py-4">Verification</th>
                <th className="px-8 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {donations.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900">{d.reference_number}</span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" /> {new Date(d.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-800">{d.guest_name}</span>
                      <span className="text-xs text-slate-400">{d.guest_email}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-600">{d.donation_campaigns?.title}</span>
                      <span className="text-[10px] text-blue-500 font-black uppercase tracking-tight">{d.donation_campaigns?.category}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-emerald-600">₱{d.amount.toLocaleString()}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{d.payment_method}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                     <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-700">Verified by Admin</span>
                        <span className="text-[10px] text-slate-400 italic">Auto-reconciled</span>
                     </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DonationCollections;