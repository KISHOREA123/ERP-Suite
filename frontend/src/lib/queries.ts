import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "./api-client";

// ==================== Queries ====================
export const useDashboardKpis = () =>
  useQuery({ queryKey: ["dashboard-kpis"], queryFn: api.fetchDashboardKpis, staleTime: 30_000 });

export const useEmployees = (q = "") =>
  useQuery({ queryKey: ["employees", q], queryFn: () => api.fetchEmployees(q) });

export const useLeaveRequests = () =>
  useQuery({ queryKey: ["leave-requests"], queryFn: api.fetchLeaveRequests });

export const useAttendanceLogs = () =>
  useQuery({ queryKey: ["attendance-logs"], queryFn: api.fetchAttendanceLogs });

export const useLedgerEntries = () =>
  useQuery({ queryKey: ["ledger-entries"], queryFn: api.fetchLedgerEntries });

export const useInvoices = () =>
  useQuery({ queryKey: ["invoices"], queryFn: api.fetchInvoices });

export const useBills = () =>
  useQuery({ queryKey: ["bills"], queryFn: api.fetchBills });

export const useInventory = (q = "") =>
  useQuery({ queryKey: ["inventory", q], queryFn: () => api.fetchInventory(q) });

export const useVendors = () =>
  useQuery({ queryKey: ["vendors"], queryFn: api.fetchVendors });

export const usePurchaseOrders = () =>
  useQuery({ queryKey: ["purchase-orders"], queryFn: api.fetchPurchaseOrders });

export const useProjects = () =>
  useQuery({ queryKey: ["projects"], queryFn: api.fetchProjects });

export const useTasks = () =>
  useQuery({ queryKey: ["tasks"], queryFn: api.fetchTasks });

export const useAuditLogs = (q = "") =>
  useQuery({ queryKey: ["audit-logs", q], queryFn: () => api.fetchAuditLogs(q) });

export const useNotifications = () =>
  useQuery({ queryKey: ["notifications"], queryFn: api.fetchNotifications });

export const useBIData = () =>
  useQuery({ queryKey: ["bi-data"], queryFn: api.fetchBIData, staleTime: 60_000 });

// ==================== Mutations ====================
export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createEmployee,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["employees"] }); },
  });
}

export function useSubmitLeaveRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.submitLeaveRequest,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["leave-requests"] }); },
  });
}

export function useUpdateLeaveStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateLeaveStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["leave-requests"] }); },
  });
}

export function useClockInOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, type }: { name: string; type: "In" | "Out" }) => api.clockInOut(name, type),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["attendance-logs"] }); },
  });
}

export function useCreateJournalEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createJournalEntry,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["ledger-entries"] }); },
  });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createInvoice,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["invoices"] }); },
  });
}

export function useUpdateInvoiceStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateInvoiceStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["invoices"] }); },
  });
}

export function useUpdateBillStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateBillStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["bills"] }); },
  });
}

export function useAddInventoryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.addInventoryItem,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["inventory"] }); },
  });
}

export function useCreatePurchaseOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createPurchaseOrder,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["purchase-orders"] }); },
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createProject,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["projects"] }); },
  });
}

export function useUpdateTaskColumn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, column }: { id: string; column: string }) => api.updateTaskColumn(id, column),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tasks"] }); },
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markNotificationRead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["notifications"] }); },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markAllNotificationsRead,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["notifications"] }); },
  });
}
