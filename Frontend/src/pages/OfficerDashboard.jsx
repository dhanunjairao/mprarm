import React, { useEffect, useState } from 'react';
import { Filter, Check, X, MapPin, AlertTriangle } from 'lucide-react';
import { apiClient } from '../utils/apiClient';

export const OfficerDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const data = await apiClient.getReports();
      // Officer only acts when status = REPORTED
      setComplaints(data.filter(r => r.status === 'REPORTED'));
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

  const handleApprove = async (id) => {
    await apiClient.approveReport(id);
    fetchReports(); // Refresh local list
  };

  const handleReject = async (id) => {
    await apiClient.rejectReport(id);
    fetchReports(); // Refresh local list
  };

  const getSeverityColor = (severity) => {
    if (severity === 'High') return 'bg-red-500/20 text-red-400';
    if (severity === 'Medium') return 'bg-orange-500/20 text-orange-400';
    return 'bg-yellow-500/20 text-yellow-400';
  };

  if (loading) return <div className="p-8 text-center text-surface-500">Loading complaints...</div>;

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <p className="text-surface-500">Overview</p>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Officer Dashboard</h1>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-surface-900">Review Complaints ({complaints.length})</h2>
        <button className="btn-secondary gap-2">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {complaints.length === 0 && <p className="col-span-3 text-surface-500 py-8">No pending reports to review.</p>}
        {complaints.map(c => (
          <div key={c.id} className="glass-card overflow-hidden flex flex-col">
            {c.imageUrl && <img src={c.imageUrl} alt="Pothole" className="h-48 w-full object-cover" />}
            {!c.imageUrl && <div className="h-32 w-full bg-surface-300 flex items-center justify-center text-surface-500">No Image</div>}
            
            <div className="p-4 flex-1">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold text-lg">{c.id}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getSeverityColor(c.severity)}`}>
                  {c.severity}
                </span>
              </div>
              <p className="text-sm mt-2 font-medium text-surface-900">{c.description}</p>
              <div className="space-y-2 mt-4 text-sm text-surface-500">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {c.location}</div>
                <div className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Reported on {new Date(c.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
            <div className="p-4 border-t border-surface-300 bg-surface-100 flex gap-3">
              <button onClick={() => handleApprove(c.id)} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-1">
                <Check className="w-4 h-4" /> Approve
              </button>
              <button onClick={() => handleReject(c.id)} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-1">
                <X className="w-4 h-4" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
