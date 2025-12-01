import Header from "./Header";
import SearchBar from "./SearchBar";
import JobCard from "./JobCard";

import { useState, useEffect } from 'react';
import { db } from '../firebase.config';
import { collection, getDocs } from 'firebase/firestore';

function Home() {
  const [filterPost, setFilterPost] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTitle, setSearchTitle] = useState('');

  // Fetch jobs from Firestore
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const querySnapshot = await getDocs(collection(db, 'jobs'));
        let jobsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Remove organization lookup: show company from job.company if present
        jobsData = jobsData.map(job => ({
          ...job,
          company: job.company || 'Unknown',
        }));
        setJobs(jobsData);
      } catch (err) {
        setError('Failed to fetch jobs.');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  // Called by SearchBar with criteria { title, post, experience, type }
  const fetchJobsCustom = async (criteria = {}) => {
    // Update local filter state so UI reflects the search
    if (typeof criteria.title !== 'undefined') {
      setSearchTitle(criteria.title || '');
    }
    if (typeof criteria.post !== 'undefined') {
      setFilterPost(criteria.post || 'all');
    }
    if (typeof criteria.type !== 'undefined') {
      setFilterType(criteria.type || 'all');
    }
    if (typeof criteria.experience !== 'undefined') {
      setSortBy((prev) => prev); // keep sort unchanged; store experience in filter state instead
      // We don't have a dedicated experience filter state exposed; reuse filterType if needed
      // For now, no-op for experience beyond updating filters via setFilterPost/type above
    }
    // return a resolved promise so SearchBar's await works
    return Promise.resolve();
  };

  // Filter and sort jobs
  let filteredJobs = jobs.filter(job => {
    const postMatch = filterPost === 'all' || job.post === filterPost;
    const typeMatch = filterType === 'all' || job.type === filterType;
    const title = ((job.title || '') + ' ' + (job.company || '') + ' ' + ((job.skills && job.skills.join(' ')) || '')).toLowerCase();
    const titleMatch = !searchTitle || title.includes((searchTitle || '').toLowerCase());
    return postMatch && typeMatch && titleMatch;
  });

  // Sort jobs
  if (sortBy === 'newest') {
    filteredJobs = [...filteredJobs].sort((a, b) => new Date(b.postedOn) - new Date(a.postedOn));
  } else if (sortBy === 'oldest') {
    filteredJobs = [...filteredJobs].sort((a, b) => new Date(a.postedOn) - new Date(b.postedOn));
  } else if (sortBy === 'high-salary') {
    filteredJobs = [...filteredJobs].sort((a, b) => {
      const aVal = parseInt(a.salary?.replace(/\D/g, '') || '0');
      const bVal = parseInt(b.salary?.replace(/\D/g, '') || '0');
      return bVal - aVal;
    });
  } else if (sortBy === 'low-salary') {
    filteredJobs = [...filteredJobs].sort((a, b) => {
      const aVal = parseInt(a.salary?.replace(/\D/g, '') || '0');
      const bVal = parseInt(b.salary?.replace(/\D/g, '') || '0');
      return aVal - bVal;
    });
  }

  const uniquePosts = [...new Set(jobs.map(job => job.post))];
  const uniqueTypes = [...new Set(jobs.map(job => job.type))];

  const renderJobs = () => {
    if (loading) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">Loading jobs...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-12">
          <p className="text-red-400 text-lg">{error}</p>
        </div>
      );
    }

    if (filteredJobs.length > 0) {
      return filteredJobs.map((job) => (
        <JobCard key={job.id} {...job} />
      ));
    }

    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">No jobs match your filters. Try adjusting your search.</p>
      </div>
    );
  };

  // Prepare titles for SearchBar suggestions
  const jobTitles = [...new Set(jobs.map(j => j.title).filter(Boolean))];

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
  <Header />
  <SearchBar fetchJobsCustom={fetchJobsCustom} jobTitles={jobTitles} />

  {/* Centered wrapper to align with search bar */}
  <div className="max-w-4xl mx-auto w-full">

  {/* Filter and Sort Controls */}
  <div className="bg-slate-800 rounded-lg p-4 sm:p-6 mb-6 border border-purple-600">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Post Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Post</label>
              <select
                value={filterPost}
                onChange={(e) => setFilterPost(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="all">All Posts</option>
                {uniquePosts.map(post => (
                  <option key={post} value={post}>{post}</option>
                ))}
              </select>
            </div>

            {/* Job Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Job Type</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="all">All Types</option>
                {uniqueTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-purple-500 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="high-salary">Highest Salary</option>
                <option value="low-salary">Lowest Salary</option>
              </select>
            </div>

            {/* Reset Filters Button */}
            <div className="flex items-end">
              <button
                onClick={() => {
                  setFilterPost('all');
                  setFilterType('all');
                  setSortBy('newest');
                }}
                className="w-full px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition font-medium"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-400">
            Showing {filteredJobs.length} of {jobs.length} jobs
          </div>
        </div>

        <div className="mb-8">
          <button className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-4 sm:px-6 py-2 rounded font-semibold transition-all shadow-lg" onClick={() => window.location.href = '/profile'}>Edit Profile</button>
        </div>

        {/* Job List */}
        <div className="space-y-4">
          {renderJobs()}
        </div>

        </div>
      </div>
    </div>
  );
}

export default Home;
