// src/pages/alumni/AlumniJobs.tsx
// JOB BOARD FOR ALUMNI - Browse and Apply to Jobs Posted by Admin
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Briefcase, Search, MapPin, Clock, Building2, 
   Heart,  DollarSign, Users, CheckCircle,
   Send, X, ArrowLeft, Sparkles, 
} from 'lucide-react';

// Types
interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Internship';
  salary_range?: string;
  description: string;
  requirements: string[];
  posted_date: string;
  deadline?: string;
  logo?: string;
  is_featured?: boolean;
  applicants?: number;
  posted_by?: string;
}

const AlumniJobs: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterLocation, setFilterLocation] = useState('all');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);

  // Sample jobs data - Replace with Supabase query later
  const [jobs] = useState<Job[]>([
    {
      id: '1',
      title: 'Software Engineer',
      company: 'Tech Solutions Inc.',
      location: 'Makati City',
      type: 'Full-time',
      salary_range: '₱50,000 - ₱80,000',
      description: 'We are looking for a passionate Software Engineer to join our growing team. You will work on cutting-edge projects using modern technologies.',
      requirements: ['3+ years experience in software development', 'Proficient in React, Node.js, or similar', 'Strong problem-solving skills', 'BS in Computer Science or related field'],
      posted_date: '2025-01-28',
      deadline: '2025-02-28',
      is_featured: true,
      applicants: 24,
      posted_by: 'HR Department'
    },
    {
      id: '2',
      title: 'Marketing Manager',
      company: 'Digital Brands PH',
      location: 'BGC, Taguig',
      type: 'Full-time',
      salary_range: '₱60,000 - ₱90,000',
      description: 'Lead our marketing team and drive brand awareness through innovative campaigns and strategies.',
      requirements: ['5+ years marketing experience', 'Experience with digital marketing', 'Leadership skills', 'MBA preferred'],
      posted_date: '2025-01-27',
      deadline: '2025-02-20',
      applicants: 18
    },
    {
      id: '3',
      title: 'Data Analyst',
      company: 'Analytics Corp',
      location: 'Remote',
      type: 'Contract',
      salary_range: '₱40,000 - ₱60,000',
      description: 'Analyze complex datasets and provide actionable insights to drive business decisions.',
      requirements: ['2+ years in data analysis', 'Proficient in SQL, Python', 'Experience with visualization tools', 'Strong analytical skills'],
      posted_date: '2025-01-26',
      applicants: 32
    },
    {
      id: '4',
      title: 'UI/UX Designer',
      company: 'Creative Studio',
      location: 'Ortigas Center',
      type: 'Full-time',
      salary_range: '₱45,000 - ₱70,000',
      description: 'Create beautiful and intuitive user interfaces for web and mobile applications.',
      requirements: ['3+ years UI/UX experience', 'Proficient in Figma, Adobe XD', 'Portfolio required', 'Understanding of user research'],
      posted_date: '2025-01-25',
      is_featured: true,
      applicants: 15
    },
    {
      id: '5',
      title: 'Accountant',
      company: 'Finance Pro Inc.',
      location: 'Quezon City',
      type: 'Full-time',
      salary_range: '₱35,000 - ₱50,000',
      description: 'Handle financial records, prepare reports, and ensure compliance with regulations.',
      requirements: ['CPA license preferred', '2+ years accounting experience', 'Proficient in accounting software', 'Attention to detail'],
      posted_date: '2025-01-24',
      applicants: 28
    },
    {
      id: '6',
      title: 'HR Intern',
      company: 'PeopleFirst Corp',
      location: 'Makati City',
      type: 'Internship',
      salary_range: '₱15,000 - ₱18,000',
      description: 'Gain hands-on experience in human resources operations and recruitment.',
      requirements: ['Currently enrolled or fresh graduate', 'HR or Psychology background', 'Good communication skills', 'Willing to learn'],
      posted_date: '2025-01-23',
      applicants: 45
    }
  ]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Filter jobs
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || job.type === filterType;
    const matchesLocation = filterLocation === 'all' || job.location.includes(filterLocation);
    return matchesSearch && matchesType && matchesLocation;
  });

  // Get unique locations
  const locations = [...new Set(jobs.map(j => j.location))];
  
  // Toggle save job
  const toggleSaveJob = (jobId: string) => {
    setSavedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  // Handle apply
  const handleApply = async () => {
    setApplying(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setApplying(false);
    setShowApplyModal(false);
    alert('Application submitted successfully! The employer will contact you soon.');
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
  };

  // Job type colors
  const typeColors: Record<string, string> = {
    'Full-time': 'bg-emerald-100 text-emerald-700',
    'Part-time': 'bg-blue-100 text-blue-700',
    'Contract': 'bg-amber-100 text-amber-700',
    'Remote': 'bg-purple-100 text-purple-700',
    'Internship': 'bg-pink-100 text-pink-700'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      
      {/* ═══════════════════════════════════════════════════════════════
          HEADER
         ═══════════════════════════════════════════════════════════════ */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Link to="/alumni/dashboard" className="inline-flex items-center gap-2 text-blue-200 hover:text-white mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Briefcase className="w-8 h-8" />
                Job Opportunities
              </h1>
              <p className="text-blue-100 mt-2">Find your next career opportunity from our partner companies</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl">
                <span className="text-2xl font-bold">{jobs.length}</span>
                <span className="text-blue-200 text-sm ml-2">Active Jobs</span>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input 
                type="text"
                placeholder="Search jobs, companies, or keywords..."
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="px-4 py-3 rounded-xl bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
              <option value="Internship">Internship</option>
            </select>
            <select 
              className="px-4 py-3 rounded-xl bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
            >
              <option value="all">All Locations</option>
              {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MAIN CONTENT
         ═══════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Stats Bar */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <span className="text-gray-600">
            Showing <span className="font-bold text-gray-900">{filteredJobs.length}</span> jobs
          </span>
          {savedJobs.length > 0 && (
            <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
              <Heart className="w-4 h-4 fill-current" />
              {savedJobs.length} saved
            </span>
          )}
        </div>

        {/* Job Listings */}
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Jobs List */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-14 h-14 bg-gray-200 rounded-xl"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-100 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : filteredJobs.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-gray-200">
                <Briefcase className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Jobs Found</h3>
                <p className="text-gray-500">Try adjusting your search or filters</p>
              </div>
            ) : (
              filteredJobs.map((job) => (
                <div 
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className={`bg-white rounded-2xl p-5 border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all cursor-pointer group ${
                    selectedJob?.id === job.id ? 'ring-2 ring-blue-500 border-blue-500' : ''
                  } ${job.is_featured ? 'relative overflow-hidden' : ''}`}
                >
                  {job.is_featured && (
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Featured
                    </div>
                  )}
                  
                  <div className="flex gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-7 h-7 text-blue-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {job.title}
                          </h3>
                          <p className="text-gray-600">{job.company}</p>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleSaveJob(job.id); }}
                          className={`p-2 rounded-lg transition-colors ${
                            savedJobs.includes(job.id) 
                              ? 'bg-pink-100 text-pink-600' 
                              : 'bg-gray-100 text-gray-400 hover:bg-pink-50 hover:text-pink-500'
                          }`}
                        >
                          <Heart className={`w-5 h-5 ${savedJobs.includes(job.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-3 mt-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${typeColors[job.type]}`}>
                          {job.type}
                        </span>
                        <span className="text-sm text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {job.location}
                        </span>
                        {job.salary_range && (
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5" />
                            {job.salary_range}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Posted {formatDate(job.posted_date)}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {job.applicants} applicants
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Job Details Sidebar */}
          <div className="lg:col-span-1">
            {selectedJob ? (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden sticky top-6">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{selectedJob.title}</h3>
                      <p className="text-blue-100 text-sm">{selectedJob.company}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-white/20 px-3 py-1 rounded-full text-sm">{selectedJob.type}</span>
                    <span className="bg-white/20 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {selectedJob.location}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 space-y-5">
                  {selectedJob.salary_range && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-500 uppercase mb-1">Salary Range</h4>
                      <p className="font-semibold text-gray-900">{selectedJob.salary_range}</p>
                    </div>
                  )}
                  
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Description</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">{selectedJob.description}</p>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Requirements</h4>
                    <ul className="space-y-2">
                      {selectedJob.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {selectedJob.deadline && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                      <p className="text-xs text-amber-700 font-medium flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Application deadline: {new Date(selectedJob.deadline).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setShowApplyModal(true)}
                      className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Apply Now
                    </button>
                    <button 
                      onClick={() => toggleSaveJob(selectedJob.id)}
                      className={`p-3 rounded-xl transition-colors ${
                        savedJobs.includes(selectedJob.id)
                          ? 'bg-pink-100 text-pink-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-500'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${savedJobs.includes(selectedJob.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center sticky top-6">
                <Briefcase className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1">Select a Job</h3>
                <p className="text-sm text-gray-500">Click on a job listing to see details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          APPLY MODAL
         ═══════════════════════════════════════════════════════════════ */}
      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Apply for Position</h3>
                <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <h4 className="font-semibold text-gray-900">{selectedJob.title}</h4>
                <p className="text-sm text-gray-600">{selectedJob.company}</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cover Letter (Optional)</label>
                  <textarea 
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Tell the employer why you're a great fit for this role..."
                  ></textarea>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4 text-emerald-500 inline mr-2" />
                    Your profile information will be shared with the employer
                  </p>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowApplyModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleApply}
                disabled={applying}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {applying ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Application
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniJobs;