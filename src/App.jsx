import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import SignUp from './components/SignUp';
import Home from './components/Home';
import SavedJobs from './components/SavedJobs';
import Applications from './components/Applications';
import CompanyProfile from './components/CompanyProfile';
import UserProfile from './components/UserProfile';
import AdminDashboard from './components/AdminDashboard';
import Settings from './components/Settings';
import UserLayout from './components/UserLayout';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import PropTypes from 'prop-types';

function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-gray-300">Loading...</div>
    </div>
  );
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

RequireAuth.propTypes = {
  children: PropTypes.node.isRequired,
};

function RequireAdmin({ children }) {
  const { userRole, loading } = useAuth();
  if (loading) return <Loading />;
  if (userRole !== 'admin') return <Navigate to="/" replace />;
  return children;
}

RequireAdmin.propTypes = {
  children: PropTypes.node.isRequired,
};

function AuthRedirect({ children }) {
  // If a logged-in user visits /login or /signup, redirect them to home
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (user) return <Navigate to="/" replace />;
  return children;
}

AuthRedirect.propTypes = {
  children: PropTypes.node.isRequired,
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<AuthRedirect><Login /></AuthRedirect>} />
          <Route path="/signup" element={<AuthRedirect><SignUp /></AuthRedirect>} />

          {/* Admin route */}
          <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />

          {/* Protected user routes (wrapped by UserLayout) */}
          <Route path="/" element={<RequireAuth><UserLayout /></RequireAuth>}>
            <Route index element={<Home />} />
            <Route path="saved-jobs" element={<SavedJobs />} />
            <Route path="applications" element={<Applications />} />
            <Route path="company/:companyName" element={<CompanyProfile />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="profile/edit" element={<UserProfile />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Fallback - redirect unknown routes to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;