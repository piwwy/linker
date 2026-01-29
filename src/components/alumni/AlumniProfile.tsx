// src/pages/alumni/AlumniProfile.tsx
// PROFILE PAGE FOR ALUMNI - View and Update Personal Information
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { 
  User, Mail, Phone, MapPin, Calendar, GraduationCap, Briefcase,
  Building2, Linkedin, Edit3, Save, X, Camera, ArrowLeft, Shield,
  CheckCircle, Clock, AlertCircle, ChevronRight, Award, FileText
} from 'lucide-react';

interface ProfileData {
  id: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  suffix?: string;
  email: string;
  mobile_number: string;
  birthday?: string;
  address?: string;
  batch_year: string;
  course: string;
  student_id?: string;
  avatar_url?: string;
  status: string;
  // Employment info
  current_employer?: string;
  job_title?: string;
  employment_status?: string;
  linkedin_url?: string;
}

const AlumniProfile: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editData, setEditData] = useState<Partial<ProfileData>>({});

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
      setEditData(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Use mock data for demo
      const mockProfile: ProfileData = {
        id: user.id,
        first_name: user.name?.split(' ')[0] || 'Juan',
        last_name: user.name?.split(' ')[1] || 'Dela Cruz',
        email: user.email || 'juan@email.com',
        mobile_number: '09123456789',
        birthday: '1998-05-15',
        address: 'Quezon City, Metro Manila',
        batch_year: '2020',
        course: 'BS Computer Science',
        student_id: '2016-00001',
        status: 'verified',
        current_employer: 'Tech Company Inc.',
        job_title: 'Software Developer',
        employment_status: 'employed',
        linkedin_url: 'linkedin.com/in/juandelacruz'
      };
      setProfile(mockProfile);
      setEditData(mockProfile);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // In production, save to Supabase
      // const { error } = await supabase.from('profiles').update(editData).eq('id', user?.id);
      
      // For demo, just update local state
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProfile(editData as ProfileData);
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Error saving profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData(profile || {});
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
    verified: { label: 'Verified Alumni', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
    pending_approval: { label: 'Pending Verification', color: 'bg-amber-100 text-amber-700', icon: Clock },
    rejected: { label: 'Verification Failed', color: 'bg-red-100 text-red-700', icon: AlertCircle }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const currentStatus = statusConfig[profile?.status || 'pending_approval'];
  const StatusIcon = currentStatus.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 via-slate-900 to-blue-900 text-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <Link to="/alumni/dashboard" className="inline-flex items-center gap-2 text-blue-200 hover:text-white mb-6 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <img 
                src={profile?.avatar_url || `https://ui-avatars.com/api/?name=${profile?.first_name}+${profile?.last_name}&background=6366f1&color=fff&size=128`}
                alt="Profile"
                className="w-28 h-28 rounded-2xl border-4 border-white/20 shadow-xl object-cover"
              />
              {isEditing && (
                <button className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-xl shadow-lg hover:bg-blue-700 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Basic Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">
                  {profile?.first_name} {profile?.middle_name} {profile?.last_name} {profile?.suffix}
                </h1>
                <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${currentStatus.color}`}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {currentStatus.label}
                </span>
              </div>
              <p className="text-blue-200 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                {profile?.course} • Batch {profile?.batch_year}
              </p>
              {profile?.student_id && (
                <p className="text-blue-300 text-sm mt-1 font-mono">Student ID: {profile?.student_id}</p>
              )}
            </div>
            
            {/* Edit Button */}
            <div>
              {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition font-medium"
                >
                  <Edit3 className="w-4 h-4" /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 rounded-xl transition font-medium disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Personal Information */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                <h2 className="font-bold text-gray-900">Personal Information</h2>
              </div>
              
              <div className="p-5 grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">First Name</label>
                  {isEditing ? (
                    <input 
                      type="text"
                      value={editData.first_name || ''}
                      onChange={(e) => handleInputChange('first_name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="font-medium text-gray-900">{profile?.first_name}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Last Name</label>
                  {isEditing ? (
                    <input 
                      type="text"
                      value={editData.last_name || ''}
                      onChange={(e) => handleInputChange('last_name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="font-medium text-gray-900">{profile?.last_name}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Email Address</label>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="email"
                        value={editData.email || ''}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">{profile?.email}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Mobile Number</label>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="tel"
                        value={editData.mobile_number || ''}
                        onChange={(e) => handleInputChange('mobile_number', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">{profile?.mobile_number}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Birthday</label>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="date"
                        value={editData.birthday || ''}
                        onChange={(e) => handleInputChange('birthday', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">
                        {profile?.birthday ? new Date(profile.birthday).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not set'}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Address</label>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="text"
                        value={editData.address || ''}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="City, Province"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">{profile?.address || 'Not set'}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Employment Information */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-600" />
                <h2 className="font-bold text-gray-900">Employment Information</h2>
              </div>
              
              <div className="p-5 grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Employment Status</label>
                  {isEditing ? (
                    <select 
                      value={editData.employment_status || ''}
                      onChange={(e) => handleInputChange('employment_status', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select status</option>
                      <option value="employed">Employed</option>
                      <option value="self-employed">Self-Employed</option>
                      <option value="unemployed">Unemployed</option>
                      <option value="freelance">Freelance</option>
                      <option value="student">Further Studies</option>
                    </select>
                  ) : (
                    <p className="font-medium text-gray-900 capitalize">{profile?.employment_status || 'Not set'}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Job Title</label>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="text"
                        value={editData.job_title || ''}
                        onChange={(e) => handleInputChange('job_title', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Software Engineer"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">{profile?.job_title || 'Not set'}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Company/Employer</label>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="text"
                        value={editData.current_employer || ''}
                        onChange={(e) => handleInputChange('current_employer', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Company name"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">{profile?.current_employer || 'Not set'}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1">LinkedIn Profile</label>
                  <div className="flex items-center gap-2">
                    <Linkedin className="w-4 h-4 text-gray-400" />
                    {isEditing ? (
                      <input 
                        type="url"
                        value={editData.linkedin_url || ''}
                        onChange={(e) => handleInputChange('linkedin_url', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="linkedin.com/in/yourprofile"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">{profile?.linkedin_url || 'Not set'}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Quick Links */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { icon: FileText, label: 'Request Documents', link: '/alumni/documents/request' },
                  { icon: Award, label: 'Get Certificates', link: '/alumni/certificates' },
                  { icon: Shield, label: 'Account Settings', link: '/alumni/settings' },
                ].map((item, idx) => (
                  <Link
                    key={idx}
                    to={item.link}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                  >
                    <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-blue-100 transition-colors">
                      <item.icon className="w-4 h-4 text-gray-600 group-hover:text-blue-600" />
                    </div>
                    <span className="font-medium text-gray-700 group-hover:text-gray-900">{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Account Status */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-5 text-white">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5" /> Account Status
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-blue-100 text-sm">Verification</span>
                  <span className="flex items-center gap-1 text-sm font-medium">
                    <CheckCircle className="w-4 h-4 text-emerald-300" />
                    Verified
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-100 text-sm">Profile</span>
                  <span className="text-sm font-medium">85% Complete</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-100 text-sm">Member Since</span>
                  <span className="text-sm font-medium">Jan 2025</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlumniProfile;