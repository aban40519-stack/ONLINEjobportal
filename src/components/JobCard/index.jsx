import React from 'react';

import PropTypes from 'prop-types';
import dayjs from 'dayjs'
import { db } from '../../firebase.config';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import JobDetailModal from '../JobDetailModal';

function JobCard(props) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isSaved, setIsSaved] = useState(false);
    const [savedJobId, setSavedJobId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const checkIfSaved = async () => {
      if (!user) return;
      
      try {
        const savedJobsRef = collection(db, 'savedJobs');
        const q = query(
          savedJobsRef,
          where('userId', '==', user.uid),
          where('jobTitle', '==', props.title),
          where('company', '==', props.company)
        );
        const snapshot = await getDocs(q);
        
        if (!snapshot.empty) {
          setIsSaved(true);
          setSavedJobId(snapshot.docs[0].id);
        } else {
          setIsSaved(false);
          setSavedJobId(null);
        }
      } catch (error) {
        console.error('Error checking saved status:', error);
      }
    };

    React.useEffect(() => {
      checkIfSaved();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, props.title, props.company]);

    const handleSaveJob = async () => {
      if (!user) {
        alert('Please login to save jobs');
        return;
      }

      try {
        if (isSaved && savedJobId) {
          // Remove from saved
          await deleteDoc(doc(db, 'savedJobs', savedJobId));
          setIsSaved(false);
          setSavedJobId(null);
        } else {
          // Add to saved
          const savedJobsRef = collection(db, 'savedJobs');
          const docRef = await addDoc(savedJobsRef, {
            userId: user.uid,
            jobTitle: props.title,
            company: props.company,
            title: props.title,
            type: props.type,
            experience: props.experience,
            post: props.post,
            skills: props.skills,
            jobLink: props.job_link,
            postedOn: props.postedOn,
            savedAt: new Date(),
          });
          setSavedJobId(docRef.id);
          setIsSaved(true);
        }
      } catch (error) {
        console.error('Error saving job:', error);
      }
    };

    // const skills = ["Javascript", "React", "Nodejs"];
    const date1 = dayjs(Date.now());
    const diffInDays = date1.diff(props.postedOn,'day');
    
    const jobData = {
      id: props.id,
      title: props.title,
      company: props.company,
      type: props.type,
      experience: props.experience,
      post: props.post,
      skills: props.skills,
      postedOn: props.postedOn,
      description: props.description || `We are looking for a ${props.title} at ${props.company}. This is a ${props.type} position requiring ${props.experience} experience. Required skills: ${props.skills.join(', ')}`,
      requirements: props.skills,
      salary: props.salary
    };

  const handleShareJob = async () => {
    const jobUrl = `${window.location.origin}?job=${props.id}`;
    const shareText = `Check out this ${props.type} job: ${props.title} at ${props.company}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: props.title,
          text: shareText,
          url: jobUrl,
        });
      } catch (err) {
        console.log('Share failed:', err);
      }
    } else {
      // Fallback: Copy to clipboard
      const fullText = `${shareText}\n\n${jobUrl}`;
      navigator.clipboard.writeText(fullText).then(() => {
        alert('Job link copied to clipboard!');
      }).catch(() => {
        // Final fallback: mailto
        const mailtoLink = `mailto:?subject=${encodeURIComponent(props.title)}&body=${encodeURIComponent(shareText + '\n\n' + jobUrl)}`;
        window.location.href = mailtoLink;
      });
    }
  };

  return (
  <div className='w-full'>
    <div className='flex justify-between items-center px-4 sm:px-6 md:px-8 py-4 sm:py-6 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg border border-purple-500/30 shadow-xl hover:shadow-2xl hover:border-purple-500/60 hover:from-slate-700 hover:to-slate-600 transition-all duration-300'>
            <div className='flex flex-col items-start gap-3 flex-1 cursor-pointer' onClick={() => setIsModalOpen(true)}>
                <h1 className='text-lg font-bold text-white hover:text-purple-300 transition'>{props.title} - 
                  <span 
                    className='hover:underline cursor-pointer text-blue-300'
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/company/${encodeURIComponent(props.company)}`);
                    }}
                  >
                    {props.company}
                  </span>
                </h1>
                <p className='text-gray-300 text-sm'>{props.type} &#x2022; {props.experience} &#x2022; {props.post}</p>
                <div className='flex items-center gap-2 flex-wrap'>
                    {props.skills.map((skill,i) => (
                        <p key={i} className='text-purple-300 py-1 px-3 rounded-full border border-purple-500/50 text-xs font-medium'>{skill}</p>
                    ))}
                </div>
            </div>
            <div className='flex items-center gap-3 ml-4 md:ml-6'>
                <p className='text-gray-400 text-sm whitespace-nowrap hidden sm:block'>Posted {diffInDays > 1? `${diffInDays} days`: `${diffInDays} day`} ago</p>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className='bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-3 sm:px-6 py-2 rounded-lg font-semibold transition-all shadow-lg'
                >
                  View
                </button>
                <button
                  onClick={handleSaveJob}
                  className={`px-3 sm:px-6 py-2 rounded-lg font-semibold transition-all shadow-lg text-white ${isSaved ? 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600' : 'bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-700 hover:to-yellow-600'}`}
                >
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={handleShareJob}
                  className='bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white px-3 sm:px-6 py-2 rounded-lg font-semibold transition-all shadow-lg'
                  title="Share this job"
                >
                  Share
                </button>
            </div>
        </div>
        
        <JobDetailModal job={jobData} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}

JobCard.propTypes = {
  id: PropTypes.string,
  postedOn: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]).isRequired,
  title: PropTypes.string.isRequired,
  company: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  experience: PropTypes.string.isRequired,
  post: PropTypes.string.isRequired,
  skills: PropTypes.arrayOf(PropTypes.string).isRequired,
  job_link: PropTypes.string.isRequired,
  description: PropTypes.string,
  salary: PropTypes.string
};

export default JobCard