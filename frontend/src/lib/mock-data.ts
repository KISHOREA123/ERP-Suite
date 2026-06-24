// Realistic enterprise sample data for Amdox ERP demo
export const kpis = {
  revenue: { value: 4_280_500, delta: 12.4, label: "Revenue" },
  profit: { value: 1_124_300, delta: 8.2, label: "Profit" },
  employees: { value: 1_284, delta: 2.1, label: "Employees" },
  projects: { value: 47, delta: 5.0, label: "Active Projects" },
  inventory: { value: 2_140_900, delta: -1.4, label: "Inventory Value" },
  approvals: { value: 23, delta: 0, label: "Pending Approvals" },
  invoices: { value: 86, delta: -3.2, label: "Open Invoices" },
  payroll: { value: 612_400, delta: 1.1, label: "Payroll Cost" },
};

export const revenueTrend = [
  { m: "Jan", revenue: 280, expense: 180, forecast: 285 },
  { m: "Feb", revenue: 310, expense: 195, forecast: 305 },
  { m: "Mar", revenue: 340, expense: 210, forecast: 335 },
  { m: "Apr", revenue: 360, expense: 220, forecast: 365 },
  { m: "May", revenue: 380, expense: 235, forecast: 390 },
  { m: "Jun", revenue: 410, expense: 250, forecast: 415 },
  { m: "Jul", revenue: 430, expense: 260, forecast: 445 },
  { m: "Aug", revenue: 460, expense: 275, forecast: 480 },
  { m: "Sep", revenue: 485, expense: 290, forecast: 505 },
  { m: "Oct", revenue: 510, expense: 305, forecast: 540 },
  { m: "Nov", revenue: 540, expense: 320, forecast: 570 },
  { m: "Dec", revenue: 575, expense: 340, forecast: 610 },
];

export const expenseBreakdown = [
  { name: "Payroll", value: 42 },
  { name: "Operations", value: 22 },
  { name: "Marketing", value: 14 },
  { name: "R&D", value: 12 },
  { name: "Other", value: 10 },
];

export const inventoryAnalytics = [
  { w: "W1", inbound: 240, outbound: 180 },
  { w: "W2", inbound: 280, outbound: 220 },
  { w: "W3", inbound: 320, outbound: 290 },
  { w: "W4", inbound: 260, outbound: 310 },
  { w: "W5", inbound: 340, outbound: 280 },
  { w: "W6", inbound: 380, outbound: 330 },
];

export const employees = [
  { id: "EMP-1042", name: "Aiko Tanaka", role: "VP of Engineering", dept: "Engineering", email: "aiko.t@amdox.com", status: "Active", location: "Tokyo" },
  { id: "EMP-1057", name: "Marcus Reyes", role: "Senior Product Manager", dept: "Product", email: "m.reyes@amdox.com", status: "Active", location: "New York" },
  { id: "EMP-1063", name: "Priya Iyer", role: "Lead Data Scientist", dept: "AI Research", email: "priya@amdox.com", status: "Active", location: "Bangalore" },
  { id: "EMP-1071", name: "Sofia Lindqvist", role: "Head of Design", dept: "Design", email: "sofia@amdox.com", status: "On Leave", location: "Stockholm" },
  { id: "EMP-1084", name: "Ethan Walker", role: "Finance Controller", dept: "Finance", email: "ethan@amdox.com", status: "Active", location: "London" },
  { id: "EMP-1092", name: "Layla Hassan", role: "HR Business Partner", dept: "People", email: "layla@amdox.com", status: "Active", location: "Dubai" },
  { id: "EMP-1108", name: "Diego Alvarez", role: "Supply Chain Manager", dept: "Operations", email: "diego@amdox.com", status: "Active", location: "Mexico City" },
  { id: "EMP-1115", name: "Hannah Schmidt", role: "Legal Counsel", dept: "Legal", email: "hannah@amdox.com", status: "Active", location: "Berlin" },
  { id: "EMP-1121", name: "Noah Kim", role: "Engineering Manager", dept: "Engineering", email: "noah@amdox.com", status: "Active", location: "Seoul" },
  { id: "EMP-1134", name: "Olivia Martin", role: "Marketing Director", dept: "Marketing", email: "olivia@amdox.com", status: "Active", location: "Paris" },
];

export const vendors = [
  { id: "V-2031", name: "Apex Logistics Inc.", category: "Logistics", spend: 482_300, rating: 4.6, status: "Preferred" },
  { id: "V-2042", name: "Northwind Components", category: "Hardware", spend: 318_700, rating: 4.2, status: "Active" },
  { id: "V-2057", name: "Helios Cloud Services", category: "SaaS", spend: 612_900, rating: 4.8, status: "Preferred" },
  { id: "V-2068", name: "Forge & Foundry Ltd", category: "Manufacturing", spend: 224_500, rating: 3.9, status: "Active" },
  { id: "V-2074", name: "Meridian Office Supply", category: "Office", spend: 48_300, rating: 4.1, status: "Active" },
  { id: "V-2089", name: "Quantum Analytics Co.", category: "Consulting", spend: 195_400, rating: 4.5, status: "Active" },
  { id: "V-2096", name: "Cobalt Freight", category: "Logistics", spend: 287_100, rating: 3.7, status: "Review" },
];

