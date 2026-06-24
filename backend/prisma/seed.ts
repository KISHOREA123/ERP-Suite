import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding in backend...");

  // Clear existing databases
  await prisma.user.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.attendanceLog.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.vendor.deleteMany({});
  await prisma.purchaseOrder.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.bill.deleteMany({});
  await prisma.ledgerEntry.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.inventoryItem.deleteMany({});
  await prisma.notification.deleteMany({});

  // Seed primary admin
  await prisma.user.create({
    data: {
      email: "ethan@amdox.com",
      passwordHash: "demopassword",
      role: "Finance Controller",
    },
  });

  // Seed employees
  const employeesData = [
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
  for (const emp of employeesData) {
    await prisma.employee.create({ data: emp });
  }

  // Seed vendors
  const vendorsData = [
    { id: "V-2031", name: "Apex Logistics Inc.", category: "Logistics", spend: 482300, rating: 4.6, status: "Preferred" },
    { id: "V-2042", name: "Northwind Components", category: "Hardware", spend: 318700, rating: 4.2, status: "Active" },
    { id: "V-2057", name: "Helios Cloud Services", category: "SaaS", spend: 612900, rating: 4.8, status: "Preferred" },
    { id: "V-2068", name: "Forge & Foundry Ltd", category: "Manufacturing", spend: 224500, rating: 3.9, status: "Active" },
    { id: "V-2074", name: "Meridian Office Supply", category: "Office", spend: 48300, rating: 4.1, status: "Active" },
    { id: "V-2089", name: "Quantum Analytics Co.", category: "Consulting", spend: 195400, rating: 4.5, status: "Active" },
    { id: "V-2096", name: "Cobalt Freight", category: "Logistics", spend: 287100, rating: 3.7, status: "Review" },
  ];
  for (const v of vendorsData) {
    await prisma.vendor.create({ data: v });
  }

  // Seed projects
  const projectsData = [
    { id: "PRJ-018", name: "Atlas Platform Migration", lead: "Aiko Tanaka", progress: 78, status: "On Track", budget: 1240000, due: "2026-09-12" },
    { id: "PRJ-024", name: "Mercury POS Rollout", lead: "Marcus Reyes", progress: 42, status: "At Risk", budget: 680000, due: "2026-08-30" },
    { id: "PRJ-031", name: "Helix AI Forecast Engine", lead: "Priya Iyer", progress: 91, status: "On Track", budget: 2100000, due: "2026-07-15" },
    { id: "PRJ-039", name: "Orion Warehouse Automation", lead: "Diego Alvarez", progress: 35, status: "On Track", budget: 1580000, due: "2026-11-20" },
    { id: "PRJ-046", name: "Phoenix Brand Refresh", lead: "Olivia Martin", progress: 60, status: "Delayed", budget: 320000, due: "2026-08-01" },
    { id: "PRJ-052", name: "Apollo Compliance Suite", lead: "Hannah Schmidt", progress: 22, status: "On Track", budget: 540000, due: "2026-12-10" },
  ];
  for (const p of projectsData) {
    await prisma.project.create({ data: p });
  }

  // Seed tasks
  const kanban = {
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
  for (const [col, tasks] of Object.entries(kanban)) {
    for (const t of tasks) {
      await prisma.task.create({
        data: {
          id: t.id,
          title: t.title,
          assignee: t.assignee,
          priority: t.priority,
          column: col,
        },
      });
    }
  }

  // Seed invoices
  const invoicesData = [
    { id: "INV-90412", customer: "Cygnus Manufacturing", amount: 84300, due: "2026-07-12", status: "Pending" },
    { id: "INV-90418", customer: "Vega Retail Group", amount: 142800, due: "2026-07-05", status: "Overdue" },
    { id: "INV-90423", customer: "Polaris Hospitality", amount: 36500, due: "2026-07-22", status: "Pending" },
    { id: "INV-90431", customer: "Lyra Energy Co.", amount: 218400, due: "2026-06-30", status: "Paid" },
    { id: "INV-90446", customer: "Sirius Logistics", amount: 91200, due: "2026-07-18", status: "Pending" },
    { id: "INV-90458", customer: "Andromeda Pharma", amount: 56700, due: "2026-08-02", status: "Draft" },
  ];
  for (const inv of invoicesData) {
    await prisma.invoice.create({ data: inv });
  }

  // Seed bills
  const billsData = [
    { id: "BILL-7421", vendor: "Apex Logistics Inc.", amount: 24300, due: "2026-07-08", status: "Approved" },
    { id: "BILL-7438", vendor: "Helios Cloud Services", amount: 48900, due: "2026-07-15", status: "Pending" },
    { id: "BILL-7444", vendor: "Northwind Components", amount: 36700, due: "2026-07-02", status: "Overdue" },
    { id: "BILL-7459", vendor: "Quantum Analytics Co.", amount: 14500, due: "2026-07-22", status: "Approved" },
  ];
  for (const b of billsData) {
    await prisma.bill.create({ data: b });
  }

  // Seed ledger entries
  const ledgerData = [
    { date: "2026-06-21", ref: "JE-10421", account: "4000 · Revenue", debit: 0, credit: 84300, memo: "Cygnus invoice posted" },
    { date: "2026-06-21", ref: "JE-10421", account: "1200 · AR", debit: 84300, credit: 0, memo: "Cygnus invoice posted" },
    { date: "2026-06-20", ref: "JE-10418", account: "6100 · Payroll", debit: 612400, credit: 0, memo: "June payroll run" },
    { date: "2026-06-20", ref: "JE-10418", account: "1000 · Cash", debit: 0, credit: 612400, memo: "June payroll run" },
    { date: "2026-06-19", ref: "JE-10415", account: "5400 · Cloud Infra", debit: 48900, credit: 0, memo: "Helios monthly" },
    { date: "2026-06-19", ref: "JE-10415", account: "2000 · AP", debit: 0, credit: 48900, memo: "Helios monthly" },
  ];
  for (const l of ledgerData) {
    await prisma.ledgerEntry.create({ data: l });
  }

  // Seed leave requests
  const leaveData = [
    { employee: "Sofia Lindqvist", type: "Sick Leave", from: "2026-06-22", to: "2026-06-26", status: "Approved" },
    { employee: "Noah Kim", type: "Annual Leave", from: "2026-07-10", to: "2026-07-18", status: "Pending" },
    { employee: "Olivia Martin", type: "Parental", from: "2026-08-01", to: "2026-09-15", status: "Pending" },
    { employee: "Ethan Walker", type: "Annual Leave", from: "2026-07-04", to: "2026-07-08", status: "Approved" },
  ];
  for (const lv of leaveData) {
    await prisma.leaveRequest.create({ data: lv });
  }

  // Seed POs
  const poData = [
    { id: "PO-55012", vendor: "Northwind Components", amount: 124500, items: 12, status: "Awaiting Approval", created: "2026-06-18" },
    { id: "PO-55018", vendor: "Apex Logistics Inc.", amount: 38400, items: 4, status: "Approved", created: "2026-06-17" },
    { id: "PO-55024", vendor: "Forge & Foundry Ltd", amount: 92300, items: 8, status: "In Transit", created: "2026-06-14" },
    { id: "PO-55031", vendor: "Helios Cloud Services", amount: 48900, items: 1, status: "Fulfilled", created: "2026-06-10" },
  ];
  for (const po of poData) {
    await prisma.purchaseOrder.create({ data: po });
  }

  // Seed audit logs
  const auditData = [
    { user: "ethan@amdox.com", action: "INVOICE_APPROVE", module: "Finance", date: "2026-06-21 14:22", ip: "10.0.4.21" },
    { user: "priya@amdox.com", action: "FORECAST_PUBLISH", module: "AI Forecasting", date: "2026-06-21 13:48", ip: "10.0.4.34" },
    { user: "diego@amdox.com", action: "PO_CREATE", module: "Supply Chain", date: "2026-06-21 12:14", ip: "10.0.4.18" },
    { user: "layla@amdox.com", action: "LEAVE_APPROVE", module: "HR", date: "2026-06-21 11:02", ip: "10.0.4.27" },
    { user: "admin@amdox.com", action: "ROLE_UPDATE", module: "Administration", date: "2026-06-21 09:30", ip: "10.0.4.2" },
    { user: "aiko@amdox.com", action: "PROJECT_CLOSE", module: "Projects", date: "2026-06-20 17:15", ip: "10.0.4.11" },
  ];
  for (const au of auditData) {
    await prisma.auditLog.create({ data: au });
  }

  // Seed inventory items
  const inventoryData = [
    { sku: "SKU-A1042", product: "Industrial Sensor M4", stock: 1240, warehouse: "Rotterdam DC", status: "In Stock", value: 162400 },
    { sku: "SKU-A1077", product: "Carbon Fiber Panel 80x40", stock: 86, warehouse: "Chicago DC", status: "Low Stock", value: 94600 },
    { sku: "SKU-A1118", product: "Precision Bearing 12mm", stock: 5400, warehouse: "Shenzhen DC", status: "In Stock", value: 32800 },
    { sku: "SKU-A1163", product: "Lithium Cell 18650", stock: 0, warehouse: "Dubai DC", status: "Out of Stock", value: 0 },
    { sku: "SKU-A1209", product: "Aluminum Casing v3", stock: 312, warehouse: "Rotterdam DC", status: "In Stock", value: 41900 },
    { sku: "SKU-A1240", product: "PCB Controller R7", stock: 78, warehouse: "Chicago DC", status: "Low Stock", value: 58200 },
    { sku: "SKU-A1284", product: "Thermal Pad 60x60", stock: 8600, warehouse: "Shenzhen DC", status: "In Stock", value: 21500 },
    { sku: "SKU-A1311", product: "Display Module 7\"", stock: 412, warehouse: "Rotterdam DC", status: "In Stock", value: 124300 },
  ];
  for (const item of inventoryData) {
    await prisma.inventoryItem.create({ data: item });
  }

  // Seed notifications
  const notificationData = [
    { title: "Invoice INV-90418 is overdue", channel: "In-App", time: "5 min ago", unread: true },
    { title: "Payroll batch ready for approval", channel: "Email", time: "1 hr ago", unread: true },
    { title: "New leave request from Noah Kim", channel: "In-App", time: "3 hr ago", unread: false },
    { title: "AI Forecast Q3 published", channel: "Email", time: "Yesterday", unread: false },
  ];
  for (const notif of notificationData) {
    await prisma.notification.create({ data: notif });
  }

  console.log("Database seeding in backend completed successfully.");
}

main()
  .catch((e) => {
    console.error("Error during database seeding in backend:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
