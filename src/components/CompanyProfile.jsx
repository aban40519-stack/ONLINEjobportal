import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { db } from '../firebase.config';
import { collection, getDocs } from 'firebase/firestore';
import JobCard from './JobCard';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function CompanyProfile() {
  const { companyName } = useParams();
  const navigate = useNavigate();
  const [companyJobs, setCompanyJobs] = useState([]);

  useEffect(() => {
    const fetchCompanyJobs = async () => {
      try {
        const qSnapshot = await getDocs(collection(db, 'jobs'));
        const allJobs = qSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        const jobs = allJobs.filter(job => (job.company || '').toLowerCase() === decodeURIComponent(companyName).toLowerCase());
        setCompanyJobs(jobs);
      } catch (err) {
        setCompanyJobs([]);
      }
    };
    fetchCompanyJobs();
  }, [companyName]);

  const companyDisplayName = decodeURIComponent(companyName);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Sidebar />
      <div className="fixed top-0 left-64 right-0 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg z-10">
        <Navbar />
      </div>
      <div className="ml-64 w-full pt-20">
        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Company Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 mb-8 shadow-xl border border-blue-500/50">
            <button 
              onClick={() => navigate('/')}
              className="mb-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition font-medium"
            >
              ← Back to Jobs
            </button>
            <h1 className="text-4xl font-bold text-white mb-2">{companyDisplayName}</h1>
            <p className="text-blue-100 text-lg">
              {companyJobs.length} {companyJobs.length === 1 ? 'job' : 'jobs'} available
            </p>
          </div>

          {/* Company Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-800 rounded-lg p-6 border border-purple-600/50">
              <p className="text-gray-400 text-sm mb-2">Open Positions</p>
              <p className="text-3xl font-bold text-white">{companyJobs.length}</p>
            </div>
            <div className="bg-slate-800 rounded-lg p-6 border border-purple-600/50">
              <p className="text-gray-400 text-sm mb-2">Job Types</p>
              <p className="text-3xl font-bold text-white">
                {new Set(companyJobs.map(j => j.type)).size}
              </p>
            </div>
            <div className="bg-slate-800 rounded-lg p-6 border border-purple-600/50">
              <p className="text-gray-400 text-sm mb-2">Posts</p>
              <p className="text-3xl font-bold text-white">
                {new Set(companyJobs.map(j => j.post)).size}
              </p>
            </div>
          </div>

          {/* Jobs List */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Available Jobs</h2>
            {companyJobs.length > 0 ? (
              <div className="space-y-4">
                {companyJobs.map(job => (
                  <JobCard key={job.id} {...job} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-800 rounded-lg border border-slate-700">
                <p className="text-gray-400 text-xl mb-4">No jobs found for {companyDisplayName}</p>
                <button
                  onClick={() => navigate('/')}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-medium"
                >
                  View All Jobs
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
