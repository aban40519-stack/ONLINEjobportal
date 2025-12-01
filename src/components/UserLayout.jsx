import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

function UserLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, userRole } = useAuth();
  console.log('DEBUG UserLayout:', { user, userRole });
  if (!user) {
    console.warn('DEBUG: No user found in UserLayout');
  }
  if (!userRole) {
    console.warn('DEBUG: No userRole found in UserLayout');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Sidebar (visible on all sizes) */}
  <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Navbar - fixed at top */}
      <div className="fixed top-0 left-0 right-0 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg z-20">
        <Navbar />
      </div>

      {/* Main content: adjust left margin based on sidebar width */}
      <div className={`${sidebarOpen ? 'md:ml-64' : 'md:ml-20'} w-full pt-24`}> 
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default UserLayout;
