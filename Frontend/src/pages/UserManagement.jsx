import React, { useState } from 'react';
import { UserPlus, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const UserManagement = () => {
  const { users, approveUser, rejectUser, addUserAsAdmin } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'ADMIN',
    password: 'password123'
  });
  
  const handleAddUser = (e) => {
    e.preventDefault();
    try {
      addUserAsAdmin(formData);
      setFormData({ name: '', email: '', role: 'ADMIN', password: 'password123' });
      alert("User successfully added and approved!");
    } catch(err) {
      alert("Error: " + err.message);
    }
  };

  const pendingUsers = users.filter(u => u.status === 'PENDING' || !u.isApproved);
  const activeUsers = users.filter(u => u.status !== 'PENDING' && u.isApproved);

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <p className="text-surface-500">Admin Control</p>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">User Management</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Pending Users Table */}
        <div className="lg:col-span-2 space-y-6">
          
          <div>
            <h2 className="text-xl font-semibold mb-4">Pending User Approvals</h2>
            <div className="glass-card overflow-hidden">
              <table className="min-w-full divide-y divide-surface-200">
                <thead className="bg-surface-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-surface-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-surface-500/30 divide-y divide-surface-200">
                  {pendingUsers.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-4 text-center text-surface-500">
                        No pending approvals
                      </td>
                    </tr>
                  ) : (
                    pendingUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold">
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-surface-900">{u.name}</div>
                              <div className="text-sm text-surface-500">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {u.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => approveUser(u.id)} className="btn-primary py-1 px-3 text-xs bg-green-600 border-none shadow-none text-white hover:bg-green-700">
                              Approve
                            </button>
                            <button onClick={() => rejectUser(u.id)} className="btn-secondary py-1 px-3 text-xs text-red-600 border-red-200 ring-red-200 hover:bg-red-50 hover:text-red-700">
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Active Directory</h2>
            <div className="glass-card overflow-hidden">
              <table className="min-w-full divide-y divide-surface-200">
                <thead className="bg-surface-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Role</th>
                  </tr>
                </thead>
                <tbody className="bg-surface-500/30 divide-y divide-surface-200">
                  {activeUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-surface-900">{u.name}</div>
                        <div className="text-sm text-surface-500">{u.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-surface-200 text-surface-800">
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Instantly Add Approved User feature */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-semibold mb-4">Add Approved User</h2>
          <div className="glass-card p-6">
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="label-text">Name</label>
                <input required type="text" className="input-field py-2 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Full Name" />
              </div>
              <div>
                <label className="label-text">Email</label>
                <input required type="email" className="input-field py-2 text-sm" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="admin@example.com" />
              </div>
              <div>
                <label className="label-text">Role</label>
                <select className="input-field py-2 text-sm" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                  <option value="ADMIN">Admin</option>
                  <option value="CITIZEN">Citizen</option>
                  <option value="MUNICIPAL_OFFICER">Municipal Officer</option>
                  <option value="SUPERVISOR">Supervisor</option>
                  <option value="ENGINEER">Engineer</option>
                </select>
              </div>
              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-4 text-sm">
                <UserPlus className="w-4 h-4" /> Add User
              </button>
              <p className="text-xs text-surface-500 mt-2 text-center">
                Users added here bypass the approval queue. Default password is 'password123'.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
