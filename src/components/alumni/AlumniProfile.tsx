import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import {
  User, MapPin, Briefcase, GraduationCap, Mail, Phone,
  Edit2, Save, X, Linkedin, Globe, Camera, Plus,
  Building2, Calendar
} from 'lucide-react';

// Placeholder for a cover photo - in a real app, you'd allow uploading this
const DefaultCoverPhoto = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGdyYWRpZW50JTIwYmFubmVyfGVufDB8fDB8fHww";

const AlumniProfile = () => {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Main Profile State
  const [profile, setProfile] = useState<any>({
    headline: '',
    location: '',
    about: '',
    skills: [],
    linkedin_url: '',
    portfolio_url: '',
    phone: '',
    batch_year: '',
    employment_status: 'employed',
    current_company: '',
    current_position: ''
  });

  // Related Data States
  const [experiences, setExperiences] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);

  useEffect(() => {
    if (user) fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      // 1. Fetch Main Profile
      const { data: profileData, error: profileError } = await supabase
        .from('alumni_profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') throw profileError;
      if (profileData) setProfile(profileData);

      // 2. Fetch Experiences
      const { data: expData, error: expError } = await supabase
        .from('alumni_experience')
        .select('*')
        .eq('alumni_id', user?.id)
        .order('start_date', { ascending: false });

      if (expError) throw expError;
      setExperiences(expData || []);

      // 3. Fetch Education
      const { data: eduData, error: eduError } = await supabase
        .from('alumni_education')
        .select('*')
        .eq('alumni_id', user?.id)
        .order('start_year', { ascending: false });

      if (eduError) throw eduError;
      setEducation(eduData || []);

    } catch (error: any) {
      showToast({ title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      // Update main profile
      const { error: profileError } = await supabase
        .from('alumni_profiles')
        .upsert({
          id: user?.id,
          ...profile,
          updated_at: new Date().toISOString(),
        });

      if (profileError) throw profileError;

      // NOTE: In a full implementation, you would also handle saving/updating 
      // experiences and education arrays here, likely needing separate logic 
      // to handle new vs updated entries.

      await refreshProfile();
      showToast({ title: 'Success', message: 'Profile updated successfully', type: 'success' });
      setIsEditing(false);
    } catch (error: any) {
      showToast({ title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

   // Reusable Input Component for cleaner code
   const EditableInput = ({ label, value, field, type = "text", as = "input" }: any) => {
    if (!isEditing) {
        if (!value) return null; // Don't show empty fields in view mode
        return (
            <div className="mb-4">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{label}</h4>
                <p className="text-gray-800 font-medium whitespace-pre-wrap">{value}</p>
            </div>
        );
    }

    const Component = as;
    return (
      <div className="mb-4">
        <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{label}</label>
        <Component
          type={type}
          value={value || ''}
          onChange={(e: any) => setProfile({ ...profile, [field]: e.target.value })}
          className={`w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${as === 'textarea' ? 'min-h-[120px]' : ''}`}
          placeholder={`Add ${label.toLowerCase()}...`}
        />
      </div>
    );
  };

  if (loading && !profile.id) {
      return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 pt-16">
      {/* ================= HEADER BANNER (LinkedIn Style) ================= */}
      <div className="relative h-48 md:h-64 bg-gray-200 w-full">
          <img 
              src={DefaultCoverPhoto} 
              alt="Cover" 
              className="w-full h-full object-cover"
          />
           {isEditing && (
              <button className="absolute top-4 right-4 bg-white/80 hover:bg-white p-2 rounded-full text-gray-700 shadow-sm transition-all">
                  <Camera className="w-5 h-5" />
              </button>
           )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-24 z-10">
        
        {/* ================= MAIN GRID LAYOUT ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ================= LEFT COLUMN (Sidebar - The Identity Card) ================= */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* --- MAIN PROFILE CARD --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-6 relative">
                 {/* Edit/Save Buttons Positioned Absolutely on the Card */}
                 <div className="absolute top-4 right-4 z-20">
                    {isEditing ? (
                        <div className="flex items-center gap-2 bg-white p-1 rounded-full shadow-sm border border-gray-100">
                            <button onClick={handleSave} disabled={loading} className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-all">
                                <Save className="w-5 h-5" />
                            </button>
                            <button onClick={() => setIsEditing(false)} className="p-2 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200 transition-all">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <button onClick={() => setIsEditing(true)} className="p-2 bg-white text-blue-600 rounded-full hover:bg-blue-50 shadow-sm border border-gray-100 transition-all">
                            <Edit2 className="w-5 h-5" />
                        </button>
                    )}
                </div>

              <div className="flex flex-col">
                {/* Profile Picture overlapping banner */}
                <div className="relative -mt-16 mb-4 self-start">
                  <img
                    src={user?.profile_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0D8ABC&color=fff`}
                    alt={user?.name}
                    className="w-32 h-32 rounded-full border-4 border-white shadow-md object-cover"
                  />
                   {isEditing && (
                      <button className="absolute bottom-1 right-1 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 shadow-sm transition-all">
                          <Camera className="w-4 h-4" />
                      </button>
                   )}
                </div>

                {/* Identity Info */}
                <div>
                  <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">{user?.name}</h1>
                  
                  {isEditing ? (
                      <div className="mt-3 space-y-3">
                           <input
                              type="text"
                              value={profile.headline || ''}
                              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                              className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                              placeholder="Your professional headline (e.g., Senior Engineer at Google)"
                           />
                           <div className="flex gap-2">
                              <input
                                  type="text"
                                  value={profile.current_position || ''}
                                  onChange={(e) => setProfile({ ...profile, current_position: e.target.value })}
                                  className="w-1/2 p-2 border border-gray-300 rounded-lg text-sm"
                                  placeholder="Current Position"
                              />
                              <input
                                  type="text"
                                  value={profile.current_company || ''}
                                  onChange={(e) => setProfile({ ...profile, current_company: e.target.value })}
                                  className="w-1/2 p-2 border border-gray-300 rounded-lg text-sm"
                                  placeholder="Current Company"
                              />
                           </div>
                           <div className="flex gap-2">
                              <input
                                  type="text"
                                  value={profile.location || ''}
                                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                                  className="w-1/2 p-2 border border-gray-300 rounded-lg text-sm"
                                  placeholder="City, Country"
                              />
                              <input
                                  type="text"
                                  value={profile.batch_year || ''}
                                  onChange={(e) => setProfile({ ...profile, batch_year: e.target.value })}
                                  className="w-1/2 p-2 border border-gray-300 rounded-lg text-sm"
                                  placeholder="Batch Year"
                              />
                           </div>
                      </div>
                  ) : (
                      <>
                          {profile.headline && <p className="text-lg text-gray-700 font-medium mt-1">{profile.headline}</p>}
                          {profile.current_position && profile.current_company && (
                              <p className="text-gray-600 flex items-center gap-1 mt-2">
                                  <Briefcase className="w-4 h-4" /> {profile.current_position} at {profile.current_company}
                              </p>
                          )}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-gray-500 text-sm font-medium">
                              {profile.location && (
                                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-gray-400" />{profile.location}</span>
                              )}
                              {profile.batch_year && (
                                  <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4 text-gray-400" />Batch {profile.batch_year}</span>
                              )}
                          </div>
                      </>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                      <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-full font-bold hover:bg-blue-700 transition-all">
                          Connect
                      </button>
                      <button className="flex-1 bg-white text-blue-600 border-2 border-blue-600 py-2 px-4 rounded-full font-bold hover:bg-blue-50 transition-all">
                          Message
                      </button>
                  </div>
                </div>
              </div>
            </div>

             {/* --- CONTACT & SOCIAL CARD --- */}
             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                 <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Info</h3>
                 <div className="space-y-3">
                     <div className="flex items-center gap-3 text-gray-700">
                         <div className="bg-gray-100 p-2 rounded-full"><Mail className="w-4 h-4" /></div>
                         <span className="text-sm font-medium truncate">{user?.email}</span>
                     </div>
                     
                     <EditableInput label="Phone" value={profile.phone} field="phone" />
                     <EditableInput label="LinkedIn" value={profile.linkedin_url} field="linkedin_url" />
                     <EditableInput label="Portfolio" value={profile.portfolio_url} field="portfolio_url" />

                     {!isEditing && (
                        <>
                            {profile.phone && (
                                <div className="flex items-center gap-3 text-gray-700">
                                    <div className="bg-gray-100 p-2 rounded-full"><Phone className="w-4 h-4" /></div>
                                    <span className="text-sm font-medium">{profile.phone}</span>
                                </div>
                            )}
                             {profile.linkedin_url && (
                                <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-blue-600 hover:underline">
                                    <div className="bg-blue-50 p-2 rounded-full"><Linkedin className="w-4 h-4" /></div>
                                    <span className="text-sm font-bold">LinkedIn Profile</span>
                                </a>
                            )}
                            {profile.portfolio_url && (
                                <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-blue-600 hover:underline">
                                    <div className="bg-blue-50 p-2 rounded-full"><Globe className="w-4 h-4" /></div>
                                    <span className="text-sm font-bold">Portfolio Website</span>
                                </a>
                            )}
                        </>
                     )}
                 </div>
             </div>
          </div>

          {/* ================= RIGHT COLUMN (Main Content - The Story) ================= */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* --- ABOUT SECTION (Upwork Style Header) --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-black text-gray-900">About</h2>
                 {!isEditing && (
                    <button onClick={() => setIsEditing(true)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-full">
                        <Edit2 className="w-4 h-4"/>
                    </button>
                 )}
              </div>
              <EditableInput label="" value={profile.about} field="about" as="textarea" />
              {!isEditing && !profile.about && (
                  <p className="text-gray-400 italic">Introduce yourself to the community...</p>
              )}
            </div>

             {/* --- EXPERIENCE SECTION --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-gray-900">Experience</h2>
                    <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-full flex items-center gap-1 font-bold text-sm">
                        <Plus className="w-4 h-4"/> Add
                    </button>
                </div>

                {experiences.length === 0 ? (
                    <p className="text-gray-400 italic">No experience listed yet.</p>
                ) : (
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:ml-[1.2rem] before:h-full before:w-0.5 before:bg-gray-200 before:bg-gradient-to-b before:from-gray-100 before:via-gray-200 before:to-gray-50">
                        {experiences.map((exp) => (
                            <div key={exp.id} className="relative flex items-start group">
                                {/* Timeline Dot & Icon */}
                                <div className="absolute flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-blue-100 shadow-sm ml-0 md:-ml-1 z-10 group-hover:border-blue-300 transition-colors">
                                    <Building2 className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="ml-12 md:ml-14 w-full">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{exp.position}</h3>
                                            <p className="text-gray-700 font-medium">{exp.company}</p>
                                        </div>
                                        {isEditing && (
                                            <button className="text-gray-400 hover:text-blue-600 p-1"><Edit2 className="w-4 h-4"/></button>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1 font-medium">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - 
                                        {exp.is_current ? ' Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                    </p>
                                    {exp.description && <p className="text-gray-600 mt-3 text-sm leading-relaxed bg-gray-50/50 p-3 rounded-xl">{exp.description}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* --- EDUCATION SECTION --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-gray-900">Education</h2>
                     <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-full flex items-center gap-1 font-bold text-sm">
                        <Plus className="w-4 h-4"/> Add
                    </button>
                </div>
                 {education.length === 0 ? (
                    <p className="text-gray-400 italic">No education listed yet.</p>
                ) : (
                    <div className="space-y-6">
                        {education.map((edu) => (
                            <div key={edu.id} className="flex items-start gap-4">
                                 <div className="bg-blue-50 p-3 rounded-xl">
                                     <GraduationCap className="w-6 h-6 text-blue-600" />
                                 </div>
                                 <div className="flex-1 border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                                      <div className="flex justify-between items-start">
                                         <div>
                                             <h3 className="text-lg font-bold text-gray-900">{edu.institution}</h3>
                                             <p className="text-gray-700">{edu.degree} {edu.field_of_study && `in ${edu.field_of_study}`}</p>
                                         </div>
                                         {isEditing && (
                                            <button className="text-gray-400 hover:text-blue-600 p-1"><Edit2 className="w-4 h-4"/></button>
                                         )}
                                      </div>
                                     <p className="text-sm text-gray-500 mt-1 font-medium">{edu.start_year} - {edu.end_year}</p>
                                 </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AlumniProfile;