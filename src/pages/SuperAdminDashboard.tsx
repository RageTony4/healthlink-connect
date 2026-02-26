import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Building2, Users, CalendarIcon, Search, CheckCircle, XCircle, BarChart3 } from "lucide-react";
import { useState } from "react";

const SuperAdminDashboard = () => {
  const { hospitals, pendingHospitals, approveHospital, rejectHospital, appointments, totalSearches } = useApp();
  const [tab, setTab] = useState<"metrics" | "verification">("metrics");

  const totalDoctors = hospitals.reduce((sum, h) => sum + h.staff.length, 0);
  const verifiedCount = hospitals.filter((h) => h.verified).length;

  const sideItems = [
    { key: "metrics" as const, label: "Global Metrics", icon: BarChart3 },
    { key: "verification" as const, label: "Hospital Verification", icon: CheckCircle },
  ];

  return (
    <div className="flex min-h-screen">
      <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="p-4 border-b border-sidebar-border">
          <h2 className="text-lg font-bold text-sidebar-primary-foreground">Super Admin</h2>
          <p className="text-xs text-sidebar-foreground/70">Platform Governance</p>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {sideItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                tab === key ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <div className="md:hidden flex border-b bg-card">
          {sideItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors ${
                tab === key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-8">
          {tab === "metrics" && (
            <>
              <h2 className="text-xl font-bold text-foreground mb-6">Platform Overview</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="rounded-xl bg-primary/10 p-3"><Building2 className="h-6 w-6 text-primary" /></div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{verifiedCount}</p>
                      <p className="text-sm text-muted-foreground">Verified Hospitals</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="rounded-xl bg-success/10 p-3"><Users className="h-6 w-6 text-success" /></div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{totalDoctors}</p>
                      <p className="text-sm text-muted-foreground">Listed Doctors</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="rounded-xl bg-primary/10 p-3"><CalendarIcon className="h-6 w-6 text-primary" /></div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{appointments.length}</p>
                      <p className="text-sm text-muted-foreground">Total Bookings</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="rounded-xl bg-success/10 p-3"><Search className="h-6 w-6 text-success" /></div>
                    <div>
                      <p className="text-2xl font-bold text-foreground">{totalSearches}</p>
                      <p className="text-sm text-muted-foreground">Patient Searches</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card className="mt-6">
                <CardHeader><CardTitle>Pending Applications</CardTitle></CardHeader>
                <CardContent>
                  <Badge variant="secondary">{pendingHospitals.length} pending</Badge>
                </CardContent>
              </Card>
            </>
          )}

          {tab === "verification" && (
            <>
              <h2 className="text-xl font-bold text-foreground mb-4">Hospital Verification</h2>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Hospital Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingHospitals.length === 0 ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No pending applications.</TableCell></TableRow>
                      ) : pendingHospitals.map((ph) => (
                        <TableRow key={ph.id}>
                          <TableCell className="font-medium">{ph.name}</TableCell>
                          <TableCell>{ph.location}</TableCell>
                          <TableCell>{ph.submittedDate}</TableCell>
                          <TableCell className="text-sm">{ph.email}</TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" onClick={() => { approveHospital(ph.id); toast({ title: `${ph.name} Approved ✅` }); }}>
                              <CheckCircle className="mr-1 h-4 w-4" /> Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => { rejectHospital(ph.id); toast({ title: `${ph.name} Rejected` }); }}>
                              <XCircle className="mr-1 h-4 w-4" /> Reject
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