export const inventory = [
  { sku: "SKU-A1042", product: "Industrial Sensor M4", stock: 1240, warehouse: "Rotterdam DC", status: "In Stock", value: 162_400 },
  { sku: "SKU-A1077", product: "Carbon Fiber Panel 80x40", stock: 86, warehouse: "Chicago DC", status: "Low Stock", value: 94_600 },
  { sku: "SKU-A1118", product: "Precision Bearing 12mm", stock: 5400, warehouse: "Shenzhen DC", status: "In Stock", value: 32_800 },
  { sku: "SKU-A1163", product: "Lithium Cell 18650", stock: 0, warehouse: "Dubai DC", status: "Out of Stock", value: 0 },
  { sku: "SKU-A1209", product: "Aluminum Casing v3", stock: 312, warehouse: "Rotterdam DC", status: "In Stock", value: 41_900 },
  { sku: "SKU-A1240", product: "PCB Controller R7", stock: 78, warehouse: "Chicago DC", status: "Low Stock", value: 58_200 },
  { sku: "SKU-A1284", product: "Thermal Pad 60x60", stock: 8600, warehouse: "Shenzhen DC", status: "In Stock", value: 21_500 },
  { sku: "SKU-A1311", product: "Display Module 7\"", stock: 412, warehouse: "Rotterdam DC", status: "In Stock", value: 124_300 },
];

export const projects = [
  { id: "PRJ-018", name: "Atlas Platform Migration", lead: "Aiko Tanaka", progress: 78, status: "On Track", budget: 1_240_000, due: "2026-09-12" },
  { id: "PRJ-024", name: "Mercury POS Rollout", lead: "Marcus Reyes", progress: 42, status: "At Risk", budget: 680_000, due: "2026-08-30" },
  { id: "PRJ-031", name: "Helix AI Forecast Engine", lead: "Priya Iyer", progress: 91, status: "On Track", budget: 2_100_000, due: "2026-07-15" },
  { id: "PRJ-039", name: "Orion Warehouse Automation", lead: "Diego Alvarez", progress: 35, status: "On Track", budget: 1_580_000, due: "2026-11-20" },
  { id: "PRJ-046", name: "Phoenix Brand Refresh", lead: "Olivia Martin", progress: 60, status: "Delayed", budget: 320_000, due: "2026-08-01" },
  { id: "PRJ-052", name: "Apollo Compliance Suite", lead: "Hannah Schmidt", progress: 22, status: "On Track", budget: 540_000, due: "2026-12-10" },
];

export const invoices = [
  { id: "INV-90412", customer: "Cygnus Manufacturing", amount: 84_300, due: "2026-07-12", status: "Pending" },
  { id: "INV-90418", customer: "Vega Retail Group", amount: 142_800, due: "2026-07-05", status: "Overdue" },
  { id: "INV-90423", customer: "Polaris Hospitality", amount: 36_500, due: "2026-07-22", status: "Pending" },
  { id: "INV-90431", customer: "Lyra Energy Co.", amount: 218_400, due: "2026-06-30", status: "Paid" },
  { id: "INV-90446", customer: "Sirius Logistics", amount: 91_200, due: "2026-07-18", status: "Pending" },
  { id: "INV-90458", customer: "Andromeda Pharma", amount: 56_700, due: "2026-08-02", status: "Draft" },
];

export const bills = [
  { id: "BILL-7421", vendor: "Apex Logistics Inc.", amount: 24_300, due: "2026-07-08", status: "Approved" },
  { id: "BILL-7438", vendor: "Helios Cloud Services", amount: 48_900, due: "2026-07-15", status: "Pending" },
  { id: "BILL-7444", vendor: "Northwind Components", amount: 36_700, due: "2026-07-02", status: "Overdue" },
  { id: "BILL-7459", vendor: "Quantum Analytics Co.", amount: 14_500, due: "2026-07-22", status: "Approved" },
];

export const ledger = [
  { date: "2026-06-21", ref: "JE-10421", account: "4000 · Revenue", debit: 0, credit: 84_300, memo: "Cygnus invoice posted" },
  { date: "2026-06-21", ref: "JE-10421", account: "1200 · AR", debit: 84_300, credit: 0, memo: "Cygnus invoice posted" },
  { date: "2026-06-20", ref: "JE-10418", account: "6100 · Payroll", debit: 612_400, credit: 0, memo: "June payroll run" },
  { date: "2026-06-20", ref: "JE-10418", account: "1000 · Cash", debit: 0, credit: 612_400, memo: "June payroll run" },
  { date: "2026-06-19", ref: "JE-10415", account: "5400 · Cloud Infra", debit: 48_900, credit: 0, memo: "Helios monthly" },
  { date: "2026-06-19", ref: "JE-10415", account: "2000 · AP", debit: 0, credit: 48_900, memo: "Helios monthly" },
];

