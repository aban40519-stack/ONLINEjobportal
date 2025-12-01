import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import PropTypes from 'prop-types';

function Sidebar({ isOpen = true, setIsOpen = () => {} }) {
  const navigate = useNavigate();
  const { user, logout, userRole } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  // Sidebar is fixed and visible on all screen sizes (restored original behavior)
  const baseClass = `fixed left-0 top-0 h-full bg-indigo-700 text-white transition-all duration-300 shadow-lg ${isOpen ? 'w-64' : 'w-20'}`;
  return (
    <div className={baseClass}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-indigo-600">
        {isOpen && <h1 className="text-xl font-bold">Menu</h1>}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="hover:bg-indigo-600 p-2 rounded"
        >
          {isOpen ? '←' : '→'}
        </button>
      </div>

      {/* User Profile Section */}
      {user && (
        <div className={`p-4 border-b border-indigo-600 ${!isOpen && 'text-center'}`}>
          <div className="w-12 h-12 mx-auto bg-indigo-500 rounded-full flex items-center justify-center mb-2">
            <span className="text-xl font-bold">
              {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
            </span>
          </div>
          {isOpen && (
            <>
              <p className="font-semibold text-sm truncate">{user.displayName || 'User'}</p>
              <p className="text-xs text-indigo-200 truncate">{user.email}</p>
            </>
          )}
        </div>
      )}

      {/* Navigation Items */}
      <nav className="mt-6 space-y-2 px-2">
        {userRole === 'user' && (
          <div>
            <button onClick={() => handleNavigation('/')} className="w-full flex items-center gap-3 p-3 rounded hover:bg-indigo-600 transition-colors" title="Home">
              <span className="text-xl">🏠</span>
              {isOpen && <span>Home Page</span>}
            </button>
            <button onClick={() => handleNavigation('/profile')} className="w-full flex items-center gap-3 p-3 rounded hover:bg-indigo-600 transition-colors" title="Profile">
              <span className="text-xl">👤</span>
              {isOpen && <span>Your Profile</span>}
            </button>
            <button onClick={() => handleNavigation('/saved-jobs')} className="w-full flex items-center gap-3 p-3 rounded hover:bg-indigo-600 transition-colors" title="Saved Jobs">
              <span className="text-xl">❤️</span>
              {isOpen && <span>Saved</span>}
            </button>
            <button onClick={() => handleNavigation('/applications')} className="w-full flex items-center gap-3 p-3 rounded hover:bg-indigo-600 transition-colors" title="My Applications">
              <span className="text-xl">📋</span>
              {isOpen && <span>My Applications</span>}
            </button>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 bg-red-600 hover:bg-red-700 rounded transition-colors" title="Logout">
              <span className="text-xl">🚪</span>
              {isOpen && <span>Logout</span>}
            </button>
          </div>
        )}
        {userRole === 'admin' && (
          <div>
            <button onClick={() => handleNavigation('/')} className="w-full flex items-center gap-3 p-3 rounded hover:bg-indigo-600 transition-colors" title="Home">
              <span className="text-xl">🏠</span>
              {isOpen && <span>Home Page</span>}
            </button>
            <button onClick={() => handleNavigation('/admin')} className="w-full flex items-center gap-3 p-3 rounded hover:bg-indigo-600 transition-colors" title="Admin Home">
              <span className="text-xl">🛡️</span>
              {isOpen && <span>Admin Home Page</span>}
            </button>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 bg-red-600 hover:bg-red-700 rounded transition-colors" title="Logout">
              <span className="text-xl">🚪</span>
              {isOpen && <span>Logout</span>}
            </button>
          </div>
        )}
        {/* Organization role removed; no organization-specific links */}
      </nav>
    </div>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool,
  setIsOpen: PropTypes.func,
};

export default Sidebar;
