import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase.config';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import dayjs from 'dayjs';

function SavedJobs() {
  const { user } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSavedJobs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const savedJobsRef = collection(db, 'savedJobs');
      const q = query(savedJobsRef, where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const jobs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSavedJobs(jobs);
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeSavedJob = async (jobId) => {
    try {
      await deleteDoc(doc(db, 'savedJobs', jobId));
      setSavedJobs(savedJobs.filter(job => job.id !== jobId));
    } catch (error) {
      console.error('Error removing saved job:', error);
    }
  };

  const date1 = dayjs(Date.now());

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading saved jobs...</div>
      ) : savedJobs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg mb-4">No saved jobs yet</p>
          <p className="text-gray-500">Start saving jobs to view them later!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {savedJobs.map(job => {
            const diffInDays = date1.diff(job.postedOn, 'day');
            return (
              <div key={job.id} className="flex justify-between items-center px-8 py-6 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg border border-purple-500/30 shadow-xl hover:shadow-2xl hover:border-purple-500/60 hover:from-slate-700 hover:to-slate-600 transition-all duration-300">
                <div className="flex flex-col items-start gap-3 flex-1">
                  <h1 className="text-lg font-bold text-white">{job.title} - {job.company}</h1>
                  <p className="text-gray-300 text-sm">{job.type} &#x2022; {job.experience} &#x2022; {job.post}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {job.skills && job.skills.map((skill, i) => (
                      <p key={i} className="text-purple-300 py-1 px-3 rounded-full border border-purple-500/50 text-xs font-medium">{skill}</p>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-6 ml-6">
                  <p className="text-gray-400 text-sm whitespace-nowrap">Posted {diffInDays > 1 ? `${diffInDays} days` : `${diffInDays} day`} ago</p>
                  <a href={job.jobLink} target="_blank" rel="noopener noreferrer">
                    <button className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-6 py-2 rounded-lg font-semibold transition-all shadow-lg">Apply</button>
                  </a>
                  <button
                    onClick={() => removeSavedJob(job.id)}
                    className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-6 py-2 rounded-lg font-semibold transition-all shadow-lg"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SavedJobs;
