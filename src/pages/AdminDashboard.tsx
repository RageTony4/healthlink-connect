import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Save, Plus, Pencil, Trash2, UserPlus, Users, Stethoscope, CalendarIcon, Settings, Building2, ImageIcon, Globe, MessageCircle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import HospitalImageUpload from "@/components/admin/HospitalImageUpload";
import { useCreateConversation } from "@/hooks/useChat";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const createConversation = useCreateConversation();
  const [tab, setTab] = useState<"profile" | "services" | "staff" | "appointments" | "gallery">("profile");

  // Fetch hospital for this admin
  const { data: hospital } = useQuery({
    queryKey: ["admin-hospital", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("hospitals").select("*").eq("admin_user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: services = [] } = useQuery({
    queryKey: ["admin-services", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase.from("services").select("*").eq("hospital_id", hospital!.id);
      return data || [];
    },
    enabled: !!hospital,
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ["admin-doctors", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase.from("doctors").select("*").eq("hospital_id", hospital!.id);
      return data || [];
    },
    enabled: !!hospital,
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ["admin-appointments", hospital?.id],
    queryFn: async () => {
      const { data } = await supabase.from("appointments").select("*").eq("hospital_id", hospital!.id).order("date", { ascending: false });
      return data || [];
    },
    enabled: !!hospital,
  });

  // Profile form
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [hours, setHours] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [profileLoaded, setProfileLoaded] = useState(false);

  if (hospital && !profileLoaded) {
    setName((hospital as any).name);
    setAddress((hospital as any).address);
    setPhone((hospital as any).phone);
    setEmail((hospital as any).email);
    setHours((hospital as any).operating_hours);
    setWebsiteUrl((hospital as any).website_url || "");
    setProfileLoaded(true);
  }

  // Service dialog
  const [svcOpen, setSvcOpen] = useState(false);
  const [editSvc, setEditSvc] = useState<any>(null);
  const [svcName, setSvcName] = useState("");
  const [svcCat, setSvcCat] = useState("");
  const [svcFee, setSvcFee] = useState("");

  // Doctor dialog
  const [docOpen, setDocOpen] = useState(false);
  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("");
  const [docQual, setDocQual] = useState("");

  if (!hospital) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-bold mb-2">No Hospital Assigned</h2>
            <p className="text-muted-foreground">You don't have a hospital assigned to your account yet. Contact the platform administrator.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSaveProfile = async () => {
    await supabase.from("hospitals").update({ name, address, phone, email, operating_hours: hours, website_url: websiteUrl } as any).eq("id", hospital.id);
    queryClient.invalidateQueries({ queryKey: ["admin-hospital"] });
    toast({ title: "Profile Updated ✅" });
  };

  const openAddService = () => { setEditSvc(null); setSvcName(""); setSvcCat(""); setSvcFee(""); setSvcOpen(true); };
  const openEditService = (s: any) => { setEditSvc(s); setSvcName(s.name); setSvcCat(s.category); setSvcFee(String(s.fee)); setSvcOpen(true); };

  const handleSaveService = async () => {
    const fee = Number(svcFee);
    if (!svcName || !svcCat || isNaN(fee)) return;
    if (editSvc) {
      await supabase.from("services").update({ name: svcName, category: svcCat, fee } as any).eq("id", editSvc.id);
    } else {
      await supabase.from("services").insert({ hospital_id: hospital.id, name: svcName, category: svcCat, fee } as any);
    }
    queryClient.invalidateQueries({ queryKey: ["admin-services"] });
    setSvcOpen(false);
    toast({ title: editSvc ? "Service Updated" : "Service Added" });
  };

  const handleDeleteService = async (id: string) => {
    await supabase.from("services").delete().eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-services"] });
    toast({ title: "Service Deleted" });
  };

  const handleAddDoctor = async () => {
    if (!docName || !docSpec) return;
    await supabase.from("doctors").insert({ hospital_id: hospital.id, name: docName, specialty: docSpec, qualifications: docQual } as any);
    queryClient.invalidateQueries({ queryKey: ["admin-doctors"] });
    setDocOpen(false);
    setDocName(""); setDocSpec(""); setDocQual("");
    toast({ title: "Doctor Added" });
  };

  const handleDeleteDoctor = async (id: string) => {
    await supabase.from("doctors").delete().eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-doctors"] });
    toast({ title: "Doctor Removed" });
  };

  const handleUpdateAppointment = async (id: string, status: string) => {
    await supabase.from("appointments").update({ status } as any).eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-appointments"] });
    toast({ title: status === "confirmed" ? "Appointment Confirmed" : "Marked as Rescheduled" });
  };

  const handleChatWithPatient = async (patientUserId: string, patientName: string) => {
    try {
      await createConversation.mutateAsync({
        type: "patient_hospital",
        title: `${(hospital as any).name} ↔ ${patientName}`,
        participantIds: [patientUserId],
      });
      navigate("/messages");
      toast({ title: `Chat started with ${patientName}` });
    } catch {
      toast({ title: "Failed to start chat", variant: "destructive" });
    }
  };

  const sideItems = [
    { key: "profile" as const, label: "Profile Settings", icon: Settings },
    { key: "services" as const, label: "Services & Fees", icon: Stethoscope },
    { key: "staff" as const, label: "Staff Roster", icon: Users },
    { key: "appointments" as const, label: "Appointments Desk", icon: CalendarIcon },
    { key: "gallery" as const, label: "Photos & Media", icon: ImageIcon },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="p-4 border-b border-sidebar-border">
          <h2 className="text-lg font-bold text-sidebar-primary-foreground">Hospital Admin</h2>
          <p className="text-xs text-sidebar-foreground/70 truncate">{(hospital as any).name}</p>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {sideItems.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                tab === key ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50"
              }`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <div className="md:hidden flex overflow-x-auto border-b bg-card scrollbar-hide">
          {sideItems.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 text-[10px] sm:text-sm whitespace-nowrap border-b-2 transition-colors min-w-[60px] ${
                tab === key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground"
              }`}>
              <Icon className="h-4 w-4" /> <span className="truncate">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {tab === "profile" && (
              <Card>
                <CardHeader><CardTitle>Hospital Profile</CardTitle></CardHeader>
                <CardContent className="space-y-4 max-w-lg">
                  <div><label className="text-sm font-semibold">Name</label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
                  <div><label className="text-sm font-semibold">Address</label><Input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1" /></div>
                  <div><label className="text-sm font-semibold">Phone</label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" /></div>
                  <div><label className="text-sm font-semibold">Email</label><Input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" /></div>
                  <div><label className="text-sm font-semibold">Operating Hours</label><Input value={hours} onChange={(e) => setHours(e.target.value)} className="mt-1" /></div>
                  <div>
                    <label className="text-sm font-semibold flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> Website URL</label>
                    <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://www.yourhospital.com" className="mt-1" />
                  </div>
                  <Button onClick={handleSaveProfile} className="font-semibold"><Save className="mr-2 h-4 w-4" /> Save Changes</Button>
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
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Service</TableHead>
                          <TableHead className="hidden sm:table-cell">Category</TableHead>
                          <TableHead className="text-right">Fee (KES)</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {services.map((s: any) => (
                          <TableRow key={s.id}>
                            <TableCell className="font-medium text-xs sm:text-sm">
                              {s.name}
                              <span className="block sm:hidden text-[10px] text-muted-foreground">{s.category}</span>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell"><Badge variant="secondary">{s.category}</Badge></TableCell>
                            <TableCell className="text-right text-xs sm:text-sm">{s.fee.toLocaleString()}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-0.5">
                                <Button size="sm" variant="ghost" onClick={() => openEditService(s)}><Pencil className="h-4 w-4" /></Button>
                                <Button size="sm" variant="ghost" onClick={() => handleDeleteService(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                              </div>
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
                  {doctors.map((d: any) => (
                    <Card key={d.id}>
                      <CardContent className="p-5 flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold text-foreground">{d.name}</h4>
                          <p className="text-sm text-primary font-medium">{d.specialty}</p>
                          <p className="text-xs text-muted-foreground mt-1">{d.qualifications}</p>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => handleDeleteDoctor(d.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}

            {tab === "gallery" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Hospital Photos & Facilities</h2>
                <HospitalImageUpload hospitalId={hospital.id} />
              </>
            )}

            {tab === "appointments" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Appointments Desk</h2>
                <Card>
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Patient</TableHead>
                          <TableHead className="hidden sm:table-cell">Service</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="hidden md:table-cell">Time</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {appointments.length === 0 ? (
                          <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No appointments yet.</TableCell></TableRow>
                        ) : appointments.map((a: any) => (
                          <TableRow key={a.id}>
                            <TableCell className="font-medium text-xs sm:text-sm">
                              {a.patient_name}
                              <span className="block sm:hidden text-[10px] text-muted-foreground">{a.service}</span>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm">{a.service}</TableCell>
                            <TableCell className="text-xs sm:text-sm">
                              {a.date}
                              <span className="block md:hidden text-[10px] text-muted-foreground">{a.time}</span>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">{a.time}</TableCell>
                            <TableCell><Badge variant={a.status === "confirmed" ? "default" : "secondary"} className="text-[10px] sm:text-xs">{a.status}</Badge></TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-0.5">
                                {a.status !== "confirmed" && <Button size="sm" variant="outline" className="text-xs h-7 px-2" onClick={() => handleUpdateAppointment(a.id, "confirmed")}>
                                  <span className="hidden sm:inline">Confirm</span><CheckCircle className="h-3.5 w-3.5 sm:hidden" />
                                </Button>}
                                <Button size="sm" variant="ghost" className="h-7 px-1.5" onClick={() => handleChatWithPatient(a.user_id, a.patient_name)} title="Chat">
                                  <MessageCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}
          </motion.div>
        </main>
      </div>

      {/* Service Dialog */}
      <Dialog open={svcOpen} onOpenChange={setSvcOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editSvc ? "Edit Service" : "Add Service"}</DialogTitle>
            <DialogDescription>Fill in the service details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div><label className="text-sm font-semibold">Service Name</label><Input value={svcName} onChange={(e) => setSvcName(e.target.value)} className="mt-1" /></div>
            <div><label className="text-sm font-semibold">Category</label><Input value={svcCat} onChange={(e) => setSvcCat(e.target.value)} className="mt-1" /></div>
            <div><label className="text-sm font-semibold">Fee (KES)</label><Input type="number" value={svcFee} onChange={(e) => setSvcFee(e.target.value)} className="mt-1" /></div>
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
            <div><label className="text-sm font-semibold">Full Name</label><Input value={docName} onChange={(e) => setDocName(e.target.value)} className="mt-1" /></div>
            <div><label className="text-sm font-semibold">Specialty</label><Input value={docSpec} onChange={(e) => setDocSpec(e.target.value)} className="mt-1" /></div>
            <div><label className="text-sm font-semibold">Qualifications</label><Input value={docQual} onChange={(e) => setDocQual(e.target.value)} className="mt-1" /></div>
          </div>
          <DialogFooter><Button onClick={handleAddDoctor}>Add Doctor</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
