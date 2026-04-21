import React, { useEffect, useState } from 'react';
import { PlusCircle, MapPin, Calendar, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';
import { useAuth } from '../context/AuthContext';

export const CitizenDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const data = await apiClient.getReports(user.id);
      setComplaints(data);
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
    switch(status) {
      case 'REPORTED':    return <span className="inline-flex items-center rounded-md bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-yellow-800 ring-1 ring-inset ring-yellow-400/30">Reported</span>;
      case 'APPROVED':   return <span className="inline-flex items-center rounded-md bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 ring-1 ring-inset ring-green-400/30">Approved</span>;
      case 'ASSIGNED':   return <span className="inline-flex items-center rounded-md bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700 ring-1 ring-inset ring-purple-400/30">Assigned</span>;
      case 'IN_PROGRESS': return <span className="inline-flex items-center rounded-md bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-400/30">In Progress</span>;
      case 'FIXED':      return <span className="inline-flex items-center rounded-md bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-400/30">Fixed ✓</span>;
      case 'CLOSED':     return <span className="inline-flex items-center rounded-md bg-surface-200 px-2.5 py-1 text-xs font-semibold text-surface-700 ring-1 ring-inset ring-surface-400/30">Closed</span>;
      case 'REJECTED':   return <span className="inline-flex items-center rounded-md bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-400/30">Rejected</span>;
      default: return null;
    }
  };

  const getSeverityColor = (severity) => {
    if (severity === 'High') return 'text-red-500';
    if (severity === 'Medium') return 'text-orange-500';
    return 'text-yellow-500';
  };

  if (loading) return <div className="p-8 text-center text-surface-500">Loading your reports...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <p className="text-surface-500">Overview</p>
          <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Your Dashboard</h1>
        </div>
        <Link to="/dashboard/report" className="btn-primary gap-2">
          <PlusCircle className="w-5 h-5" />
          Report Pothole
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-surface-500 font-medium text-sm">Total Reports</h3>
          <p className="text-4xl font-bold text-surface-900 mt-2">{complaints.length}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-yellow-500">
          <h3 className="text-surface-500 font-medium text-sm">Pending Approval</h3>
          <p className="text-4xl font-bold text-surface-900 mt-2">{complaints.filter(c => c.status === 'REPORTED').length}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-green-500">
          <h3 className="text-surface-500 font-medium text-sm">Fixed / Closed</h3>
          <p className="text-4xl font-bold text-surface-900 mt-2">{complaints.filter(c => c.status === 'FIXED' || c.status === 'CLOSED').length}</p>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Your Recent Reports</h2>
        <div className="glass-card overflow-hidden">
          <ul className="divide-y divide-surface-200">
            {complaints.length === 0 ? (
              <li className="p-8 text-center text-surface-500">You haven't reported any potholes yet.</li>
            ) : complaints.map((item) => (
              <li key={item.id} className="p-6 hover:bg-surface-300/30 transition-colors">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-lg text-surface-900">{item.id}</span>
                      {getStatusBadge(item.status)}
                    </div>
                    <p className="text-surface-900 my-2">{item.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-surface-500 mt-2">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" /> {item.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" /> {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <AlertTriangle className={`w-4 h-4 ${getSeverityColor(item.severity)}`} />
                        Severity: {item.severity}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
