"use client";

import { useState, useEffect } from "react";
import { Users, CalendarDays, UserCheck, Briefcase, Grid3x3, List, Plus, Search, MapPin, Mail, Check, X as XIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/AppShell";
import { KpiCard, SectionCard, StatusPill } from "@/components/erp/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useEmployees, useLeaveRequests, useCreateEmployee, useUpdateLeaveStatus, useClockInOut, useSubmitLeaveRequest } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function HR() {
  const [tab, setTab] = useState("dashboard");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [clockedIn, setClockedIn] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Data fetching
  const { data: employees = [] } = useEmployees(q);
  const { data: leaveRequests = [] } = useLeaveRequests();

  // Mutations
  const createEmp = useCreateEmployee();
  const updateLeave = useUpdateLeaveStatus();
  const clock = useClockInOut();
  const submitLeave = useSubmitLeaveRequest();

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAddEmployee = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
    createEmp.mutate(
      { id, name: fd.get("name") as string, role: fd.get("role") as string, dept: fd.get("dept") as string, email: fd.get("email") as string, location: fd.get("location") as string },
      { onSuccess: () => { setAddOpen(false); toast.success("Employee added"); } }
    );
  };

  const handleLeaveSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    submitLeave.mutate(
      {
        employeeName: fd.get("employeeName") as string,
        type: fd.get("type") as string,
        from: fd.get("from") as string,
        to: fd.get("to") as string,
      },
      {
        onSuccess: () => {
          setLeaveOpen(false);
          toast.success("Leave request submitted successfully!");
        },
      }
    );
  };

  const handleClock = () => {
    const type = clockedIn ? "Out" : "In";
    clock.mutate({ name: "Ethan Walker", type }, {
      onSuccess: () => {
        setClockedIn(!clockedIn);
        toast.success(`Clocked ${type.toLowerCase()} successfully`);
      },
    });
  };

  const deptData = [
    { d: "Engineering", c: employees.filter((e: any) => e.dept === "Engineering").length || 412, pct: 100 },
    { d: "Operations", c: employees.filter((e: any) => e.dept === "Operations").length || 286, pct: 70 },
    { d: "Product", c: employees.filter((e: any) => e.dept === "Product").length || 198, pct: 48 },
    { d: "Marketing", c: employees.filter((e: any) => e.dept === "Marketing").length || 96, pct: 23 },
    { d: "Finance", c: employees.filter((e: any) => e.dept === "Finance").length || 78, pct: 19 },
    { d: "People", c: employees.filter((e: any) => e.dept === "People").length || 54, pct: 13 },
  ];

  return (
    <div>
      <PageHeader
        title="Human Resources"
        subtitle="Employee directory, attendance, leave and people analytics."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "HR" }]}
        actions={
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Add employee</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Employee</DialogTitle></DialogHeader>
              <form onSubmit={handleAddEmployee} className="space-y-3">
                <div><Label>Full Name</Label><Input name="name" required className="mt-1" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Role</Label><Input name="role" required className="mt-1" /></div>
                  <div><Label>Department</Label><Input name="dept" required className="mt-1" /></div>
                </div>
                <div><Label>Email</Label><Input name="email" type="email" required className="mt-1" /></div>
                <div><Label>Location</Label><Input name="location" required className="mt-1" /></div>
                <Button type="submit" className="w-full" disabled={createEmp.isPending}>{createEmp.isPending ? "Adding..." : "Add Employee"}</Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="directory">Directory</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-5 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KpiCard label="Employees" value={String(employees.length || "1,284")} delta={2.1} icon={<Users className="h-4 w-4" />} />
            <KpiCard label="Attendance Today" value="94.2%" delta={0.8} icon={<UserCheck className="h-4 w-4" />} accent="success" />
            <KpiCard label="Leave Requests" value={String(leaveRequests.filter((l: any) => l.status === "Pending").length)} delta={-2} icon={<CalendarDays className="h-4 w-4" />} accent="warning" />
            <KpiCard label="Open Positions" value="18" delta={3} icon={<Briefcase className="h-4 w-4" />} />
          </div>
          <SectionCard title="Headcount by Department">
            <div className="space-y-3">
              {deptData.map((r) => (
                <div key={r.d} className="grid grid-cols-[120px_1fr_60px] items-center gap-3">
                  <div className="text-sm font-medium">{r.d}</div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden"><div className="h-full gradient-primary" style={{ width: `${r.pct}%` }} /></div>
                  <div className="text-sm text-right tabular-nums">{r.c}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="directory" className="mt-5">
          <SectionCard title="Employee Directory" subtitle={`${employees.length} employees`} action={
            <div className="flex items-center gap-2">
              <div className="relative"><Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people" className="pl-8 h-8 w-48" /></div>
              <div className="flex rounded-md border border-border p-0.5">
                <button onClick={() => setView("grid")} className={cn("p-1.5 rounded cursor-pointer", view === "grid" && "bg-accent")}><Grid3x3 className="h-3.5 w-3.5" /></button>
                <button onClick={() => setView("list")} className={cn("p-1.5 rounded cursor-pointer", view === "list" && "bg-accent")}><List className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          }>
            {view === "grid" ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {employees.map((e: any) => (
                  <div key={e.id} className="p-4 rounded-lg border border-border hover:border-primary/40 hover:shadow-sm transition-all">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-11 w-11"><AvatarFallback className="bg-primary/15 text-primary text-sm font-medium">{e.name.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback></Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-sm truncate">{e.name}</div>
                        <div className="text-xs text-muted-foreground truncate">{e.role}</div>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5 truncate"><Mail className="h-3 w-3" />{e.email}</div>
                      <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{e.location}</div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-muted">{e.dept}</span>
                      <StatusPill status={e.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>Employee</TableHead><TableHead>Role</TableHead><TableHead>Department</TableHead><TableHead>Location</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {employees.map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-[10px] bg-accent">{e.name.split(" ").map((n: string) => n[0]).join("")}</AvatarFallback></Avatar><div><div className="font-medium text-sm">{e.name}</div><div className="text-xs text-muted-foreground">{e.id}</div></div></div></TableCell>
                      <TableCell className="text-sm">{e.role}</TableCell>
                      <TableCell className="text-sm">{e.dept}</TableCell>
                      <TableCell className="text-sm">{e.location}</TableCell>
                      <TableCell><StatusPill status={e.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </SectionCard>
        </TabsContent>

        <TabsContent value="leave" className="mt-5">
          <SectionCard
            title="Leave Requests"
            subtitle="Pending approvals shown first"
            action={
              <Dialog open={leaveOpen} onOpenChange={setLeaveOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1.5" />New Leave Request
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>New Leave Request</DialogTitle></DialogHeader>
                  <form onSubmit={handleLeaveSubmit} className="space-y-3">
                    <div>
                      <Label htmlFor="employeeName">Employee Name</Label>
                      <Input id="employeeName" name="employeeName" required className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="type">Leave Type</Label>
                      <select id="type" name="type" className="w-full mt-1.5 p-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring">
                        <option value="Vacation">Vacation</option>
                        <option value="Sick Leave">Sick Leave</option>
                        <option value="Parental Leave">Parental Leave</option>
                        <option value="Unpaid Leave">Unpaid Leave</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label htmlFor="from">Start Date</Label><Input id="from" name="from" type="date" required className="mt-1" /></div>
                      <div><Label htmlFor="to">End Date</Label><Input id="to" name="to" type="date" required className="mt-1" /></div>
                    </div>
                    <Button type="submit" className="w-full" disabled={submitLeave.isPending}>
                      {submitLeave.isPending ? "Submitting..." : "Submit Leave Request"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            }
          >
            <Table>
              <TableHeader><TableRow><TableHead>Request</TableHead><TableHead>Employee</TableHead><TableHead>Type</TableHead><TableHead>From</TableHead><TableHead>To</TableHead><TableHead>Status</TableHead><TableHead></TableHead></TableRow></TableHeader>
              <TableBody>
                {leaveRequests.map((l: any) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono text-xs">{l.id}</TableCell>
                    <TableCell className="font-medium text-sm">{l.employee}</TableCell>
                    <TableCell className="text-sm">{l.type}</TableCell>
                    <TableCell className="text-sm">{l.from}</TableCell>
                    <TableCell className="text-sm">{l.to}</TableCell>
                    <TableCell><StatusPill status={l.status} /></TableCell>
                    <TableCell>
                      {l.status === "Pending" ? (
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="text-xs text-success" onClick={() => updateLeave.mutate({ id: l.id, status: "Approved" }, { onSuccess: () => toast.success(`Leave ${l.id} approved`) })}><Check className="h-3.5 w-3.5 mr-1" />Approve</Button>
                          <Button variant="ghost" size="sm" className="text-xs text-destructive" onClick={() => updateLeave.mutate({ id: l.id, status: "Rejected" }, { onSuccess: () => toast.success(`Leave ${l.id} rejected`) })}><XIcon className="h-3.5 w-3.5 mr-1" />Reject</Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Reviewed</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </TabsContent>

        <TabsContent value="attendance" className="mt-5">
          <div className="grid lg:grid-cols-3 gap-4">
            <SectionCard title="Clock In/Out" className="lg:col-span-1">
              <div className="text-center py-6">
                <div className="text-4xl font-semibold tabular-nums">{currentTime.toLocaleTimeString()}</div>
                <div className="text-xs text-muted-foreground mt-1">{currentTime.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
                <Button
                  className={cn("mt-6 w-full", clockedIn ? "bg-destructive hover:bg-destructive/90" : "bg-success hover:bg-success/90", "text-white")}
                  onClick={handleClock}
                  disabled={clock.isPending}
                >
                  {clock.isPending ? "Processing..." : clockedIn ? "Clock Out" : "Clock In"}
                </Button>
                <div className="mt-4 text-xs text-muted-foreground">Status: <span className="font-medium text-foreground">{clockedIn ? "Clocked In" : "Not Clocked In"}</span></div>
              </div>
            </SectionCard>
            <SectionCard title="This Week" subtitle="Avg 8h 12m / day" className="lg:col-span-2">
              <div className="grid grid-cols-7 gap-2">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => {
                  const hrs = [8.2, 8.5, 7.9, 8.4, 8.1, 0, 0][i];
                  const pct = (hrs / 9) * 100;
                  return (
                    <div key={d} className="text-center">
                      <div className="h-32 rounded-md bg-muted relative overflow-hidden">
                        <div className="absolute bottom-0 left-0 right-0 gradient-primary" style={{ height: `${pct}%` }} />
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-1.5">{d}</div>
                      <div className="text-xs font-medium tabular-nums">{hrs ? `${hrs}h` : "—"}</div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
