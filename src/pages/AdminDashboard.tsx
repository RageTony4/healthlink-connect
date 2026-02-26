import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Save, Plus, Pencil, Trash2, UserPlus, Users, Stethoscope, CalendarIcon, Settings } from "lucide-react";
import { Service, Doctor } from "@/data/mock-data";

const AdminDashboard = () => {
  const {
    hospitals, selectedHospitalId, updateHospitalProfile,
    addService, updateService, deleteService,
    addDoctor, deleteDoctor, appointments, updateAppointmentStatus,
  } = useApp();

  const hospital = hospitals.find((h) => h.id === selectedHospitalId);
  const [tab, setTab] = useState<"profile" | "services" | "staff" | "appointments">("profile");

  // Profile form
  const [name, setName] = useState(hospital?.name || "");
  const [address, setAddress] = useState(hospital?.address || "");
  const [phone, setPhone] = useState(hospital?.phone || "");
  const [email, setEmail] = useState(hospital?.email || "");
  const [hours, setHours] = useState(hospital?.operatingHours || "");

  // Service dialog
  const [svcOpen, setSvcOpen] = useState(false);
  const [editSvc, setEditSvc] = useState<Service | null>(null);
  const [svcName, setSvcName] = useState("");
  const [svcCat, setSvcCat] = useState("");
  const [svcFee, setSvcFee] = useState("");

  // Doctor dialog
  const [docOpen, setDocOpen] = useState(false);
  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("");
  const [docQual, setDocQual] = useState("");

  if (!hospital) return <p className="p-8 text-muted-foreground">Select a hospital.</p>;

  const hospitalAppointments = appointments.filter((a) => a.hospitalId === hospital.id);

  const handleSaveProfile = () => {
    updateHospitalProfile(hospital.id, { name, address, phone, email, operatingHours: hours });
    toast({ title: "Profile Updated ✅" });
  };

  const openAddService = () => {
    setEditSvc(null);
    setSvcName(""); setSvcCat(""); setSvcFee("");
    setSvcOpen(true);
  };

  const openEditService = (s: Service) => {
    setEditSvc(s);
    setSvcName(s.name); setSvcCat(s.category); setSvcFee(String(s.fee));
    setSvcOpen(true);
  };

  const handleSaveService = () => {
    const fee = Number(svcFee);
    if (!svcName || !svcCat || isNaN(fee)) return;
    if (editSvc) {
      updateService(hospital.id, { ...editSvc, name: svcName, category: svcCat, fee });
    } else {
      addService(hospital.id, { id: `s-${Date.now()}`, name: svcName, category: svcCat, fee });
    }
    setSvcOpen(false);
    toast({ title: editSvc ? "Service Updated" : "Service Added" });
  };

  const handleAddDoctor = () => {
    if (!docName || !docSpec) return;
    addDoctor(hospital.id, { id: `d-${Date.now()}`, name: docName, specialty: docSpec, qualifications: docQual });
    setDocOpen(false);
    setDocName(""); setDocSpec(""); setDocQual("");
    toast({ title: "Doctor Added" });
  };

  const sideItems = [
    { key: "profile" as const, label: "Profile Settings", icon: Settings },
    { key: "services" as const, label: "Services & Fees", icon: Stethoscope },
    { key: "staff" as const, label: "Staff Roster", icon: Users },
    { key: "appointments" as const, label: "Appointments Desk", icon: CalendarIcon },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="p-4 border-b border-sidebar-border">
          <h2 className="text-lg font-bold text-sidebar-primary-foreground">Hospital Admin</h2>
          <p className="text-xs text-sidebar-foreground/70 truncate">{hospital.name}</p>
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

      {/* Mobile tabs */}
      <div className="flex-1 flex flex-col">
        <div className="md:hidden flex overflow-x-auto border-b bg-card">
          {sideItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                tab === key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-8">
          {tab === "profile" && (
            <Card>
              <CardHeader><CardTitle>Hospital Profile</CardTitle></CardHeader>
              <CardContent className="space-y-4 max-w-lg">
                <div><label className="text-sm font-medium">Name</label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div><label className="text-sm font-medium">Address</label><Input value={address} onChange={(e) => setAddress(e.target.value)} /></div>
                <div><label className="text-sm font-medium">Phone</label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                <div><label className="text-sm font-medium">Email</label><Input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div><label className="text-sm font-medium">Operating Hours</label><Input value={hours} onChange={(e) => setHours(e.target.value)} /></div>
                <Button onClick={handleSaveProfile}><Save className="mr-2 h-4 w-4" /> Save Changes</Button>
              </CardContent>
            </Card>
          )}

          {tab === "services" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">Services & Fees</h2>
                <Button onClick={openAddService}><Plus className="mr-2 h-4 w-4" /> Add Service</Button>
              </div>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Service</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Fee (KES)</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hospital.services.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell><Badge variant="secondary">{s.category}</Badge></TableCell>
                          <TableCell className="text-right">{s.fee.toLocaleString()}</TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" variant="ghost" onClick={() => openEditService(s)}><Pencil className="h-4 w-4" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => { deleteService(hospital.id, s.id); toast({ title: "Service Deleted" }); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}

          {tab === "staff" && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground">Staff Roster</h2>
                <Button onClick={() => setDocOpen(true)}><UserPlus className="mr-2 h-4 w-4" /> Add Doctor</Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {hospital.staff.map((d) => (
                  <Card key={d.id}>
                    <CardContent className="p-5 flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-foreground">{d.name}</h4>
                        <p className="text-sm text-primary">{d.specialty}</p>
                        <p className="text-xs text-muted-foreground mt-1">{d.qualifications}</p>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => { deleteDoctor(hospital.id, d.id); toast({ title: "Doctor Removed" }); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {tab === "appointments" && (
            <>
              <h2 className="text-xl font-bold text-foreground mb-4">Appointments Desk</h2>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hospitalAppointments.length === 0 ? (
                        <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No appointments yet.</TableCell></TableRow>
                      ) : hospitalAppointments.map((a) => (
                        <TableRow key={a.id}>
                          <TableCell className="font-medium">{a.patientName}</TableCell>
                          <TableCell>{a.service}</TableCell>
                          <TableCell>{a.date}</TableCell>
                          <TableCell>{a.time}</TableCell>
                          <TableCell><Badge variant={a.status === "confirmed" ? "default" : "secondary"}>{a.status}</Badge></TableCell>
                          <TableCell className="text-right space-x-2">
                            {a.status !== "confirmed" && (
                              <Button size="sm" variant="outline" onClick={() => { updateAppointmentStatus(a.id, "confirmed"); toast({ title: "Appointment Confirmed" }); }}>Confirm</Button>
                            )}
                            <Button size="sm" variant="ghost" onClick={() => { updateAppointmentStatus(a.id, "rescheduled"); toast({ title: "Marked as Rescheduled" }); }}>Reschedule</Button>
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

      {/* Service Dialog */}
      <Dialog open={svcOpen} onOpenChange={setSvcOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editSvc ? "Edit Service" : "Add Service"}</DialogTitle>
            <DialogDescription>Fill in the service details below.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><label className="text-sm font-medium">Service Name</label><Input value={svcName} onChange={(e) => setSvcName(e.target.value)} /></div>
            <div><label className="text-sm font-medium">Category</label><Input value={svcCat} onChange={(e) => setSvcCat(e.target.value)} /></div>
            <div><label className="text-sm font-medium">Fee (KES)</label><Input type="number" value={svcFee} onChange={(e) => setSvcFee(e.target.value)} /></div>
          </div>
          <DialogFooter><Button onClick={handleSaveService}>{editSvc ? "Update" : "Add"} Service</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Doctor Dialog */}
      <Dialog open={docOpen} onOpenChange={setDocOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Doctor</DialogTitle>
            <DialogDescription>Enter the doctor's information.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><label className="text-sm font-medium">Full Name</label><Input value={docName} onChange={(e) => setDocName(e.target.value)} /></div>
            <div><label className="text-sm font-medium">Specialty</label><Input value={docSpec} onChange={(e) => setDocSpec(e.target.value)} /></div>
            <div><label className="text-sm font-medium">Qualifications</label><Input value={docQual} onChange={(e) => setDocQual(e.target.value)} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddDoctor}>Add Doctor</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
