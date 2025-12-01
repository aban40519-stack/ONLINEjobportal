import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { db } from '../firebase.config';
import { doc, setDoc } from 'firebase/firestore';
import PropTypes from 'prop-types';

function UserProfile({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isEdit = location.pathname === '/profile/edit';
  const [name, setName] = useState('');
  const [skills, setSkills] = useState('');
  const [info, setInfo] = useState('');
  const [message, setMessage] = useState('');

  // Simulate fetching user profile data (replace with real fetch if needed)
  useEffect(() => {
    if (user) {
      // Optionally fetch user profile from Firestore here
      setName(user.name || user.displayName || '');
      setSkills(user.skills || '');
      setInfo(user.info || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setMessage('User not logged in.');
      return;
    }
    try {
      await setDoc(doc(db, 'users', user.uid), {
        name,
        email: user.email,
        skills,
        info,
      });
      setMessage('Profile saved!');
    } catch (err) {
      setMessage('Error saving profile.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">User Profile</h2>
        {isEdit ? (
          <>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <input
                type="text"
                placeholder="Skills (comma separated)"
                value={skills}
                onChange={e => setSkills(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <textarea
                placeholder="Info (about you)"
                value={info}
                onChange={e => setInfo(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <button type="submit" className="bg-blue-500 text-white py-2 rounded font-semibold">Save Profile</button>
            </form>
            <button
              className="mt-4 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded font-semibold w-full"
              onClick={() => navigate('/profile')}
            >
              ← Back to Profile
            </button>
            {message && <p className="mt-4 text-center text-green-600">{message}</p>}
          </>
        ) : (
          <>
            <div className="mb-4">
              <div className="font-semibold">Name:</div>
              <div>{name || 'N/A'}</div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Email:</div>
              <div>{user?.email || 'N/A'}</div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Skills:</div>
              <div>{skills || 'N/A'}</div>
            </div>

            <div className="mb-4">
              <div className="font-semibold">Info:</div>
              <div>{info || 'N/A'}</div>
            </div>
            <button
              className="bg-blue-500 text-white py-2 rounded font-semibold w-full"
              onClick={() => navigate('/profile/edit')}
            >
              Edit Profile
            </button>
          </>
        )}
      </div>
    </div>
  );
}

UserProfile.propTypes = {
  user: PropTypes.shape({
    uid: PropTypes.string,
    displayName: PropTypes.string,
    email: PropTypes.string,
    name: PropTypes.string,
    skills: PropTypes.string,
    info: PropTypes.string,
  }),
};

export default UserProfile;
