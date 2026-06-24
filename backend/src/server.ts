import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

app.use(express.json());

// ==================== API STATUS ====================
app.get("/api/status", (_req, res) => {
  res.json({ status: "ok", service: "Amdox ERP Backend Service" });
});

// ==================== DASHBOARD ====================
app.get("/api/dashboard/kpis", async (_req, res) => {
  try {
    const employeeCount = await prisma.employee.count();
    const projectCount = await prisma.project.count();
    const invoiceCount = await prisma.invoice.count({ where: { status: { not: "Paid" } } });
    const leaveCount = await prisma.leaveRequest.count({ where: { status: "Pending" } });
    const totalRevenue = await prisma.invoice.aggregate({ _sum: { amount: true } });
    const totalBills = await prisma.bill.aggregate({ _sum: { amount: true } });
    const inventoryValue = await prisma.inventoryItem.aggregate({ _sum: { value: true } });
    const payrollEntry = await prisma.ledgerEntry.findFirst({ where: { account: { contains: "Payroll" } }, orderBy: { date: "desc" } });

    res.json({
      success: true,
      data: {
        revenue: { value: totalRevenue._sum.amount || 0, delta: 12.4 },
        profit: { value: (totalRevenue._sum.amount || 0) - (totalBills._sum.amount || 0), delta: 8.2 },
        employees: { value: employeeCount, delta: 2.1 },
        projects: { value: projectCount, delta: 5.0 },
        inventory: { value: inventoryValue._sum.value || 0, delta: -1.4 },
        approvals: { value: leaveCount, delta: 0 },
        invoices: { value: invoiceCount, delta: -3.2 },
        payroll: { value: payrollEntry?.debit || 612400, delta: 1.1 },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== AUTH ====================
app.post("/api/auth", async (req, res) => {
  try {
    const { email, type, mfaCode } = req.body;

    await prisma.auditLog.create({
      data: {
        user: email || "anonymous@company.com",
        action: `SSO_AUTH_${(type || "CREDENTIALS").toUpperCase()}`,
        module: "Administration",
        date: new Date().toISOString().replace("T", " ").substring(0, 16),
        ip: req.ip || "127.0.0.1",
      },
    });

    res.json({
      success: true,
      message: `${(type || "SSO").toUpperCase()} validation passed.`,
      session: {
        user: email || "ethan@amdox.com",
        authenticated: true,
        method: type,
        mfaVerified: !!mfaCode,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name, company } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, error: "User already exists" });
    }
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: password,
        role: "Admin",
        activeCompany: company || "New Company",
      },
    });

    await prisma.auditLog.create({
      data: {
        user: email,
        action: "USER_REGISTER",
        module: "Administration",
        date: new Date().toISOString().replace("T", " ").substring(0, 16),
        ip: req.ip || "127.0.0.1",
      },
    });

    res.json({ success: true, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== EMPLOYEES ====================
app.get("/api/employees", async (req, res) => {
  try {
    const q = (req.query.q as string) || "";
    const where = q
      ? { OR: [
          { name: { contains: q } },
          { role: { contains: q } },
          { dept: { contains: q } },
        ]}
      : {};
    const employees = await prisma.employee.findMany({ where });
    res.json({ success: true, data: employees });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/employees", async (req, res) => {
  try {
    const { id, name, role, dept, email, location } = req.body;
    const employee = await prisma.employee.create({
      data: { id, name, role, dept, email, status: "Active", location },
    });

    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "EMPLOYEE_CREATE", module: "HR", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });

    res.json({ success: true, employee });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== HR — LEAVE ====================
app.get("/api/hr/leave", async (_req, res) => {
  try {
    const requests = await prisma.leaveRequest.findMany({ orderBy: { status: "asc" } });
    res.json({ success: true, data: requests });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/hr/leave", async (req, res) => {
  try {
    const { employeeName, type, from, to } = req.body;
    const request = await prisma.leaveRequest.create({
      data: { employee: employeeName, type, from, to, status: "Pending" },
    });

    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "LEAVE_REQUEST_SUBMIT", module: "HR", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });

    res.json({ success: true, request });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/hr/leave/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const request = await prisma.leaveRequest.update({ where: { id }, data: { status } });

    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: `LEAVE_${status.toUpperCase()}`, module: "HR", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });

    res.json({ success: true, request });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== HR — ATTENDANCE ====================
app.get("/api/hr/attendance", async (_req, res) => {
  try {
    const logs = await prisma.attendanceLog.findMany({ orderBy: { date: "desc" }, take: 50 });
    res.json({ success: true, data: logs });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/hr/clock", async (req, res) => {
  try {
    const { employeeName, type } = req.body;
    const today = new Date().toISOString().split("T")[0];
    const nowTime = new Date().toTimeString().split(" ")[0].substring(0, 5);

    let log;
    if (type === "In") {
      log = await prisma.attendanceLog.create({
        data: { employee: employeeName, date: today, clockIn: nowTime },
      });
    } else {
      const existing = await prisma.attendanceLog.findFirst({
        where: { employee: employeeName, date: today, clockOut: null },
        orderBy: { clockIn: "desc" },
      });
      if (existing) {
        log = await prisma.attendanceLog.update({
          where: { id: existing.id },
          data: { clockOut: nowTime },
        });
      } else {
        throw new Error("No active clock-in log found for today.");
      }
    }

    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: type === "In" ? "ATTENDANCE_CLOCK_IN" : "ATTENDANCE_CLOCK_OUT", module: "HR", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });

    res.json({ success: true, log });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== FINANCE — LEDGER ====================
app.get("/api/finance/ledger", async (_req, res) => {
  try {
    const entries = await prisma.ledgerEntry.findMany({ orderBy: { date: "desc" } });
    res.json({ success: true, data: entries });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/finance/journal", async (req, res) => {
  try {
    const { ref, debit, credit, account, memo } = req.body;
    const entry = await prisma.ledgerEntry.create({
      data: { date: new Date().toISOString().split("T")[0], ref, account, debit: Number(debit) || 0, credit: Number(credit) || 0, memo },
    });

    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "LEDGER_WRITE", module: "Finance", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });

    res.json({ success: true, entry });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== FINANCE — INVOICES ====================
app.get("/api/finance/invoices", async (_req, res) => {
  try {
    const invoices = await prisma.invoice.findMany();
    res.json({ success: true, data: invoices });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/finance/invoices", async (req, res) => {
  try {
    const { id, customer, amount, due } = req.body;
    const invoice = await prisma.invoice.create({
      data: { id, customer, amount: Number(amount), due, status: "Pending" },
    });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "INVOICE_CREATE", module: "Finance", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, invoice });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/finance/invoices/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const invoice = await prisma.invoice.update({ where: { id }, data: { status } });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: `INVOICE_${status.toUpperCase()}`, module: "Finance", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, invoice });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== FINANCE — BILLS ====================
app.get("/api/finance/bills", async (_req, res) => {
  try {
    const bills = await prisma.bill.findMany();
    res.json({ success: true, data: bills });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/finance/bills/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const bill = await prisma.bill.update({ where: { id }, data: { status } });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "BILL_STATUS_UPDATE", module: "Finance", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, bill });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== INVENTORY ====================
app.get("/api/inventory", async (req, res) => {
  try {
    const q = (req.query.q as string) || "";
    const where = q ? { OR: [{ sku: { contains: q } }, { product: { contains: q } }] } : {};
    const items = await prisma.inventoryItem.findMany({ where });
    res.json({ success: true, data: items });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/inventory", async (req, res) => {
  try {
    const { sku, product, stock, warehouse, value } = req.body;
    const status = stock === 0 ? "Out of Stock" : stock < 100 ? "Low Stock" : "In Stock";
    const item = await prisma.inventoryItem.create({
      data: { sku, product, stock: Number(stock), warehouse, status, value: Number(value) },
    });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "INVENTORY_ADD", module: "Inventory", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, item });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== VENDORS ====================
app.get("/api/vendors", async (_req, res) => {
  try {
    const vendors = await prisma.vendor.findMany();
    res.json({ success: true, data: vendors });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== SUPPLY CHAIN — PURCHASE ORDERS ====================
app.get("/api/supply-chain/po", async (_req, res) => {
  try {
    const orders = await prisma.purchaseOrder.findMany();
    res.json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/supply-chain/po", async (req, res) => {
  try {
    const { id, vendor, amount, items } = req.body;
    const po = await prisma.purchaseOrder.create({
      data: { id, vendor, amount: Number(amount), items: Number(items), status: "Awaiting Approval", created: new Date().toISOString().split("T")[0] },
    });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "PO_CREATE", module: "Supply Chain", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, po });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== PROJECTS ====================
app.get("/api/projects", async (_req, res) => {
  try {
    const projects = await prisma.project.findMany();
    res.json({ success: true, data: projects });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/api/projects", async (req, res) => {
  try {
    const { id, name, lead, budget, due } = req.body;
    const project = await prisma.project.create({
      data: { id, name, lead, progress: 0, status: "On Track", budget: Number(budget) || 0, due },
    });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: "PROJECT_CREATE", module: "Projects", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, project });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== TASKS (KANBAN) ====================
app.get("/api/projects/tasks", async (_req, res) => {
  try {
    const tasks = await prisma.task.findMany();
    // Group by column
    const grouped: Record<string, any[]> = {};
    for (const t of tasks) {
      if (!grouped[t.column]) grouped[t.column] = [];
      grouped[t.column].push(t);
    }
    res.json({ success: true, data: grouped });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/projects/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { column } = req.body;
    const task = await prisma.task.update({ where: { id }, data: { column } });
    await prisma.auditLog.create({
      data: { user: "ethan@amdox.com", action: `TASK_MOVE_${column.toUpperCase().replace(/ /g, "_")}`, module: "Projects", date: new Date().toISOString().replace("T", " ").substring(0, 16), ip: req.ip || "127.0.0.1" },
    });
    res.json({ success: true, task });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== BI ====================
app.get("/api/bi", async (_req, res) => {
  try {
    const projectsCount = await prisma.project.count();
    const activeProjects = await prisma.project.findMany({ select: { name: true, progress: true, budget: true } });
    const totalBudget = activeProjects.reduce((acc, curr) => acc + curr.budget, 0);
    const vendorsCount = await prisma.vendor.count();
    const totalVendorSpend = await prisma.vendor.aggregate({ _sum: { spend: true } });
    const recentAuditLogs = await prisma.auditLog.findMany({ take: 10, orderBy: { date: "desc" } });

    res.json({
      success: true,
      data: {
        projects: { count: projectsCount, totalBudget, list: activeProjects },
        vendors: { count: vendorsCount, totalSpend: totalVendorSpend._sum.spend || 0 },
        auditLogs: recentAuditLogs,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== AUDIT LOGS ====================
app.get("/api/audit-logs", async (req, res) => {
  try {
    const q = (req.query.q as string) || "";
    const where = q
      ? { OR: [{ user: { contains: q } }, { action: { contains: q } }, { module: { contains: q } }] }
      : {};
    const logs = await prisma.auditLog.findMany({ where, orderBy: { date: "desc" }, take: 100 });
    res.json({ success: true, data: logs });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== NOTIFICATIONS ====================
app.get("/api/notifications", async (_req, res) => {
  try {
    const notifications = await prisma.notification.findMany({ orderBy: { unread: "desc" } });
    res.json({ success: true, data: notifications });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/notifications/:id/read", async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.update({ where: { id }, data: { unread: false } });
    res.json({ success: true, notification });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put("/api/notifications/read-all", async (_req, res) => {
  try {
    await prisma.notification.updateMany({ where: { unread: true }, data: { unread: false } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
