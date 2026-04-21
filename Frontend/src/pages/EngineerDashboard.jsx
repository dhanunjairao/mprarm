import React, { useEffect, useState } from 'react';
import { Play, CheckCircle, Clock, AlertTriangle, FileText } from 'lucide-react';
import { apiClient } from '../utils/apiClient';
import { useAuth } from '../context/AuthContext';

export const EngineerDashboard = () => {
  const { user } = useAuth();
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progressVals, setProgressVals] = useState({});
  const [logEntries, setLogEntries] = useState({});

  const fetchAssignments = async () => {
    try {
      const data = await apiClient.getWorkOrders(user.id);
      setWorkOrders(data);
      const pmap = {};
      const lmap = {};
      data.forEach(o => { pmap[o.id] = o.progress || 0; lmap[o.id] = ''; });
      setProgressVals(pmap);
      setLogEntries(lmap);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
    window.addEventListener('storage', fetchAssignments);
    return () => window.removeEventListener('storage', fetchAssignments);
  }, []);

  // STAGE 4 – Step 1: ASSIGNED → IN_PROGRESS
  const handleStartWork = async (id) => {
    try {
      await apiClient.startWork(id);
      fetchAssignments();
    } catch(err) { alert(err.message); }
  };

  // STAGE 4 – Step 2: Update progress + log
  const handleUpdateProgress = async (id) => {
    const entry = logEntries[id]?.trim();
    if (!entry) { alert('Please add a repair note before updating.'); return; }
    try {
      await apiClient.addRepairLog(id, { progress: Number(progressVals[id]), logEntry: entry });
      fetchAssignments();
    } catch(err) { alert(err.message); }
  };

  // STAGE 4 – Step 3: IN_PROGRESS → COMPLETED (report → FIXED)
  const handleComplete = async (id) => {
    if (!window.confirm('Mark this work order as COMPLETED? The report will move to FIXED status awaiting Admin closure.')) return;
    try {
      await apiClient.completeWork(id);
      fetchAssignments();
    } catch(err) { alert(err.message); }
  };

  const statusBadge = (status) => {
    const map = {
      ASSIGNED:    'bg-purple-100 text-purple-700',
      IN_PROGRESS: 'bg-blue-100 text-blue-700',
      COMPLETED:   'bg-green-100 text-green-700',
      DELAYED:     'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-bold rounded-md ${map[status] || 'bg-surface-200 text-surface-700'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  if (loading) return <div className="p-8 text-center text-surface-500">Loading work orders...</div>;

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <p className="text-surface-500">Stage 4 — Execution</p>
        <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Engineer Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {workOrders.length === 0 && (
          <p className="col-span-3 text-surface-500 py-8 text-center">No work orders assigned to you.</p>
        )}
        {workOrders.map(wo => (
          <div key={wo.id} className={`glass-card overflow-hidden flex flex-col ${wo.status === 'COMPLETED' ? 'opacity-75' : ''}`}>
            {/* Header */}
            <div className="p-5 border-b border-surface-200">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-xl text-surface-900">{wo.id}</span>
                {statusBadge(wo.status)}
              </div>
              {wo.delayFlag && (
                <div className="flex items-center gap-1 text-red-600 text-xs font-semibold mt-1">
                  <AlertTriangle className="w-3 h-3" /> SLA BREACHED — DELAYED
                </div>
              )}
              <div className="text-sm text-surface-500 mt-2 space-y-1">
                <p>Report: <strong className="text-surface-700">{wo.reportId}</strong></p>
                <p className="flex items-center gap-1"><Clock className="w-3 h-3"/> Deadline: {new Date(wo.deadline).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Action Zone */}
            <div className="p-5 flex-1 flex flex-col gap-4">

              {/* ASSIGNED — Step 1 */}
              {wo.status === 'ASSIGNED' && (
                <button onClick={() => handleStartWork(wo.id)} className="btn-primary w-full flex items-center justify-center gap-2">
                  <Play className="w-4 h-4"/> Accept & Start Work
                </button>
              )}

              {/* IN_PROGRESS — Step 2 & 3 */}
              {wo.status === 'IN_PROGRESS' && (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1 font-semibold text-surface-800">
                      <span>Progress</span><span>{progressVals[wo.id]}%</span>
                    </div>
                    <input type="range" min="0" max="100"
                      value={progressVals[wo.id]}
                      onChange={e => setProgressVals({...progressVals, [wo.id]: e.target.value})}
                      className="w-full accent-primary-600"
                    />
                  </div>
                  <div>
                    <label className="label-text flex items-center gap-1"><FileText className="w-3 h-3"/> Repair Note (required)</label>
                    <textarea rows={2} className="input-field resize-none text-sm" placeholder="Describe work done..."
                      value={logEntries[wo.id]}
                      onChange={e => setLogEntries({...logEntries, [wo.id]: e.target.value})}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleUpdateProgress(wo.id)} className="btn-secondary flex-1 text-sm">
                      📝 Save Progress
                    </button>
                    <button onClick={() => handleComplete(wo.id)} className="btn-primary flex-1 text-sm flex items-center justify-center gap-1">
                      <CheckCircle className="w-4 h-4"/> Complete
                    </button>
                  </div>
                </div>
              )}

              {/* DELAYED — same as IN_PROGRESS but with warning banner */}
              {wo.status === 'DELAYED' && (
                <div className="space-y-3">
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 font-medium">
                    ⚠️ SLA has been breached. Please complete this work immediately.
                  </div>
                  <div>
                    <label className="label-text">Repair Note</label>
                    <textarea rows={2} className="input-field resize-none text-sm" placeholder="Describe work done..."
                      value={logEntries[wo.id]}
                      onChange={e => setLogEntries({...logEntries, [wo.id]: e.target.value})}
                    />
                  </div>
                  <button onClick={() => handleComplete(wo.id)} className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl py-2 text-sm font-semibold transition-colors flex items-center justify-center gap-1">
                    <CheckCircle className="w-4 h-4"/> Complete (SLA Overdue)
                  </button>
                </div>
              )}

              {/* COMPLETED — no further actions allowed */}
              {wo.status === 'COMPLETED' && (
                <div className="flex flex-col items-center text-green-600 py-4">
                  <CheckCircle className="w-10 h-10 mb-2" />
                  <span className="font-bold text-sm">Repair Completed</span>
                  <span className="text-xs text-surface-500 mt-1">Awaiting Admin verification & closure</span>
                </div>
              )}

              {/* Repair Logs */}
              {wo.logs && wo.logs.length > 0 && (
                <div className="border-t border-surface-200 pt-3 mt-2">
                  <p className="text-xs font-semibold text-surface-500 mb-2">REPAIR LOG</p>
                  <ul className="space-y-1 max-h-28 overflow-y-auto">
                    {[...wo.logs].reverse().map((l, i) => (
                      <li key={i} className="text-xs text-surface-600">
                        <span className="text-surface-400">{new Date(l.date).toLocaleString()}</span> – {l.entry}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
