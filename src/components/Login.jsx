import { useState } from 'react';
import { getAuth } from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { setUser, setUserRole } = useAuth();
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth = getAuth();
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      const res = await signInWithEmailAndPassword(auth, email, password);
      if (setUser) setUser(res.user);
      if (setUserRole) setUserRole('user');
      navigate('/');
    } catch (err) {
      setError(err?.message || 'Email sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminUsername === 'tarun' && adminPassword === '2006') {
      if (setUserRole) setUserRole('admin');
      navigate('/admin');
    } else {
      setError('Invalid admin credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-purple-900 p-6">
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="text-white p-8 rounded-lg bg-gradient-to-r from-indigo-700 to-purple-700 shadow-xl">
          <h1 className="text-4xl font-extrabold mb-4">Find your next opportunity</h1>
          <p className="text-indigo-100 mb-6">Connect with top companies, discover roles that match your skills, and apply in one place. Trusted by professionals and hiring teams alike.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-white/10 p-4 rounded">
              <h3 className="font-semibold">Search Thousands</h3>
              <p className="text-sm text-indigo-100">Explore up-to-date openings across industries.</p>
            </div>
            <div className="bg-white/10 p-4 rounded">
              <h3 className="font-semibold">One-click Apply</h3>
              <p className="text-sm text-indigo-100">Save and apply with minimal friction.</p>
            </div>
            <div className="bg-white/10 p-4 rounded">
              <h3 className="font-semibold">Organized Applications</h3>
              <p className="text-sm text-indigo-100">Track status and manage interviews in one place.</p>
            </div>
            <div className="bg-white/10 p-4 rounded">
              <h3 className="font-semibold">Secure</h3>
              <p className="text-sm text-indigo-100">Your data is private and safely stored.</p>
            </div>
          </div>

          {/* Stats removed as requested */}
        </div>

        <div className="bg-white p-8 rounded shadow-md w-full max-w-md mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-center">Welcome back</h2>
          <p className="text-sm text-gray-600 text-center mb-4">Sign in to continue to your dashboard and manage applications.</p>

          <div className="my-4 border-t pt-4">
            <form onSubmit={handleEmailLogin} className="flex flex-col gap-3">
              <label htmlFor="loginEmail" className="text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                id="loginEmail"
                name="loginEmail"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <label htmlFor="loginPassword" className="text-sm font-medium text-gray-700">Password</label>
              <input
                type="password"
                id="loginPassword"
                name="loginPassword"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="border px-3 py-2 rounded"
              />
              <button
                type="submit"
                className="bg-indigo-600 text-white py-2 rounded font-semibold"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </div>

          {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">Don&apos;t have an account? <Link to="/signup" className="text-indigo-600 font-semibold hover:text-indigo-700">Create one</Link></p>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => setShowAdminLogin(!showAdminLogin)}
              className="text-sm text-purple-600 hover:text-purple-700 font-semibold"
            >
              {showAdminLogin ? 'Hide Admin Login' : 'Admin Login'}
            </button>
          </div>

          {showAdminLogin && (
            <div className="mt-6 pt-6 border-t border-gray-300">
              <form onSubmit={handleAdminLogin} className="flex flex-col gap-3">
                <label htmlFor="adminUsername" className="text-sm font-medium text-gray-700">Admin Username</label>
                <input
                  type="text"
                  id="adminUsername"
                  name="adminUsername"
                  placeholder="Admin Username"
                  value={adminUsername}
                  onChange={e => setAdminUsername(e.target.value)}
                  className="border px-3 py-2 rounded"
                />
                <label htmlFor="adminPassword" className="text-sm font-medium text-gray-700">Admin Password</label>
                <input
                  type="password"
                  id="adminPassword"
                  name="adminPassword"
                  placeholder="Admin Password"
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
                  className="border px-3 py-2 rounded"
                />
                <button
                  type="submit"
                  className="bg-green-500 text-white py-2 rounded font-semibold"
                >
                  Login as Admin
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
