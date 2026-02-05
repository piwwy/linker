import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import {
  MapPin, Briefcase, GraduationCap, Mail, Phone,
  Edit2, Save, X, Globe, Camera, Plus,
  Building2, Calendar, Users, ChevronRight, Clock,
  Share2, CheckCircle, ExternalLink
} from 'lucide-react';

const EMPLOYMENT_STATUS_OPTIONS = [
  { value: 'employed', label: 'Employed', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500' },
  { value: 'self-employed', label: 'Self-Employed', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500' },
  { value: 'unemployed', label: 'Unemployed', color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', dot: 'bg-orange-500' },
  { value: 'student', label: 'Student', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200', dot: 'bg-purple-500' },
];

const AlumniProfile = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [course, setCourse] = useState('');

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

  const [experiences, setExperiences] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);

  useEffect(() => {
    if (user) fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);

      // 1. Fetch Main Profile (alumni_profiles)
      const { data: profileData, error: profileError } = await supabase
        .from('alumni_profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') throw profileError;
      if (profileData) setProfile(profileData);

      // 2. Fetch Course from profiles table (LCP basic profiling)
      const { data: mainProfile } = await supabase
        .from('profiles')
        .select('course')
        .eq('id', user?.id)
        .single();

      if (mainProfile) setCourse(mainProfile.course || '');

      // 3. Fetch Experiences
      const { data: expData, error: expError } = await supabase
        .from('alumni_experience')
        .select('*')
        .eq('alumni_id', user?.id)
        .order('start_date', { ascending: false });

      if (expError) throw expError;
      setExperiences(expData || []);

      // 4. Fetch Education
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

      const { error: profileError } = await supabase
        .from('alumni_profiles')
        .upsert({
          id: user?.id,
          ...profile,
          updated_at: new Date().toISOString(),
        });

      if (profileError) throw profileError;

      await fetchProfileData();
      showToast({ title: 'Success', message: 'Profile updated successfully', type: 'success' });
      setIsEditing(false);
    } catch (error: any) {
      showToast({ title: 'Error', message: error.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Profile completeness calculation
  const getProfileCompleteness = () => {
    const fields = ['headline', 'location', 'about', 'phone', 'linkedin_url',
                    'portfolio_url', 'current_company', 'current_position',
                    'employment_status', 'batch_year'];
    const filled = fields.filter(f => profile[f] && profile[f] !== '').length;
    const hasSkills = Array.isArray(profile.skills) && profile.skills.length > 0;
    const hasExperience = experiences.length > 0;
    const hasEducation = education.length > 0;
    const total = fields.length + 3;
    const filledTotal = filled + (hasSkills ? 1 : 0) + (hasExperience ? 1 : 0) + (hasEducation ? 1 : 0);
    return Math.round((filledTotal / total) * 100);
  };

  const getStatusConfig = (status: string) => {
    return EMPLOYMENT_STATUS_OPTIONS.find(s => s.value === status) || EMPLOYMENT_STATUS_OPTIONS[0];
  };

  const addSkill = () => {
    if (skillInput.trim() && !profile.skills?.includes(skillInput.trim())) {
      setProfile({ ...profile, skills: [...(profile.skills || []), skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setProfile({ ...profile, skills: profile.skills?.filter((s: string) => s !== skill) });
  };

  if (loading && !profile.id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const completeness = getProfileCompleteness();
  const statusCfg = getStatusConfig(profile.employment_status);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ================= TOP PROFILE CARD (Upwork Style) ================= */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row gap-6">

            {/* Profile Photo */}
            <div className="relative flex-shrink-0 self-start">
              <img
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0D8ABC&color=fff&size=128`}
                alt={user?.name}
                className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white shadow-lg object-cover"
              />
              <div className="absolute bottom-2 right-2 w-5 h-5 bg-green-500 rounded-full border-[3px] border-white"></div>
              {isEditing && (
                <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 shadow-md transition-all">
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1 min-w-0">

                  {/* Name + Verified Badge */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">{user?.name}</h1>
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  </div>

                  {isEditing ? (
                    <div className="mt-4 space-y-3 max-w-xl">
                      <input
                        type="text"
                        value={profile.headline || ''}
                        onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Professional headline (e.g., Full Stack Developer | BCP Alumni)"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={profile.current_position || ''}
                          onChange={(e) => setProfile({ ...profile, current_position: e.target.value })}
                          className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                          placeholder="Current Position"
                        />
                        <input
                          type="text"
                          value={profile.current_company || ''}
                          onChange={(e) => setProfile({ ...profile, current_company: e.target.value })}
                          className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                          placeholder="Company / Organization"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={profile.location || ''}
                          onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                          className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                          placeholder="City, Country"
                        />
                        <input
                          type="text"
                          value={profile.batch_year || ''}
                          onChange={(e) => setProfile({ ...profile, batch_year: e.target.value })}
                          className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                          placeholder="Batch Year (e.g., 2025)"
                        />
                      </div>
                      {/* Employment Status Selector */}
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Employment Status</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {EMPLOYMENT_STATUS_OPTIONS.map(opt => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setProfile({ ...profile, employment_status: opt.value })}
                              className={`p-2.5 rounded-xl text-xs font-bold border transition-all ${
                                profile.employment_status === opt.value
                                  ? `${opt.bg} ${opt.border} ${opt.color} ring-2 ring-offset-1 ring-blue-300`
                                  : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {profile.headline && (
                        <p className="text-gray-600 mt-1 text-base">{profile.headline}</p>
                      )}
                      {profile.current_position && profile.current_company && (
                        <p className="text-gray-700 font-medium flex items-center gap-1.5 mt-2">
                          <Briefcase className="w-4 h-4 text-gray-400" />
                          {profile.current_position} at {profile.current_company}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm text-gray-500">
                        {profile.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-gray-400" />{profile.location}
                          </span>
                        )}
                        {profile.batch_year && (
                          <span className="flex items-center gap-1">
                            <GraduationCap className="w-4 h-4 text-gray-400" />Batch {profile.batch_year}
                          </span>
                        )}
                        {profile.employment_status && (
                          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${statusCfg.bg} ${statusCfg.border} ${statusCfg.color}`}>
                            <span className={`w-2 h-2 rounded-full ${statusCfg.dot}`}></span>
                            {statusCfg.label}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Action Buttons (Upwork Style) */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleSave}
                        disabled={loading}
                        className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-full font-bold text-sm hover:bg-blue-700 transition-all disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        {loading ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex items-center gap-2 bg-white text-gray-600 border border-gray-300 px-5 py-2.5 rounded-full font-bold text-sm hover:bg-gray-50 transition-all"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="bg-white text-gray-700 border border-gray-300 px-4 py-2.5 rounded-full font-bold text-sm hover:bg-gray-50 transition-all">
                        See public view
                      </button>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-blue-600 text-white px-4 py-2.5 rounded-full font-bold text-sm hover:bg-blue-700 transition-all"
                      >
                        Profile settings
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Share Link */}
              {!isEditing && (
                <div className="flex justify-end mt-3">
                  <button className="flex items-center gap-1.5 text-sm text-blue-600 font-bold hover:underline">
                    Share <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= TWO COLUMN LAYOUT ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ================= LEFT SIDEBAR ================= */}
          <div className="lg:col-span-1 space-y-6">

            {/* --- PROFILE OVERVIEW CARD --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900">View profile</h3>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Course Badge (LCP Basic Profiling) */}
              {course && (
                <div className="mb-3">
                  <span className="inline-block bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-bold">
                    {course}
                  </span>
                </div>
              )}

              {/* Profile Completeness */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-gray-500 uppercase">Profile Completeness</span>
                  <span className="text-xs font-black text-blue-600">{completeness}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${completeness}%` }}
                  ></div>
                </div>
              </div>

              {/* All Work Link */}
              <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all group">
                <span className="text-sm font-bold text-gray-700">All work</span>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
              </button>

              {/* Stats Row */}
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <p className="text-2xl font-black text-gray-900">{experiences.length}</p>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">Work Experience</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black text-gray-900">{education.length}</p>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">Education</p>
                </div>
              </div>
            </div>

            {/* --- AVAILABILITY CARD --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-gray-900">Availability</h3>
                {isEditing && (
                  <span className="text-gray-400"><Edit2 className="w-4 h-4" /></span>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-700 font-medium">{statusCfg.label}</span>
                </div>
                {(profile.employment_status === 'unemployed' || profile.employment_status === 'student') && (
                  <p className="text-xs text-blue-600 font-bold ml-6">Open to opportunities</p>
                )}
              </div>
            </div>

            {/* --- CONTACT & SOCIAL CARD --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-base font-bold text-gray-900 mb-4">Contact Info</h3>
              <div className="space-y-4">

                {/* Email (always visible) */}
                <div className="flex items-center gap-3">
                  <div className="bg-gray-100 p-2 rounded-full flex-shrink-0">
                    <Mail className="w-4 h-4 text-gray-500" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 truncate">{user?.email}</span>
                </div>

                {/* Phone */}
                {isEditing ? (
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 flex items-center gap-2">
                      <Phone className="w-3 h-3 text-blue-600" /> Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profile.phone || ''}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold transition-all"
                      placeholder="09XX XXX XXXX"
                    />
                  </div>
                ) : profile.phone ? (
                  <div className="flex items-center gap-3">
                    <div className="bg-gray-100 p-2 rounded-full flex-shrink-0">
                      <Phone className="w-4 h-4 text-gray-500" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{profile.phone}</span>
                  </div>
                ) : null}

                {/* LinkedIn Profile URL (User's Specified Styling) */}
                {isEditing ? (
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-400 flex items-center gap-2">
                      <Users className="w-3 h-3 text-blue-600"/> LinkedIn Profile URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/your-profile"
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                      value={profile.linkedin_url || ''}
                      onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
                    />
                    <p className="text-[10px] text-slate-400 italic ml-2">
                      * This allows employers to verify your professional background.
                    </p>
                  </div>
                ) : profile.linkedin_url ? (
                  <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-blue-600 hover:text-blue-700 transition-colors group">
                    <div className="bg-blue-50 p-2 rounded-full flex-shrink-0">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                    </div>
                    <span className="text-sm font-bold group-hover:underline">LinkedIn Profile</span>
                    <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ) : null}

                {/* Portfolio Website */}
                {isEditing ? (
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 flex items-center gap-2">
                      <Globe className="w-3 h-3 text-blue-600" /> Portfolio Website
                    </label>
                    <input
                      type="url"
                      value={profile.portfolio_url || ''}
                      onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                      className="w-full p-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold transition-all"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>
                ) : profile.portfolio_url ? (
                  <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-blue-600 hover:text-blue-700 transition-colors group">
                    <div className="bg-blue-50 p-2 rounded-full flex-shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold group-hover:underline">Portfolio Website</span>
                    <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ) : null}

              </div>
            </div>

            {/* --- SKILLS CARD --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900">Skills</h3>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {isEditing && (
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                    className="flex-1 p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="Add a skill..."
                  />
                  <button
                    onClick={addSkill}
                    className="bg-blue-600 text-white px-3 rounded-xl hover:bg-blue-700 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {profile.skills?.length > 0 ? (
                  profile.skills.map((skill: string, i: number) => (
                    <span key={i} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full text-xs font-bold">
                      {skill}
                      {isEditing && (
                        <button onClick={() => removeSkill(skill)} className="ml-1 text-blue-400 hover:text-red-500 transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-gray-400 italic">No skills added yet.</p>
                )}
              </div>
            </div>

            {/* --- EDUCATION CARD (Sidebar - Upwork Style) --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900">Education</h3>
                <button className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-full transition-all">
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {education.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No education listed yet.</p>
              ) : (
                <div className="space-y-4">
                  {education.map((edu) => (
                    <div key={edu.id} className="flex items-start gap-3">
                      <div className="bg-blue-50 p-2 rounded-xl flex-shrink-0 mt-0.5">
                        <GraduationCap className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-900 leading-tight">{edu.institution}</h4>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {edu.degree}{edu.field_of_study ? `, ${edu.field_of_study}` : ''}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 font-medium">{edu.start_year} - {edu.end_year}</p>
                      </div>
                      {isEditing && (
                        <button className="text-gray-400 hover:text-blue-600 flex-shrink-0 transition-colors">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ================= RIGHT CONTENT (Main Area) ================= */}
          <div className="lg:col-span-2 space-y-6">

            {/* --- HEADLINE & STATUS CARD --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.headline || ''}
                      onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                      className="text-xl font-bold w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="Your professional title (e.g., Full Stack Developer)"
                    />
                  ) : (
                    <h2 className="text-xl font-bold text-gray-900">
                      {profile.headline || <span className="text-gray-400 italic font-normal">Add your professional title</span>}
                    </h2>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  {profile.employment_status && (
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${statusCfg.bg} ${statusCfg.border} ${statusCfg.color}`}>
                      {statusCfg.label}
                    </span>
                  )}
                  {!isEditing && (
                    <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 p-1.5 rounded-full hover:bg-blue-50 transition-all">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* --- ABOUT SECTION --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-black text-gray-900">About</h2>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 p-1.5 rounded-full hover:bg-blue-50 transition-all">
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {isEditing ? (
                <textarea
                  value={profile.about || ''}
                  onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[150px] text-sm leading-relaxed transition-all"
                  placeholder="Write a professional summary about yourself, your skills, and what you're looking for..."
                />
              ) : (
                <div>
                  {profile.about ? (
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{profile.about}</p>
                  ) : (
                    <p className="text-gray-400 italic text-sm">Introduce yourself to the community...</p>
                  )}
                </div>
              )}
            </div>

            {/* --- WORK HISTORY (Upwork Style) --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-black text-gray-900">Work History</h2>
                <button className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-full flex items-center gap-1 font-bold text-sm transition-all">
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Skills Used Summary */}
              {profile.skills?.length > 0 && (
                <div className="mb-6 pb-4 border-b border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Skills used</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((skill: string, i: number) => (
                      <span key={i} className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {experiences.length === 0 ? (
                <p className="text-gray-400 italic text-sm">No work history listed yet.</p>
              ) : (
                <div className="space-y-6">
                  {experiences.map((exp, index) => (
                    <div key={exp.id} className={`relative ${index < experiences.length - 1 ? 'pb-6 border-b border-gray-100' : ''}`}>
                      <div className="flex items-start gap-4">
                        <div className="bg-gray-100 p-2.5 rounded-xl flex-shrink-0 mt-0.5">
                          <Building2 className="w-5 h-5 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base font-bold text-gray-900">{exp.position}</h3>
                              <p className="text-sm text-gray-600 font-medium">{exp.company}</p>
                            </div>
                            {isEditing && (
                              <button className="text-gray-400 hover:text-blue-600 flex-shrink-0 transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-1.5 font-medium">
                            <Calendar className="w-3 h-3" />
                            {new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} -{' '}
                            {exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </p>
                          {exp.description && (
                            <p className="text-sm text-gray-600 mt-3 leading-relaxed">{exp.description}</p>
                          )}
                        </div>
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
