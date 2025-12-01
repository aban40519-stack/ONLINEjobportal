import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase.config';
import { useAuth } from '../contexts/AuthContext';
import dayjs from 'dayjs';

export default function Applications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchApplications = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const q = query(
        collection(db, 'applications'),
        where('userId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const applicationsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort by appliedOn date, newest first
      applicationsData.sort((a, b) => new Date(b.appliedOn) - new Date(a.appliedOn));
      setApplications(applicationsData);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchApplications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleWithdrawApplication = async (applicationId) => {
    if (!confirm('Are you sure you want to withdraw this application?')) return;
    
    try {
      await deleteDoc(doc(db, 'applications', applicationId));
      setApplications(applications.filter(app => app.id !== applicationId));
    } catch (error) {
      console.error('Error withdrawing application:', error);
    }
  };

  const filteredApplications = filterStatus === 'all' 
    ? applications 
    : applications.filter(app => app.status === filterStatus);

  const getStatusBadgeColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-600 text-yellow-100';
      case 'accepted': return 'bg-green-600 text-green-100';
      case 'rejected': return 'bg-red-600 text-red-100';
      case 'reviewed': return 'bg-blue-600 text-blue-100';
      default: return 'bg-gray-600 text-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 justify-center items-center">
        <p className="text-gray-300 text-xl">Loading applications...</p>
      </div>
    );
  }

  return (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold text-white mb-8">My Applications</h1>

          {/* Filter Controls */}
          <div className="bg-slate-800 rounded-lg p-4 mb-6 border border-purple-600">
            <label className="text-sm font-medium text-gray-300 mr-4">Filter by Status:</label>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-purple-500 focus:outline-none"
            >
              <option value="all">All Applications</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Applications List */}
          {filteredApplications.length > 0 ? (
            <div className="space-y-4">
              {filteredApplications.map(app => (
                <div key={app.id} className="flex justify-between items-center px-4 sm:px-6 md:px-8 py-4 sm:py-6 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg border border-purple-500/30 shadow-xl hover:shadow-2xl hover:border-purple-500/60 hover:from-slate-700 hover:to-slate-600 transition-all duration-300">
                  <div className="flex flex-col items-start gap-3 flex-1">
                    <h3 className="text-lg font-bold text-white mb-1">{app.jobTitle} - <span className="text-blue-300">{app.company}</span></h3>
                    <p className="text-gray-300 text-sm">Applied: {dayjs(app.appliedOn).format('MMM DD, YYYY')}{app.appliedOn !== app.updatedOn ? ` • Updated: ${dayjs(app.updatedOn).format('MMM DD, YYYY')}` : ''}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {app.skills && Array.isArray(app.skills) && app.skills.map((skill, i) => (
                        <span key={i} className="text-purple-300 py-1 px-3 rounded-full border border-purple-500/50 text-xs font-medium">{skill}</span>
                      ))}
                    </div>
                    {app.coverLetter && (
                      <div className="mt-2 p-3 bg-slate-700 rounded-lg border-l-4 border-purple-500">
                        <span className="text-gray-300 font-semibold">Cover Letter:</span>
                        <span className="text-gray-400 ml-2">{app.coverLetter}</span>
                      </div>
                    )}
                    {app.qualifications && (
                      <div className="mt-2 p-3 bg-slate-700 rounded-lg border-l-4 border-purple-500">
                        <span className="text-gray-300 font-semibold">Qualifications:</span>
                        <span className="text-gray-400 ml-2">{app.qualifications}</span>
                      </div>
                    )}
                    {app.requirements && (
                      <div className="mt-2 p-3 bg-slate-700 rounded-lg border-l-4 border-purple-500">
                        <span className="text-gray-300 font-semibold">Requirements:</span>
                        <span className="text-gray-400 ml-2">{app.requirements}</span>
                      </div>
                    )}
                    {app.adminNotes && (
                      <div className="mt-2 p-3 bg-blue-900 rounded-lg border-l-4 border-blue-500">
                        <span className="text-blue-300 font-semibold">Admin Notes:</span>
                        <span className="text-blue-200 ml-2">{app.adminNotes}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 ml-6">
                    <span className={`px-4 py-2 rounded-full font-semibold text-sm ${getStatusBadgeColor(app.status)}`}>{app.status.charAt(0).toUpperCase() + app.status.slice(1)}</span>
                    <button
                      onClick={() => handleWithdrawApplication(app.id)}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-medium"
                    >
                      Withdraw Application
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-800 rounded-lg border border-slate-700">
              <p className="text-gray-400 text-xl mb-4">
                {filterStatus === 'all' 
                  ? "You haven't applied for any jobs yet." 
                  : `No applications with status: ${filterStatus}`}
              </p>
              <a href="/" className="inline-block px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-medium">
                Browse Jobs
              </a>
            </div>
          )}
    </div>
  );
}