export const leaveRequests = [
  { id: "LV-3041", employee: "Sofia Lindqvist", type: "Sick Leave", from: "2026-06-22", to: "2026-06-26", status: "Approved" },
  { id: "LV-3052", employee: "Noah Kim", type: "Annual Leave", from: "2026-07-10", to: "2026-07-18", status: "Pending" },
  { id: "LV-3061", employee: "Olivia Martin", type: "Parental", from: "2026-08-01", to: "2026-09-15", status: "Pending" },
  { id: "LV-3074", employee: "Ethan Walker", type: "Annual Leave", from: "2026-07-04", to: "2026-07-08", status: "Approved" },
];

export const purchaseOrders = [
  { id: "PO-55012", vendor: "Northwind Components", amount: 124_500, items: 12, status: "Awaiting Approval", created: "2026-06-18" },
  { id: "PO-55018", vendor: "Apex Logistics Inc.", amount: 38_400, items: 4, status: "Approved", created: "2026-06-17" },
  { id: "PO-55024", vendor: "Forge & Foundry Ltd", amount: 92_300, items: 8, status: "In Transit", created: "2026-06-14" },
  { id: "PO-55031", vendor: "Helios Cloud Services", amount: 48_900, items: 1, status: "Fulfilled", created: "2026-06-10" },
];

export const activities = [
  { user: "Ethan Walker", action: "approved invoice INV-90431", time: "2m ago" },
  { user: "Priya Iyer", action: "published AI forecast Q3-2026", time: "18m ago" },
  { user: "Diego Alvarez", action: "created PO-55012 for Northwind", time: "42m ago" },
  { user: "Layla Hassan", action: "approved leave request LV-3074", time: "1h ago" },
  { user: "Aiko Tanaka", action: "closed milestone Atlas v2.4", time: "3h ago" },
];

export const aiInsights = [
  { tone: "warning", title: "Inventory likely to run out in 12 days", body: "SKU-A1077 demand is up 34% week-over-week. Suggest replenishing 600 units." },
  { tone: "success", title: "Revenue expected to increase by 18%", body: "Q3 forecast revised upward driven by APAC enterprise pipeline." },
  { tone: "danger", title: "Payroll costs rising 9% YoY", body: "Engineering and AI Research headcount drives 62% of the increase." },
  { tone: "info", title: "Vendor consolidation opportunity", body: "Merging Cobalt Freight into Apex could save an estimated $84K/year." },
];

export const notifications = [
  { id: 1, title: "Invoice INV-90418 is overdue", channel: "In-App", time: "5 min ago", unread: true },
  { id: 2, title: "Payroll batch ready for approval", channel: "Email", time: "1 hr ago", unread: true },
  { id: 3, title: "New leave request from Noah Kim", channel: "In-App", time: "3 hr ago", unread: false },
  { id: 4, title: "AI Forecast Q3 published", channel: "Email", time: "Yesterday", unread: false },
];

export const auditLogs = [
  { user: "ethan@amdox.com", action: "INVOICE_APPROVE", module: "Finance", date: "2026-06-21 14:22", ip: "10.0.4.21" },
  { user: "priya@amdox.com", action: "FORECAST_PUBLISH", module: "AI Forecasting", date: "2026-06-21 13:48", ip: "10.0.4.34" },
  { user: "diego@amdox.com", action: "PO_CREATE", module: "Supply Chain", date: "2026-06-21 12:14", ip: "10.0.4.18" },
  { user: "layla@amdox.com", action: "LEAVE_APPROVE", module: "HR", date: "2026-06-21 11:02", ip: "10.0.4.27" },
  { user: "admin@amdox.com", action: "ROLE_UPDATE", module: "Administration", date: "2026-06-21 09:30", ip: "10.0.4.2" },
  { user: "aiko@amdox.com", action: "PROJECT_CLOSE", module: "Projects", date: "2026-06-20 17:15", ip: "10.0.4.11" },
];

export const kanban = {
  Backlog: [
    { id: "T-101", title: "Refactor billing service", assignee: "MR", priority: "Medium" },
    { id: "T-102", title: "Spec multi-tenant audit", assignee: "HS", priority: "High" },
  ],
  "To Do": [
    { id: "T-110", title: "Design payroll PDF template", assignee: "SL", priority: "Medium" },
    { id: "T-112", title: "API: vendor performance score", assignee: "NK", priority: "Low" },
  ],
  "In Progress": [
    { id: "T-120", title: "Implement forecast engine v2", assignee: "PI", priority: "High" },
    { id: "T-121", title: "Warehouse map UI", assignee: "DA", priority: "Medium" },
  ],
  Review: [
    { id: "T-130", title: "Compliance audit dashboard", assignee: "HS", priority: "High" },
  ],
  Completed: [
    { id: "T-140", title: "SSO with Microsoft Entra", assignee: "AT", priority: "High" },
    { id: "T-141", title: "Dark mode polish", assignee: "SL", priority: "Low" },
  ],
};

export function fmtCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}
