// Centralized API client for all backend communication
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.error || `API error ${res.status}`);
  }
  return json;
}

// ==================== Dashboard ====================
export const fetchDashboardKpis = () => apiFetch<{ data: any }>("/api/dashboard/kpis").then(r => r.data);

// ==================== Employees ====================
export const fetchEmployees = (q = "") => apiFetch<{ data: any[] }>(`/api/employees${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(r => r.data);
export const createEmployee = (data: { id: string; name: string; role: string; dept: string; email: string; location: string }) =>
  apiFetch<{ employee: any }>("/api/employees", { method: "POST", body: JSON.stringify(data) }).then(r => r.employee);

// ==================== HR — Leave ====================
export const fetchLeaveRequests = () => apiFetch<{ data: any[] }>("/api/hr/leave").then(r => r.data);
export const submitLeaveRequest = (data: { employeeName: string; type: string; from: string; to: string }) =>
  apiFetch<{ request: any }>("/api/hr/leave", { method: "POST", body: JSON.stringify(data) }).then(r => r.request);
export const updateLeaveStatus = (id: string, status: string) =>
  apiFetch<{ request: any }>(`/api/hr/leave/${id}`, { method: "PUT", body: JSON.stringify({ status }) }).then(r => r.request);

// ==================== HR — Attendance ====================
export const fetchAttendanceLogs = () => apiFetch<{ data: any[] }>("/api/hr/attendance").then(r => r.data);
export const clockInOut = (employeeName: string, type: "In" | "Out") =>
  apiFetch<{ log: any }>("/api/hr/clock", { method: "POST", body: JSON.stringify({ employeeName, type }) }).then(r => r.log);

// ==================== Finance — Ledger ====================
export const fetchLedgerEntries = () => apiFetch<{ data: any[] }>("/api/finance/ledger").then(r => r.data);
export const createJournalEntry = (data: { ref: string; debit: number; credit: number; account: string; memo: string }) =>
  apiFetch<{ entry: any }>("/api/finance/journal", { method: "POST", body: JSON.stringify(data) }).then(r => r.entry);

// ==================== Finance — Invoices ====================
export const fetchInvoices = () => apiFetch<{ data: any[] }>("/api/finance/invoices").then(r => r.data);
export const createInvoice = (data: { id: string; customer: string; amount: number; due: string }) =>
  apiFetch<{ invoice: any }>("/api/finance/invoices", { method: "POST", body: JSON.stringify(data) }).then(r => r.invoice);
export const updateInvoiceStatus = (id: string, status: string) =>
  apiFetch<{ invoice: any }>(`/api/finance/invoices/${id}`, { method: "PUT", body: JSON.stringify({ status }) }).then(r => r.invoice);

// ==================== Finance — Bills ====================
export const fetchBills = () => apiFetch<{ data: any[] }>("/api/finance/bills").then(r => r.data);
export const updateBillStatus = (id: string, status: string) =>
  apiFetch<{ bill: any }>(`/api/finance/bills/${id}`, { method: "PUT", body: JSON.stringify({ status }) }).then(r => r.bill);

// ==================== Inventory ====================
export const fetchInventory = (q = "") => apiFetch<{ data: any[] }>(`/api/inventory${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(r => r.data);
export const addInventoryItem = (data: { sku: string; product: string; stock: number; warehouse: string; value: number }) =>
  apiFetch<{ item: any }>("/api/inventory", { method: "POST", body: JSON.stringify(data) }).then(r => r.item);

// ==================== Vendors ====================
export const fetchVendors = () => apiFetch<{ data: any[] }>("/api/vendors").then(r => r.data);

// ==================== Supply Chain — POs ====================
export const fetchPurchaseOrders = () => apiFetch<{ data: any[] }>("/api/supply-chain/po").then(r => r.data);
export const createPurchaseOrder = (data: { id: string; vendor: string; amount: number; items: number }) =>
  apiFetch<{ po: any }>("/api/supply-chain/po", { method: "POST", body: JSON.stringify(data) }).then(r => r.po);

// ==================== Projects ====================
export const fetchProjects = () => apiFetch<{ data: any[] }>("/api/projects").then(r => r.data);
export const createProject = (data: { id: string; name: string; lead: string; budget: number; due: string }) =>
  apiFetch<{ project: any }>("/api/projects", { method: "POST", body: JSON.stringify(data) }).then(r => r.project);

// ==================== Tasks (Kanban) ====================
export const fetchTasks = () => apiFetch<{ data: Record<string, any[]> }>("/api/projects/tasks").then(r => r.data);
export const updateTaskColumn = (id: string, column: string) =>
  apiFetch<{ task: any }>(`/api/projects/tasks/${id}`, { method: "PUT", body: JSON.stringify({ column }) }).then(r => r.task);

// ==================== Audit Logs ====================
export const fetchAuditLogs = (q = "") => apiFetch<{ data: any[] }>(`/api/audit-logs${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(r => r.data);

// ==================== Notifications ====================
export const fetchNotifications = () => apiFetch<{ data: any[] }>("/api/notifications").then(r => r.data);
export const markNotificationRead = (id: string) =>
  apiFetch<{ notification: any }>(`/api/notifications/${id}/read`, { method: "PUT" }).then(r => r.notification);
export const markAllNotificationsRead = () =>
  apiFetch<{ success: boolean }>("/api/notifications/read-all", { method: "PUT" });

// ==================== Auth ====================
export const loginAuth = (data: { email: string; type: string; mfaCode?: string }) =>
  apiFetch<{ session: any }>("/api/auth", { method: "POST", body: JSON.stringify(data) }).then(r => r.session);
export const registerUser = (data: { email: string; password: string; name: string; company: string }) =>
  apiFetch<{ user: any }>("/api/auth/register", { method: "POST", body: JSON.stringify(data) }).then(r => r.user);

// ==================== BI ====================
export const fetchBIData = () => apiFetch<{ data: any }>("/api/bi").then(r => r.data);

// ==================== CSV Export Helper ====================
export function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [headers.join(","), ...rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
