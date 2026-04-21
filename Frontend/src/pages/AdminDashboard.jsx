import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
import { apiClient } from '../utils/apiClient';
import { useAuth } from '../context/AuthContext';

export const AdminDashboard = () => {
  const { users } = useAuth();
  const [reports, setReports] = useState([]);
  const [delayedOrders, setDelayedOrders] = useState([]);

  const loadData = async () => {
    const data = await apiClient.getReports();
    setReports(data);
    const delayed = await apiClient.getDelayedWorkOrders();
    setDelayedOrders(delayed);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const pendingUsers  = users.filter(u => u.status === 'PENDING' || !u.isApproved);
  const fixedReports  = reports.filter(r => r.status === 'FIXED');
  const closedReports = reports.filter(r => r.status === 'CLOSED');

  const handleClose = async (id) => {
    try {
      await apiClient.closeReport(id);
      loadData();
    } catch(err) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <p className="text-surface-500">Stage 7 — Monitoring</p>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Admin Dashboard</h1>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 rounded-xl text-blue-600"><Users className="w-5 h-5" /></div>
            <div>
              <p className="text-surface-500 text-xs">Total Users</p>
              <p className="text-2xl font-bold text-surface-900">{users.length}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-yellow-100 rounded-xl text-yellow-600"><AlertTriangle className="w-5 h-5" /></div>
            <div>
              <p className="text-surface-500 text-xs">Total Reports</p>
              <p className="text-2xl font-bold text-surface-900">{reports.length}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-100 rounded-xl text-green-600"><CheckCircle className="w-5 h-5" /></div>
            <div>
              <p className="text-surface-500 text-xs">Closed Cases</p>
              <p className="text-2xl font-bold text-surface-900">{closedReports.length}</p>
            </div>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-100 rounded-xl text-red-600"><Clock className="w-5 h-5" /></div>
            <div>
              <p className="text-surface-500 text-xs">SLA Breached</p>
              <p className="text-2xl font-bold text-red-600">{delayedOrders.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* STAGE 5: Verify & Close FIXED reports */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-600" /> Stage 5 — Verify & Close Repairs
        </h2>
        <div className="glass-card overflow-hidden">
          <table className="min-w-full divide-y divide-surface-200">
            <thead className="bg-surface-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Report ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Fixed At</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-surface-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {fixedReports.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-6 text-center text-surface-500 text-sm">No repairs awaiting closure.</td></tr>
              ) : fixedReports.map(r => (
                <tr key={r.id} className="hover:bg-surface-50/50">
                  <td className="px-6 py-4 font-semibold text-surface-900 text-sm">{r.id}</td>
                  <td className="px-6 py-4 text-sm text-surface-600">{r.location}</td>
                  <td className="px-6 py-4 text-xs text-surface-500">{r.fixedAt ? new Date(r.fixedAt).toLocaleString() : '—'}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleClose(r.id)} className="btn-primary text-xs py-1.5 px-4 bg-green-700 hover:bg-green-800">
                      ✅ Verify & Close
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* STAGE 6: SLA Delayed Orders */}
      {delayedOrders.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" /> ⚠ SLA Breached Work Orders
          </h2>
          <div className="glass-card overflow-hidden border-l-4 border-red-500">
            <table className="min-w-full divide-y divide-surface-200">
              <thead className="bg-red-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-red-500 uppercase">Work Order</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-red-500 uppercase">Report</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-red-500 uppercase">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-red-500 uppercase">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200">
                {delayedOrders.map(o => (
                  <tr key={o.id} className="bg-red-50/50">
                    <td className="px-6 py-4 font-semibold text-red-700 text-sm">{o.id}</td>
                    <td className="px-6 py-4 text-sm text-surface-600">{o.reportId}</td>
                    <td className="px-6 py-4 text-xs text-surface-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-xs text-red-600 font-semibold">{new Date(o.deadline).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending Staff Approvals Summary */}
      {pendingUsers.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Pending Staff Approvals</h2>
          <div className="glass-card p-4">
            <p className="text-surface-600 text-sm">
              <span className="font-bold text-surface-900">{pendingUsers.length}</span> staff member(s) are awaiting approval.
              {' '}<a href="/dashboard/users" className="text-primary-600 hover:underline font-medium">Go to User Management →</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
