import { useState } from 'react';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase.config';

export default function JobDetailModal({ job, isOpen, onClose }) {
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [skills, setSkills] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [requirements, setRequirements] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !job) return null;

  const handleSaveJob = async () => {
    if (!user) {
      alert('Please login to save jobs');
      return;
    }

    try {
      const savedJobsRef = collection(db, 'savedJobs');
      const q = query(
        savedJobsRef,
        where('userId', '==', user.uid),
        where('jobId', '==', job.id)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        await addDoc(savedJobsRef, {
          userId: user.uid,
          jobId: job.id,
          jobTitle: job.title,
          company: job.company,
          postedOn: job.postedOn,
          savedOn: new Date().toISOString()
        });
        setIsSaved(true);
      } else {
        await deleteDoc(doc(db, 'savedJobs', querySnapshot.docs[0].id));
        setIsSaved(false);
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  const handleApplyJob = async (e) => {
    e.preventDefault();
    
    if (!user) {
      alert('Please login to apply for jobs');
      return;
    }

    if (!coverLetter.trim()) {
      alert('Please write a cover letter');
      return;
    }
    if (!skills.trim()) {
      alert('Please enter your skills');
      return;
    }
    if (!qualifications.trim()) {
      alert('Please enter your qualifications');
      return;
    }
    if (!requirements.trim()) {
      alert('Please enter your requirements');
      return;
    }

    try {
      setIsSubmitting(true);
      const applicationsRef = collection(db, 'applications');
      // Check if already applied
      const q = query(
        applicationsRef,
        where('userId', '==', user.uid),
        where('jobId', '==', job.id)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        alert('You have already applied for this job');
        setIsSubmitting(false);
        return;
      }

      await addDoc(applicationsRef, {
        userId: user.uid,
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        coverLetter: coverLetter,
        skills,
        qualifications,
        requirements,
        appliedOn: new Date().toISOString(),
        updatedOn: new Date().toISOString(),
        status: 'pending'
      });

      alert('Application submitted successfully!');
      setCoverLetter('');
      setSkills('');
      setQualifications('');
      setRequirements('');
      setShowApplicationForm(false);
    } catch (error) {
      console.error('Error applying for job:', error);
      alert('Error submitting application');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
  {/* Modal */}
  <div className="bg-slate-800 rounded-lg max-w-xl sm:max-w-2xl w-full mx-4 max-h-[80vh] sm:max-h-96 overflow-y-auto border border-purple-600 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
  <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 p-4 sm:p-6 flex justify-between items-start border-b border-purple-500">
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-white mb-2">{job.title}</h2>
            <p className="text-xl text-gray-200">{job.company}</p>
          </div>
          <button
            onClick={onClose}
            className="text-2xl text-white hover:text-gray-300 transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
  <div className="p-4 sm:p-6 space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4 bg-slate-700 p-4 rounded-lg">
            <div>
              <p className="text-gray-400 text-sm">Post</p>
              <p className="text-white font-semibold">{job.post}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Job Type</p>
              <p className="text-white font-semibold">{job.type}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Salary</p>
              <p className="text-white font-semibold">{job.salary || 'Competitive'}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Posted</p>
              <p className="text-white font-semibold">{dayjs(job.postedOn).format('MMM DD, YYYY')}</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Job Description</h3>
            <p className="text-gray-300 leading-relaxed">{job.description}</p>
          </div>

          {/* Requirements */}
          {job.requirements && (
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Requirements</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-1">
                {Array.isArray(job.requirements) 
                  ? job.requirements.map((req, idx) => <li key={idx}>{req}</li>)
                  : <li>{job.requirements}</li>
                }
              </ul>
            </div>
          )}

          {/* Application Form */}
          {showApplicationForm ? (
            <form onSubmit={handleApplyJob} className="bg-slate-700 p-4 rounded-lg space-y-4 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Cover Letter</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Tell us why you're interested in this position..."
                  className="w-full px-4 py-2 bg-slate-600 text-white border border-slate-500 rounded-lg focus:border-purple-500 focus:outline-none resize-none"
                  rows="4"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Your Skills</label>
                <input
                  type="text"
                  value={skills}
                  onChange={e => setSkills(e.target.value)}
                  placeholder="E.g. React, Node.js, Python"
                  className="w-full px-4 py-2 bg-slate-600 text-white border border-slate-500 rounded-lg focus:border-purple-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Your Qualifications</label>
                <input
                  type="text"
                  value={qualifications}
                  onChange={e => setQualifications(e.target.value)}
                  placeholder="E.g. B.Tech, M.Sc, Diploma"
                  className="w-full px-4 py-2 bg-slate-600 text-white border border-slate-500 rounded-lg focus:border-purple-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Your Requirements</label>
                <input
                  type="text"
                  value={requirements}
                  onChange={e => setRequirements(e.target.value)}
                  placeholder="E.g. Remote work, flexible hours, etc."
                  className="w-full px-4 py-2 bg-slate-600 text-white border border-slate-500 rounded-lg focus:border-purple-500 focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowApplicationForm(false);
                    setCoverLetter('');
                    setSkills('');
                    setQualifications('');
                    setRequirements('');
                  }}
                  className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-slate-700 p-4 sm:p-6 border-t border-slate-600 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleSaveJob}
            className={`flex-1 px-4 py-2 rounded-lg transition font-medium ${
              isSaved
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-slate-600 hover:bg-slate-500 text-white'
            }`}
          >
            {isSaved ? '❤️ Saved' : '🤍 Save Job'}
          </button>
          <button
            onClick={() => setShowApplicationForm(true)}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium"
          >
            Apply Now
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

JobDetailModal.propTypes = {
  job: PropTypes.shape({
    id: PropTypes.string,
    title: PropTypes.string,
    post: PropTypes.string,
    company: PropTypes.string,
    location: PropTypes.string,
    type: PropTypes.string,
    salary: PropTypes.string,
    postedOn: PropTypes.string,
    description: PropTypes.string,
    requirements: PropTypes.oneOfType([PropTypes.array, PropTypes.string])
  }),
  isOpen: PropTypes.bool,
  onClose: PropTypes.func
};
