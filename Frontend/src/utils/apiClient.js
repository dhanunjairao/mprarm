// src/utils/apiClient.js
// STRICT GOVERNMENT WORKFLOW STATE MACHINE

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const getStorage = (key, defaultVal) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultVal;
};

const setStorage = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
  window.dispatchEvent(new Event('storage'));
};

// ─── SLA RULES (milliseconds) ──────────────────────────────────────────────
const SLA_LIMITS = {
  CRITICAL: 8 * 60 * 60 * 1000,    // 8 hours
  HIGH:     24 * 60 * 60 * 1000,   // 24 hours
  MEDIUM:   3  * 24 * 60 * 60 * 1000, // 3 days
  LOW:      7  * 24 * 60 * 60 * 1000, // 7 days
};

// ─── LAZY SLA EVALUATOR ────────────────────────────────────────────────────
// Runs every time data is fetched. Mutates work orders that have exceeded SLA.
const checkAndApplySLA = () => {
  const now = Date.now();
  const reports = getStorage('mprrt_reports', []);
  const orders  = getStorage('mprrt_work_orders', []);

  let reportsMutated = false;
  let ordersMutated  = false;

  orders.forEach(o => {
    if (o.status === 'COMPLETED' || o.status === 'DELAYED') return;
    const report = reports.find(r => r.id === o.reportId);
    if (!report) return;
    const severity = (report.severity || 'LOW').toUpperCase();
    const limit = SLA_LIMITS[severity] ?? SLA_LIMITS.LOW;
    const elapsed = now - new Date(report.createdAt).getTime();

    if (elapsed > limit) {
      o.status   = 'DELAYED';
      o.delayFlag = true;
      ordersMutated = true;
    }
  });

  if (ordersMutated)  setStorage('mprrt_work_orders', orders);
};

