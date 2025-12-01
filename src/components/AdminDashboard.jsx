import { useState, useEffect } from 'react';
import { db } from '../firebase.config';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import Sidebar from './Sidebar';

function AdminDashboard() {
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [form, setForm] = useState({
    title: '',
    company: '',
    type: '',
    experience: '',
    post: '',
    skills: '',
    job_link: '',
  });
  const [message, setMessage] = useState('');
  const [editId, setEditId] = useState(null);

  const fetchJobs = async () => {
    const jobsCol = collection(db, 'jobs');
    const jobsSnapshot = await getDocs(jobsCol);
    const jobsList = jobsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setJobs(jobsList);
  };

  const fetchUsers = async () => {
    const usersCol = collection(db, 'users');
    const usersSnapshot = await getDocs(usersCol);
    const usersList = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setUsers(usersList);
  };

  const fetchApplications = async () => {
    const applicationsCol = collection(db, 'applications');
    const applicationsSnapshot = await getDocs(applicationsCol);
    const applicationsList = applicationsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setApplications(applicationsList);
  };

  useEffect(() => {
    fetchJobs();
    fetchUsers();
    fetchApplications();
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editId) {
        await updateDoc(doc(db, 'jobs', editId), {
          ...form,
          skills: form.skills.split(',').map(s => s.trim()),
        });
        setMessage('Job updated!');
      } else {
        await addDoc(collection(db, 'jobs'), {
          ...form,
          skills: form.skills.split(',').map(s => s.trim()),
          postedOn: new Date(),
        });
        setMessage('Job posted!');
      }
      setForm({ title: '', company: '', type: '', experience: '', post: '', skills: '', job_link: '' });
      setEditId(null);
      fetchJobs();
    } catch (err) {
      setMessage('Error posting/updating job.');
    }
  };

  const handleDelete = async id => {
    await deleteDoc(doc(db, 'jobs', id));
    fetchJobs();
  };

  const handleDeleteUser = async id => {
    await deleteDoc(doc(db, 'users', id));
    fetchUsers();
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Sidebar />
      <div className="fixed top-0 left-64 right-0 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg z-10 flex items-center justify-between px-6">
        <div className="text-2xl font-bold text-white">ADMIN DASHBOARD</div>
        <div className="flex gap-4">
          <button onClick={() => setActiveTab('home')} className={`px-4 py-2 rounded font-semibold transition-all ${activeTab === 'home' ? 'bg-white text-purple-600' : 'text-white hover:bg-purple-500'}`}>Home</button>
          <button onClick={() => setActiveTab('jobs')} className={`px-4 py-2 rounded font-semibold transition-all ${activeTab === 'jobs' ? 'bg-white text-purple-600' : 'text-white hover:bg-purple-500'}`}>Jobs</button>
          <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded font-semibold transition-all ${activeTab === 'users' ? 'bg-white text-purple-600' : 'text-white hover:bg-purple-500'}`}>Users</button>
          <button onClick={() => setActiveTab('applications')} className={`px-4 py-2 rounded font-semibold transition-all ${activeTab === 'applications' ? 'bg-white text-purple-600' : 'text-white hover:bg-purple-500'}`}>Applications</button>
          <button onClick={() => setActiveTab('analytics')} className={`px-4 py-2 rounded font-semibold transition-all ${activeTab === 'analytics' ? 'bg-white text-purple-600' : 'text-white hover:bg-purple-500'}`}>Analytics</button>
        </div>
      </div>

      <div className="ml-64 w-full pt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Tabs */}
          {/* Home Tab */}
          {activeTab === 'home' && (
            <div>
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                {/* Total Jobs Card */}
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 shadow-lg border border-blue-500/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium mb-1">Total Jobs</p>
                      <p className="text-4xl font-bold text-white">{jobs.length}</p>
                    </div>
                    <div className="text-5xl opacity-20">💼</div>
                  </div>
                  <p className="text-blue-100 text-xs mt-3">Active job postings</p>
                </div>

                {/* Total Users Card */}
                <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 shadow-lg border border-green-500/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium mb-1">Total Users</p>
                      <p className="text-4xl font-bold text-white">{users.length}</p>
                    </div>
                    <div className="text-5xl opacity-20">👥</div>
                  </div>
                  <p className="text-green-100 text-xs mt-3">Registered users</p>
                </div>

                {/* Total Applications Card */}
                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 shadow-lg border border-purple-500/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium mb-1">Applications</p>
                      <p className="text-4xl font-bold text-white">{applications.length}</p>
                    </div>
                    <div className="text-5xl opacity-20">📝</div>
                  </div>
                  <p className="text-purple-100 text-xs mt-3">Total applications received</p>
                </div>

                {/* Pending Applications Card */}
                <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-lg p-6 shadow-lg border border-orange-500/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium mb-1">Pending</p>
                      <p className="text-4xl font-bold text-white">{applications.filter(app => app.status === 'pending').length}</p>
                    </div>
                    <div className="text-5xl opacity-20">⏳</div>
                  </div>
                  <p className="text-orange-100 text-xs mt-3">Awaiting review</p>
                </div>
              </div>
            </div>
          )}

          {/* Jobs Tab */}
          {activeTab === 'jobs' && (
            <div>
              <div className="mb-8 p-8 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg shadow-xl border border-purple-500/30">
                <h2 className="text-2xl font-bold text-white mb-6">{editId ? 'Edit Job' : 'Post a New Job'}</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input name="title" value={form.title} onChange={handleChange} placeholder="Job Title" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500" />
                  <input name="company" value={form.company} onChange={handleChange} placeholder="Company" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500" />
                  <input name="type" value={form.type} onChange={handleChange} placeholder="Type (Full Time, Part Time, etc.)" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500" />
                  <input name="experience" value={form.experience} onChange={handleChange} placeholder="Experience" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500" />
                  <input name="post" value={form.post} onChange={handleChange} placeholder="Post (Junior, Senior, etc.)" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500" />
                  <input name="skills" value={form.skills} onChange={handleChange} placeholder="Skills (comma separated)" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500" />
                  <input name="job_link" value={form.job_link} onChange={handleChange} placeholder="Job Link" className="border border-purple-500/50 bg-slate-700 text-white px-4 py-2 rounded focus:outline-none focus:border-purple-500 md:col-span-2" />
                  <button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white py-2 rounded font-semibold md:col-span-2 transition-all shadow-lg">{editId ? 'Update Job' : 'Post Job'}</button>
                </form>
                {message && <p className="mt-4 text-center text-green-400 font-semibold">{message}</p>}
              </div>

              <div className="p-8 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg shadow-xl border border-purple-500/30">
                <h2 className="text-xl font-bold text-white mb-6">Existing Jobs ({jobs.length})</h2>
                <div className="space-y-3">
                  {jobs.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No jobs posted yet</p>
                  ) : (
                    jobs.map(job => (
                      <div key={job.id} className="flex justify-between items-center bg-slate-700 border border-purple-500/30 rounded-lg p-4 hover:border-purple-500/60 transition-all">
                        <div className="flex-1">
                          <p className="font-semibold text-white">{job.title} at {job.company}</p>
                          <p className="text-sm text-gray-300">{job.post} • {job.type}</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-700 hover:to-yellow-600 text-white px-4 py-2 rounded font-semibold transition-all" onClick={() => {
                            setEditId(job.id);
                            setForm({
                              title: job.title || '',
                              company: job.company || '',
                              type: job.type || '',
                              experience: job.experience || '',
                              post: job.post || '',
                              skills: job.skills ? job.skills.join(', ') : '',
                              job_link: job.job_link || '',
                            });
                          }}>Edit</button>
                          <button className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-4 py-2 rounded font-semibold transition-all" onClick={() => handleDelete(job.id)}>Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="p-8 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg shadow-xl border border-purple-500/30">
              <h2 className="text-2xl font-bold text-white mb-6">Registered Users ({users.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-purple-500/50">
                    <tr className="text-left">
                      <th className="px-4 py-3 text-white font-semibold">Full Name</th>
                      <th className="px-4 py-3 text-white font-semibold">Email</th>
                      <th className="px-4 py-3 text-white font-semibold">Join Date</th>
                      <th className="px-4 py-3 text-white font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-500/20">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-4 py-8 text-center text-gray-400">No users registered yet</td>
                      </tr>
                    ) : (
                      users.map(user => (
                        <tr key={user.id} className="hover:bg-slate-600/50 transition-colors">
                          <td className="px-4 py-3 text-white">{user.fullName || 'N/A'}</td>
                          <td className="px-4 py-3 text-gray-300">{user.email}</td>
                          <td className="px-4 py-3 text-gray-300">{user.createdAt ? new Date(user.createdAt.toDate()).toLocaleDateString() : 'N/A'}</td>
                          <td className="px-4 py-3">
                            <button className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-4 py-1 rounded text-sm font-semibold transition-all" onClick={() => handleDeleteUser(user.id)}>Remove</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Applications Tab */}
          {activeTab === 'applications' && (
            <div className="p-8 bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg shadow-xl border border-purple-500/30">
              <h2 className="text-2xl font-bold text-white mb-6">All Applications ({applications.length})</h2>
              <div className="space-y-3">
                {applications.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No applications yet</p>
                ) : (
                  applications.map(app => (
                    <div key={app.id} className="bg-slate-700 border border-purple-500/30 rounded-lg p-4 hover:border-purple-500/60 transition-all">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Job Title</p>
                          <p className="font-semibold text-white">{app.jobTitle}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Company</p>
                          <p className="text-white">{app.company}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Applied On</p>
                          <p className="text-white">{new Date(app.appliedOn).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Status</p>
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            app.status === 'pending' ? 'bg-yellow-600/50 text-yellow-200' :
                            app.status === 'reviewed' ? 'bg-blue-600/50 text-blue-200' :
                            app.status === 'accepted' ? 'bg-green-600/50 text-green-200' :
                            'bg-red-600/50 text-red-200'
                          }`}>
                            {app.status}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <select 
                            defaultValue={app.status}
                            onChange={(e) => {
                              updateDoc(doc(db, 'applications', app.id), { status: e.target.value });
                              fetchApplications();
                            }}
                            className="px-2 py-1 bg-slate-600 text-white text-sm rounded border border-slate-500 focus:border-purple-500 focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                      </div>
                      {app.coverLetter && (
                        <div className="mt-3 p-2 bg-slate-600 rounded text-sm text-gray-300 border-l-2 border-purple-500">
                          <p className="font-semibold text-gray-200 mb-1">Cover Letter:</p>
                          <p className="truncate">{app.coverLetter}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              {/* Top Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Job Distribution by Type */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg p-6 border border-purple-500/30">
                  <h3 className="text-xl font-bold text-white mb-6">Jobs by Type</h3>
                  <div className="space-y-3">
                    {jobs.reduce((acc, job) => {
                      const existing = acc.find(item => item.type === job.type);
                      if (existing) {
                        existing.count++;
                      } else {
                        acc.push({ type: job.type, count: 1 });
                      }
                      return acc;
                    }, []).map((item, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between mb-1">
                          <span className="text-gray-300">{item.type}</span>
                          <span className="text-white font-semibold">{item.count}</span>
                        </div>
                        <div className="bg-slate-600 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-blue-400 h-full transition-all"
                            style={{ width: `${(item.count / jobs.length) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Applications Distribution by Status */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg p-6 border border-purple-500/30">
                  <h3 className="text-xl font-bold text-white mb-6">Applications by Status</h3>
                  <div className="space-y-3">
                    {[
                      { status: 'pending', label: 'Pending', color: 'from-yellow-500 to-yellow-400' },
                      { status: 'reviewed', label: 'Reviewed', color: 'from-blue-500 to-blue-400' },
                      { status: 'accepted', label: 'Accepted', color: 'from-green-500 to-green-400' },
                      { status: 'rejected', label: 'Rejected', color: 'from-red-500 to-red-400' }
                    ].map((item, idx) => {
                      const count = applications.filter(app => app.status === item.status).length;
                      return (
                        <div key={idx}>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-300">{item.label}</span>
                            <span className="text-white font-semibold">{count}</span>
                          </div>
                          <div className="bg-slate-600 rounded-full h-2 overflow-hidden">
                            <div 
                              className={`bg-gradient-to-r ${item.color} h-full transition-all`}
                              style={{ width: `${applications.length > 0 ? (count / applications.length) * 100 : 0}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Top Posts */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg p-6 border border-purple-500/30">
                <h3 className="text-xl font-bold text-white mb-6">Jobs by Post</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {jobs.reduce((acc, job) => {
                    const existing = acc.find(item => item.post === job.post);
                    if (existing) {
                      existing.count++;
                    } else {
                      acc.push({ post: job.post, count: 1 });
                    }
                    return acc;
                  }, []).map((item, idx) => (
                    <div key={idx} className="bg-slate-700 rounded-lg p-4 border border-slate-600">
                      <p className="text-gray-300 text-sm mb-2">{item.post}</p>
                      <p className="text-3xl font-bold text-blue-400">{item.count}</p>
                      <p className="text-gray-500 text-xs mt-1">jobs</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg p-6 shadow-lg border border-purple-500/50">
                  <p className="text-purple-100 text-sm mb-2">Avg Applications per Job</p>
                  <p className="text-4xl font-bold text-white">
                    {jobs.length > 0 ? (applications.length / jobs.length).toFixed(1) : 0}
                  </p>
                </div>
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-lg p-6 shadow-lg border border-indigo-500/50">
                  <p className="text-indigo-100 text-sm mb-2">Acceptance Rate</p>
                  <p className="text-4xl font-bold text-white">
                    {applications.length > 0 
                      ? ((applications.filter(a => a.status === 'accepted').length / applications.length) * 100).toFixed(1) 
                      : 0}%
                  </p>
                </div>
                <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 rounded-lg p-6 shadow-lg border border-cyan-500/50">
                  <p className="text-cyan-100 text-sm mb-2">Users Registered</p>
                  <p className="text-4xl font-bold text-white">{users.length}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
