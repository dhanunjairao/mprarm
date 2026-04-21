import React, { useEffect, useState } from 'react';
import { AlertCircle, MapPin, Calendar, CheckSquare, Wrench } from 'lucide-react';
import { apiClient } from '../utils/apiClient';

export const AllComplaints = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const data = await apiClient.getReports();
      setReports(data);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    window.addEventListener('storage', fetchReports);
    return () => window.removeEventListener('storage', fetchReports);
  }, []);

  const getStatusBadge = (status) => {
    const map = {
      REPORTED:    'bg-yellow-100 text-yellow-800',
      APPROVED:    'bg-green-100 text-green-800',
      REJECTED:    'bg-red-100 text-red-800',
      ASSIGNED:    'bg-purple-100 text-purple-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      FIXED:       'bg-teal-100 text-teal-800',
      CLOSED:      'bg-surface-200 text-surface-700',
      DELAYED:     'bg-red-200 text-red-900',
    };
    return (
      <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${map[status] || 'bg-surface-100 text-surface-600'}`}>
        {status === 'DELAYED' ? '⚠ DELAYED' : status.replace('_', ' ')}
      </span>
    );
  };

  if (loading) return <div className="p-8 text-center text-surface-500">Loading all complaints...</div>;

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <p className="text-surface-500">Monitoring</p>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">All System Complaints</h1>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="min-w-full divide-y divide-surface-200">
          <thead className="bg-surface-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Reporter</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white/50 divide-y divide-surface-200">
            {reports.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center text-surface-500 text-sm">
                  No complaints found in the system.
                </td>
              </tr>
            ) : (
              reports.map((r) => (
                <tr key={r.id} className="hover:bg-surface-50/50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-surface-900">
                    {r.id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-surface-900 line-clamp-2">{r.description}</div>
                    <div className="flex gap-4 mt-2 text-xs text-surface-500">
                      <div className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {r.location}</div>
                      <div className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(r.createdAt).toLocaleDateString()}</div>
                      <div className="flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {r.severity} Severity</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-surface-500">
                    {r.reportedById || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(r.status)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