// ─── REPORTS ───────────────────────────────────────────────────────────────
export const apiClient = {

  getReports: async (userId = null) => {
    await delay(200);
    checkAndApplySLA();
    const reports = getStorage('mprrt_reports', []);
    if (userId) return reports.filter(r => r.reportedById === userId);
    return reports;
  },

  createReport: async (data) => {
    await delay(400);
    const reports = getStorage('mprrt_reports', []);
    // STAGE 1: Status starts at REPORTED
    const newReport = {
      id: 'RPT-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      ...data,
      status:    'REPORTED',
      delayFlag: false,
      createdAt: new Date().toISOString(),
    };
    setStorage('mprrt_reports', [newReport, ...reports]);
    return newReport;
  },

  // STAGE 2: Municipal Officer — APPROVE (only from REPORTED)
  approveReport: async (id) => {
    await delay(300);
    const reports = getStorage('mprrt_reports', []);
    const idx = reports.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Report not found');
    if (reports[idx].status !== 'REPORTED') throw new Error('Can only approve REPORTED complaints');
    reports[idx].status = 'APPROVED';
    setStorage('mprrt_reports', reports);
    return reports[idx];
  },

  // STAGE 2: Municipal Officer — REJECT (only from REPORTED, permanent)
  rejectReport: async (id) => {
    await delay(300);
    const reports = getStorage('mprrt_reports', []);
    const idx = reports.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Report not found');
    if (reports[idx].status !== 'REPORTED') throw new Error('Can only reject REPORTED complaints');
    reports[idx].status = 'REJECTED';
    reports[idx].rejectedAt = new Date().toISOString();
    setStorage('mprrt_reports', reports);
    return reports[idx];
  },

  // ─── WORK ORDERS ─────────────────────────────────────────────────────────

  getWorkOrders: async (engineerId = null) => {
    await delay(200);
    checkAndApplySLA();
    const orders = getStorage('mprrt_work_orders', []);
    if (engineerId) return orders.filter(o => o.engineerId === engineerId);
    return orders;
  },

  // STAGE 3: Supervisor — Assign (only from APPROVED)
  createWorkOrder: async (data) => {
    await delay(400);
    const reports = getStorage('mprrt_reports', []);
    const rIdx = reports.findIndex(r => r.id === data.reportId);
    if (rIdx === -1) throw new Error('Report not found');
    if (reports[rIdx].status !== 'APPROVED') throw new Error('Cannot assign before approval');

    // Update report to ASSIGNED
    reports[rIdx].status = 'ASSIGNED';
    reports[rIdx].assignedAt = new Date().toISOString();
    setStorage('mprrt_reports', reports);

    const orders = getStorage('mprrt_work_orders', []);
    const newOrder = {
      id:         'WO-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      reportId:   data.reportId,
      engineerId: data.engineerId,
      deadline:   data.deadline,
      status:     'ASSIGNED',   // workStatus
      progress:   0,
      delayFlag:  false,
      logs:       [],
      createdAt:  new Date().toISOString(),
    };
    setStorage('mprrt_work_orders', [newOrder, ...orders]);
    return newOrder;
  },

  // STAGE 4 — Step 1: Accept → IN_PROGRESS (only from ASSIGNED)
  startWork: async (id) => {
    await delay(300);
    const orders = getStorage('mprrt_work_orders', []);
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Work order not found');
    if (orders[idx].status !== 'ASSIGNED') throw new Error('Cannot start work before assignment');
    orders[idx].status = 'IN_PROGRESS';
    orders[idx].startedAt = new Date().toISOString();
    orders[idx].logs.push({ date: new Date().toISOString(), entry: 'Work started.' });
    setStorage('mprrt_work_orders', orders);

    // Sync report status
    const reports = getStorage('mprrt_reports', []);
    const rIdx = reports.findIndex(r => r.id === orders[idx].reportId);
    if (rIdx !== -1) { reports[rIdx].status = 'IN_PROGRESS'; setStorage('mprrt_reports', reports); }

    return orders[idx];
  },

  // STAGE 4 — Step 2: Update progress + repair log (only from IN_PROGRESS)
  addRepairLog: async (id, { progress, logEntry }) => {
    await delay(300);
    const orders = getStorage('mprrt_work_orders', []);
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Work order not found');
    if (orders[idx].status !== 'IN_PROGRESS') throw new Error('Can only update IN_PROGRESS work orders');
    orders[idx].progress = progress;
    orders[idx].logs.push({ date: new Date().toISOString(), entry: logEntry });
    setStorage('mprrt_work_orders', orders);
    return orders[idx];
  },

  // STAGE 4 — Step 3: Complete → COMPLETED / report = FIXED
  completeWork: async (id) => {
    await delay(300);
    const orders = getStorage('mprrt_work_orders', []);
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) throw new Error('Work order not found');
    if (orders[idx].status !== 'IN_PROGRESS') throw new Error('Can only complete IN_PROGRESS work orders');
    orders[idx].status = 'COMPLETED';
    orders[idx].progress = 100;
    orders[idx].completedAt = new Date().toISOString();
    orders[idx].logs.push({ date: new Date().toISOString(), entry: 'Repair completed. Awaiting Admin closure.' });
    setStorage('mprrt_work_orders', orders);

    // Sync report → FIXED
    const reports = getStorage('mprrt_reports', []);
    const rIdx = reports.findIndex(r => r.id === orders[idx].reportId);
    if (rIdx !== -1) { reports[rIdx].status = 'FIXED'; reports[rIdx].fixedAt = new Date().toISOString(); setStorage('mprrt_reports', reports); }

    return orders[idx];
  },

  // STAGE 5: Admin — Close (only from FIXED)
  closeReport: async (id) => {
    await delay(300);
    const reports = getStorage('mprrt_reports', []);
    const idx = reports.findIndex(r => r.id === id);
    if (idx === -1) throw new Error('Report not found');
    if (reports[idx].status !== 'FIXED') throw new Error('Can only close FIXED reports');
    reports[idx].status = 'CLOSED';
    reports[idx].closedAt = new Date().toISOString();
    setStorage('mprrt_reports', reports);
    return reports[idx];
  },

  // SLA Analytics helper for admin
  getDelayedWorkOrders: async () => {
    await delay(200);
    checkAndApplySLA();
    return getStorage('mprrt_work_orders', []).filter(o => o.delayFlag === true);
  },
};
