import React, { useEffect, useState } from 'react';
import { Wrench, Calendar as Cal, MapPin, CheckCircle } from 'lucide-react';
import { apiClient } from '../utils/apiClient';
import { useAuth } from '../context/AuthContext';

export const SupervisorDashboard = () => {
  const { users } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Track assignments being made in rows
  const [assignments, setAssignments] = useState({});

  const engineers = users.filter(u => u.role === 'ENGINEER' && (u.isApproved || u.status === 'APPROVED'));

  const fetchApprovedReports = async () => {
    try {
      const data = await apiClient.getReports();
      setReports(data.filter(r => r.status === 'APPROVED'));
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedReports();
    window.addEventListener('storage', fetchApprovedReports);
    return () => window.removeEventListener('storage', fetchApprovedReports);
  }, []);

  const handleAssignmentChange = (reportId, field, value) => {
    setAssignments(prev => ({
      ...prev,
      [reportId]: {
        ...prev[reportId],
        [field]: value
      }
    }));
  };

  const handleAssign = async (reportId) => {
    const data = assignments[reportId];
    if (!data || !data.engineerId || !data.deadline) {
      alert("Please select an Engineer and a Deadline.");
      return;
    }

    try {
      await apiClient.createWorkOrder({
        reportId,
        engineerId: data.engineerId,
        deadline: data.deadline,
      });
      alert("Work Order assigned successfully!");
      fetchApprovedReports(); // Will refresh and remove this report from the pool (since it's now ASSIGNED)
    } catch(err) {
      alert("Error assigning work order.");
    }
  };

  if (loading) return <div className="p-8 text-center text-surface-500">Loading assignments...</div>;

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <p className="text-surface-500">Overview</p>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Supervisor Dashboard</h1>
      </div>

      <h2 className="text-xl font-semibold mb-4">Assign Work Orders</h2>
      <div className="glass-card overflow-hidden">
        <table className="min-w-full divide-y divide-surface-200">
          <thead className="bg-surface-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Report ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Details</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Assign Engineer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase">Target Date</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-surface-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="bg-surface-500/30 divide-y divide-surface-300 gap-2">
            {reports.length === 0 && (
              <tr><td colSpan="5" className="p-6 text-center text-surface-500">No approved reports await assignment.</td></tr>
            )}
            {reports.map((r) => (
              <tr key={r.id}>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-surface-900">{r.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-surface-900 flex items-center gap-1"><MapPin className="w-3 h-3"/> {r.location}</div>
                  <div className="text-xs text-red-500 mt-1">{r.severity} Severity</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select 
                    className="input-field !py-2 !text-sm"
                    value={assignments[r.id]?.engineerId || ''}
                    onChange={(e) => handleAssignmentChange(r.id, 'engineerId', e.target.value)}
                  >
                    <option value="">Select Engineer...</option>
                    {engineers.map(eng => <option key={eng.id} value={eng.id}>{eng.name}</option>)}
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <input 
                    type="date" 
                    className="input-field !py-2 !text-sm" 
                    min={new Date().toISOString().split('T')[0]}
                    value={assignments[r.id]?.deadline || ''}
                    onChange={(e) => handleAssignmentChange(r.id, 'deadline', e.target.value)}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <button 
                    onClick={() => handleAssign(r.id)}
                    className="btn-primary"
                  >
                    Create Order
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
