import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { 
  BookOpen, GraduationCap, UserCheck, Check, Lock, Eye, EyeOff, LogOut,
  CheckCircle2, AlertTriangle, X, Shield // Added Shield for Privacy Modal
} from 'lucide-react';

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isGoogleUser, setIsGoogleUser] = useState(false);

  // Password States
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Checkbox & Modal State
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false); // NEW: Modal State
  
  // Toast State
  const [toast, setToast] = useState<{ show: boolean; type: 'success' | 'error' | 'warning'; title: string; message: string } | null>(null);

  const showToast = (type: 'success' | 'error' | 'warning', title: string, message: string) => {
    setToast({ show: true, type, title, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Form Data
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    suffix: '',
    course: '',
    batchYear: '',
    studentId: '',
    adviserName: '',
    section: '',
  });

  // 1. Check Session & Load User Data
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login'); 
      } else {
        setUser(user);
        
        const provider = user.app_metadata.provider;
        setIsGoogleUser(provider === 'google');

        const fullName = user.user_metadata.full_name || '';
        const nameParts = fullName.split(' ');
        
        setFormData(prev => ({
          ...prev,
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
        }));
      }
    };
    getUser();
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/'); 
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // --- VALIDATION ---
    if (!formData.course) {
        showToast('error', 'Missing Field', 'Please select your Course.');
        return;
    }
    if (!formData.batchYear) {
        showToast('error', 'Missing Field', 'Please select your Year Graduated.');
        return;
    }
    if (!formData.adviserName || !formData.section) {
        showToast('error', 'Verification Missing', 'Adviser and Section are required for verification.');
        return;
    }
    if (!agreedToPrivacy) {
        showToast('warning', 'Privacy Policy', 'You must agree to the Data Privacy Act.');
        return;
    }

    if (isGoogleUser) {
      if (!newPassword) {
        showToast('error', 'Password Required', 'Please create a password for manual login.');
        return;
      }
      if (newPassword.length < 6) {
        showToast('error', 'Weak Password', 'Password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        showToast('error', 'Mismatch', 'Passwords do not match.');
        return;
      }
    }

    setLoading(true);

    try {
      // 1. UPDATE PASSWORD (If Google User)
      if (isGoogleUser && newPassword) {
        const { error: passError } = await supabase.auth.updateUser({ password: newPassword });
        if (passError) throw passError;
      }

      // 2. SAVE PROFILE
      const combinedVerification = `Adviser: ${formData.adviserName} | Section: ${formData.section}`;

      const profileData = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        middle_name: formData.middleName || null,
        suffix: formData.suffix || null,
        batch_year: formData.batchYear,
        course: formData.course,
        student_id: formData.studentId ? parseInt(formData.studentId) : null,
        verification_answer: combinedVerification, 
        role: 'alumni',
        status: 'pending_approval',
        updated_at: new Date()
      };

      const { error } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('id', user.id);

      if (error) throw error;
      
      showToast('success', 'Profile Completed', 'Redirecting to status page...');
      
      setTimeout(() => {
          navigate('/pending-approval');
      }, 1500);

    } catch (error: any) {
      console.error("Onboarding Error:", error);
      showToast('error', 'System Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null; 

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      
      {/* Toast Notification */}
      {toast && toast.show && (
        <div className={`fixed top-6 right-6 z-50 flex items-start gap-3 px-4 py-3 rounded-xl shadow-2xl border animate-in slide-in-from-right duration-300 max-w-sm w-full bg-white ${
          toast.type === 'success' ? 'border-green-500' : 
          toast.type === 'warning' ? 'border-yellow-500' : 
          'border-red-500'
        }`}>
          <div className={`mt-0.5 ${toast.type === 'success' ? 'text-green-600' : toast.type === 'warning' ? 'text-yellow-600' : 'text-red-600'}`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : toast.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </div>
          <div>
            <h4 className={`text-sm font-bold ${toast.type === 'success' ? 'text-green-800' : toast.type === 'warning' ? 'text-yellow-800' : 'text-red-800'}`}>{toast.title}</h4>
            <p className="text-xs text-gray-600 mt-1">{toast.message}</p>
          </div>
        </div>
      )}

      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col relative z-10">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-6 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
             <img src="/images/Linker College Of The Philippines.png" alt="Logo" className="w-8 h-8" />
             <span className="font-bold text-sm tracking-wide">Finalize Profile</span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1 text-xs hover:text-blue-200">
             <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. NAME FIELDS */}
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">First Name</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full p-3 border rounded-lg" required />
               </div>
               <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Last Name</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full p-3 border rounded-lg" required />
               </div>
               <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Middle Name</label>
                  <input type="text" name="middleName" value={formData.middleName} onChange={handleChange} className="w-full p-3 border rounded-lg" placeholder="Optional" />
               </div>
               <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Suffix</label>
                  <input type="text" name="suffix" value={formData.suffix} onChange={handleChange} className="w-full p-3 border rounded-lg" placeholder="e.g. Jr" />
               </div>
            </div>

            {/* 2. ACADEMIC INFO */}
            <div className="grid md:grid-cols-2 gap-4">
               <div>
                 <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                   <GraduationCap className="w-4 h-4" /> Course <span className="text-red-500">*</span>
                 </label>
                 <select name="course" value={formData.course} onChange={handleChange} required className="w-full p-3 border rounded-lg bg-white">
                    <option value="">Select Course</option>
                    <option value="BSIT">BS Information Technology</option>
                    <option value="BSCS">BS Computer Science</option>
                    <option value="BSBA">BS Business Administration</option>
                    <option value="BSED">Bachelor of Secondary Education</option>
                 </select>
               </div>

               <div>
                 <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                   <BookOpen className="w-4 h-4" /> Year Graduated <span className="text-red-500">*</span>
                 </label>
                  <select name="batchYear" value={formData.batchYear} onChange={handleChange} required className="w-full p-3 border rounded-lg bg-white">
                      <option value="">Select Year</option>
                      {Array.from({length: 30}, (_, i) => (
                        <option key={i} value={2025 - i}>{2025 - i}</option>
                      ))}
                  </select>
               </div>
            </div>

            {/* 3. VERIFICATION */}
            <div>
               <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2 mb-2">
                 <UserCheck className="w-4 h-4" /> Verification Details <span className="text-red-500">*</span>
               </label>
               <div className="grid grid-cols-2 gap-4">
                 <input type="text" name="adviserName" placeholder="Thesis Adviser" value={formData.adviserName} onChange={handleChange} required className="w-full p-3 border rounded-lg" />
                 <input type="text" name="section" placeholder="Section (e.g. 4101)" value={formData.section} onChange={handleChange} required className="w-full p-3 border rounded-lg" />
               </div>
               <div className="mt-2">
                 <input type="number" name="studentId" placeholder="Student ID (Optional)" value={formData.studentId} onChange={handleChange} className="w-full p-3 border rounded-lg" />
               </div>
            </div>

            {/* 4. SET PASSWORD (ONLY FOR GOOGLE USERS) */}
            {isGoogleUser && (
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <h3 className="text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Create Login Password
                </h3>
                <p className="text-xs text-blue-700 mb-3">
                  Create a password so you can perform manual login in the future if needed.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                   <div className="relative">
                     <input 
                       type={showPassword ? "text" : "password"} 
                       placeholder="New Password" 
                       value={newPassword}
                       onChange={(e) => setNewPassword(e.target.value)}
                       className="w-full p-3 border rounded-lg bg-white"
                     />
                   </div>
                   <div className="relative">
                     <input 
                       type={showPassword ? "text" : "password"} 
                       placeholder="Confirm Password" 
                       value={confirmNewPassword}
                       onChange={(e) => setConfirmNewPassword(e.target.value)}
                       className="w-full p-3 border rounded-lg bg-white"
                     />
                     <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-gray-400">
                       {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                     </button>
                   </div>
                </div>
              </div>
            )}

            {/* 5. PRIVACY SECTION WITH MODAL TRIGGER */}
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border">
               <input 
                  type="checkbox" 
                  id="dpaCheck"
                  checked={agreedToPrivacy}
                  onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                  className="mt-1 w-5 h-5 text-blue-600 rounded cursor-pointer"
               />
               <label htmlFor="dpaCheck" className="text-xs text-gray-600 select-none">
                  I agree to the collection of my data in compliance with the{' '}
                  <button 
                    type="button" 
                    onClick={() => setShowPrivacyModal(true)} 
                    className="text-blue-600 font-bold hover:underline"
                  >
                    Data Privacy Act
                  </button>.
               </label>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-900 text-white py-4 rounded-xl font-bold hover:bg-blue-800 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/25 transform hover:-translate-y-0.5"
            >
              {loading ? <><CheckCircle2 className="w-5 h-5 animate-spin"/> Saving...</> : <><Check className="w-5 h-5" /> Complete Registration</>}
            </button>
            
          </form>
        </div>
      </div>

      {/* --- DATA PRIVACY MODAL (SAME AS REGISTER.TSX) --- */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-2 text-blue-900">
                <Shield className="w-6 h-6" />
                <h3 className="text-xl font-bold">Data Privacy Act</h3>
              </div>
              <button onClick={() => setShowPrivacyModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto text-sm text-gray-600 leading-relaxed space-y-4">
              <p>
                <strong>Republic Act No. 10173</strong>, also known as the Data Privacy Act of 2012, protects individuals from unauthorized processing of personal information.
              </p>
              <p>
                By submitting this form, you consent to the collection, generation, use, processing, storage, and retention of your personal data by <strong>Linker College of the Philippines</strong> for the purpose of:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Alumni record verification and validation.</li>
                <li>Communication regarding alumni events and career opportunities.</li>
                <li>Statistical analysis and tracer studies.</li>
              </ul>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
              <button 
                type="button"
                onClick={() => {
                  setAgreedToPrivacy(true);
                  setShowPrivacyModal(false);
                }}
                className="w-full bg-blue-900 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors"
              >
                I Understand & Agree
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Onboarding;