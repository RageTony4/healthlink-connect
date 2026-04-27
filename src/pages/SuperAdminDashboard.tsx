import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Building2, Users, CalendarIcon, Search, CheckCircle, XCircle, BarChart3, TrendingUp, Shield, Trash2, ScrollText, Eye, MessageCircle } from "lucide-react";
import SuperAdminAnalytics from "@/components/SuperAdminAnalytics";
import ActivityLogPanel from "@/components/ActivityLogPanel";
import PatientProfileDialog from "@/components/admin/PatientProfileDialog";
import DeletePatientDialog from "@/components/admin/DeletePatientDialog";
import { logActivity, LOG_ACTIONS } from "@/hooks/useActivityLog";
import { useCreateConversation } from "@/hooks/useChat";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const SuperAdminDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const createConversation = useCreateConversation();
  const [tab, setTab] = useState<"metrics" | "verification" | "roles" | "hospitals" | "patients" | "logs">("metrics");
  const [roleSearch, setRoleSearch] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ user_id: string; full_name: string } | null>(null);

  const { data: hospitals = [] } = useQuery({
    queryKey: ["sa-hospitals"],
    queryFn: async () => {
      const { data } = await supabase.from("hospitals").select("*");
      return data || [];
    },
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ["sa-doctors"],
    queryFn: async () => {
      const { data } = await supabase.from("doctors").select("id");
      return data || [];
    },
  });

  const { data: appointmentCount = 0 } = useQuery({
    queryKey: ["sa-appointments-count"],
    queryFn: async () => {
      const { count } = await supabase.from("appointments").select("id", { count: "exact", head: true });
      return count || 0;
    },
  });

  const { data: pendingHospitals = [] } = useQuery({
    queryKey: ["sa-pending"],
    queryFn: async () => {
      const { data } = await supabase.from("pending_hospitals").select("*").order("submitted_date", { ascending: false });
      return data || [];
    },
  });

  const { data: usersWithRoles = [] } = useQuery({
    queryKey: ["sa-users-roles", roleSearch],
    queryFn: async () => {
      let profilesQuery = supabase.from("profiles").select("user_id, full_name");
      if (roleSearch.trim()) {
        profilesQuery = profilesQuery.ilike("full_name", `%${roleSearch.trim()}%`);
      }
      const { data: profiles } = await profilesQuery.limit(50);
      if (!profiles || profiles.length === 0) return [];

      const userIds = profiles.map((p: any) => p.user_id);
      const { data: roles } = await supabase.from("user_roles").select("user_id, role").in("user_id", userIds);

      return profiles.map((p: any) => ({
        user_id: p.user_id,
        full_name: p.full_name || "Unnamed User",
        roles: (roles || []).filter((r: any) => r.user_id === p.user_id).map((r: any) => r.role),
      }));
    },
    enabled: tab === "roles",
  });

  // Patient list query
  const { data: patients = [], isLoading: patientsLoading } = useQuery({
    queryKey: ["sa-patients", patientSearch],
    queryFn: async () => {
      // Get users with patient role
      const { data: patientRoles } = await supabase.from("user_roles").select("user_id").eq("role", "patient" as any);
      if (!patientRoles || patientRoles.length === 0) return [];

      const userIds = patientRoles.map((r: any) => r.user_id);
      let profilesQuery = supabase.from("profiles").select("user_id, full_name, avatar_url, created_at").in("user_id", userIds);
      if (patientSearch.trim()) {
        profilesQuery = profilesQuery.ilike("full_name", `%${patientSearch.trim()}%`);
      }
      const { data: profiles } = await profilesQuery.order("created_at", { ascending: false }).limit(50);

      // Get appointment counts
      const patientIds = (profiles || []).map((p: any) => p.user_id);
      const { data: apptCounts } = await supabase
        .from("appointments")
        .select("user_id")
        .in("user_id", patientIds);

      const countMap: Record<string, number> = {};
      (apptCounts || []).forEach((a: any) => { countMap[a.user_id] = (countMap[a.user_id] || 0) + 1; });

      return (profiles || []).map((p: any) => ({
        ...p,
        appointment_count: countMap[p.user_id] || 0,
      }));
    },
    enabled: tab === "patients",
  });

  const verifiedCount = hospitals.filter((h: any) => h.verified).length;

  const assignRole = async (userId: string, role: string) => {
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role } as any);
    if (error) {
      if (error.code === "23505") {
        toast({ title: "User already has this role", variant: "destructive" });
      } else {
        toast({ title: "Error assigning role", description: error.message, variant: "destructive" });
      }
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["sa-users-roles"] });
    logActivity(LOG_ACTIONS.ROLE_ASSIGNED, `Assigned role "${role}" to a user`, { target_user_id: userId, role });
    toast({ title: `Role "${role}" assigned successfully ✅` });
  };

  const removeRole = async (userId: string, role: string) => {
    if (role === "patient") {
      toast({ title: "Cannot remove patient role", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role as any);
    if (error) {
      toast({ title: "Error removing role", description: error.message, variant: "destructive" });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["sa-users-roles"] });
    logActivity(LOG_ACTIONS.ROLE_REMOVED, `Removed role "${role}" from a user`, { target_user_id: userId, role });
    toast({ title: `Role "${role}" removed` });
  };

  const approveHospital = async (ph: any) => {
    const { data: hospital } = await supabase.from("hospitals").insert({
      name: ph.name, address: ph.address, location: ph.location,
      phone: ph.phone, email: ph.email, verified: true,
      admin_user_id: ph.submitted_by || null,
    } as any).select("id").single();

    if (ph.submitted_by) {
      await supabase.from("user_roles").insert({
        user_id: ph.submitted_by,
        role: "hospital_admin" as any,
      });
    }

    await supabase.from("pending_hospitals").delete().eq("id", ph.id);
    queryClient.invalidateQueries({ queryKey: ["sa-pending"] });
    queryClient.invalidateQueries({ queryKey: ["sa-hospitals"] });
    logActivity(LOG_ACTIONS.HOSPITAL_APPROVED, `Approved hospital "${ph.name}"`, { hospital_name: ph.name });
    toast({ title: `${ph.name} Approved ✅`, description: ph.submitted_by ? "Hospital admin role assigned to submitter." : undefined });
  };

  const rejectHospital = async (ph: any) => {
    await supabase.from("pending_hospitals").delete().eq("id", ph.id);
    queryClient.invalidateQueries({ queryKey: ["sa-pending"] });
    logActivity(LOG_ACTIONS.HOSPITAL_REJECTED, `Rejected hospital "${ph.name}"`, { hospital_name: ph.name });
    toast({ title: `${ph.name} Rejected` });
  };

  const deleteHospital = async (hospital: any) => {
    if (!window.confirm(`Are you sure you want to permanently remove "${hospital.name}"? This will also delete all associated doctors, services, appointments, and reviews.`)) return;

    await supabase.from("doctors").delete().eq("hospital_id", hospital.id);
    await supabase.from("services").delete().eq("hospital_id", hospital.id);
    await supabase.from("appointments").delete().eq("hospital_id", hospital.id);
    await supabase.from("hospital_reviews").delete().eq("hospital_id", hospital.id);
    const { error } = await supabase.from("hospitals").delete().eq("id", hospital.id);

    if (error) {
      toast({ title: "Error removing hospital", description: error.message, variant: "destructive" });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["sa-hospitals"] });
    queryClient.invalidateQueries({ queryKey: ["sa-doctors"] });
    queryClient.invalidateQueries({ queryKey: ["sa-appointments-count"] });
    logActivity(LOG_ACTIONS.HOSPITAL_DELETED, `Removed hospital "${hospital.name}"`, { hospital_name: hospital.name });
    toast({ title: `"${hospital.name}" has been removed` });
  };

  const handleDeletePatient = async () => {
    if (!deleteTarget) return;
    const { data, error } = await supabase.functions.invoke("delete-patient", {
      body: { user_id: deleteTarget.user_id },
    });
    if (error || (data && data.error)) {
      toast({ title: "Error deleting patient", description: (data?.error || error?.message), variant: "destructive" });
      throw new Error("Delete failed");
    }
    queryClient.invalidateQueries({ queryKey: ["sa-patients"] });
    queryClient.invalidateQueries({ queryKey: ["sa-users-roles"] });
    logActivity("patient_deleted", `Deleted patient "${deleteTarget.full_name}"`, { target_user_id: deleteTarget.user_id });
    toast({ title: `Patient "${deleteTarget.full_name}" has been deleted` });
  };

  const handleChatWithPatient = async (patientUserId: string, patientName: string) => {
    try {
      const conv = await createConversation.mutateAsync({
        type: "admin_super",
        title: `Admin ↔ ${patientName}`,
        participantIds: [patientUserId],
      });
      navigate("/messages");
      toast({ title: `Chat started with ${patientName}` });
    } catch {
      toast({ title: "Failed to start chat", variant: "destructive" });
    }
  };

  const sideItems = [
    { key: "metrics" as const, label: "Global Metrics", icon: BarChart3 },
    { key: "hospitals" as const, label: "Manage Hospitals", icon: Building2 },
    { key: "patients" as const, label: "Manage Patients", icon: Users },
    { key: "verification" as const, label: "Hospital Verification", icon: CheckCircle },
    { key: "roles" as const, label: "User Roles", icon: Shield },
    { key: "logs" as const, label: "Activity Logs", icon: ScrollText },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="p-4 border-b border-sidebar-border">
          <h2 className="text-lg font-bold text-sidebar-primary-foreground">Super Admin</h2>
          <p className="text-xs text-sidebar-foreground/70">Platform Governance</p>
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
              className={`flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 px-2.5 sm:px-3 py-2 sm:py-3 text-[10px] sm:text-xs whitespace-nowrap border-b-2 transition-colors min-w-[50px] ${
                tab === key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground"
              }`}>
              <Icon className="h-4 w-4" /> <span className="truncate">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {tab === "metrics" && <SuperAdminAnalytics />}

            {tab === "hospitals" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Manage Hospitals</h2>
                <Card>
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="hidden sm:table-cell">Location</TableHead>
                          <TableHead className="hidden md:table-cell">Email</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {hospitals.length === 0 ? (
                          <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No hospitals found.</TableCell></TableRow>
                        ) : hospitals.map((h: any) => (
                          <TableRow key={h.id}>
                            <TableCell className="font-medium">{h.name}</TableCell>
                            <TableCell className="hidden sm:table-cell">{h.location}</TableCell>
                            <TableCell className="hidden md:table-cell text-sm">{h.email}</TableCell>
                            <TableCell>
                              <Badge variant={h.verified ? "default" : "outline"}>
                                {h.verified ? "Verified" : "Unverified"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" variant="destructive" onClick={() => deleteHospital(h)}>
                                <Trash2 className="mr-1 h-4 w-4" /> <span className="hidden sm:inline">Remove</span>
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

            {tab === "patients" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Manage Patients</h2>
                <div className="mb-4 flex items-center gap-2 max-w-md">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search patients by name..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="flex-1"
                  />
                </div>
                <Card>
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Patient Name</TableHead>
                          <TableHead className="hidden sm:table-cell">Joined</TableHead>
                          <TableHead className="hidden md:table-cell">Appointments</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {patientsLoading ? (
                          <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                        ) : patients.length === 0 ? (
                          <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">{patientSearch ? "No patients found." : "Search for patients."}</TableCell></TableRow>
                        ) : patients.map((p: any) => (
                          <TableRow key={p.user_id}>
                            <TableCell className="font-medium">{p.full_name || "Unnamed"}</TableCell>
                            <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                              {new Date(p.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <Badge variant="secondary">{p.appointment_count}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => { setSelectedPatientId(p.user_id); setProfileOpen(true); }}
                                  title="View Profile"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleChatWithPatient(p.user_id, p.full_name || "Patient")}
                                  title="Chat"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => { setDeleteTarget({ user_id: p.user_id, full_name: p.full_name || "Unnamed" }); setDeleteOpen(true); }}
                                  title="Delete Patient"
                                >
                                  <Trash2 className="h-4 w-4" />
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

            {tab === "verification" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Hospital Verification</h2>
                <Card>
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Hospital Name</TableHead><TableHead className="hidden sm:table-cell">Location</TableHead><TableHead className="hidden md:table-cell">Submitted</TableHead><TableHead className="hidden md:table-cell">Contact</TableHead><TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingHospitals.length === 0 ? (
                          <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No pending applications.</TableCell></TableRow>
                        ) : pendingHospitals.map((ph: any) => (
                          <TableRow key={ph.id}>
                            <TableCell className="font-medium">{ph.name}</TableCell>
                            <TableCell className="hidden sm:table-cell">{ph.location}</TableCell>
                            <TableCell className="hidden md:table-cell">{ph.submitted_date}</TableCell>
                            <TableCell className="hidden md:table-cell text-sm">{ph.email}</TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button size="sm" onClick={() => approveHospital(ph)}><CheckCircle className="mr-1 h-4 w-4" /> <span className="hidden sm:inline">Approve</span></Button>
                              <Button size="sm" variant="destructive" onClick={() => rejectHospital(ph)}><XCircle className="mr-1 h-4 w-4" /> <span className="hidden sm:inline">Reject</span></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}

            {tab === "roles" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">User Role Management</h2>
                <div className="mb-4 flex items-center gap-2 max-w-md">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users by name..."
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                    className="flex-1"
                  />
                </div>
                <Card>
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User Name</TableHead>
                          <TableHead>Current Roles</TableHead>
                          <TableHead className="text-right">Assign Role</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {usersWithRoles.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                              {roleSearch ? "No users found." : "Search for users to manage roles."}
                            </TableCell>
                          </TableRow>
                        ) : usersWithRoles.map((user: any) => (
                          <TableRow key={user.user_id}>
                            <TableCell className="font-medium">{user.full_name}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {user.roles.map((role: string) => (
                                  <Badge
                                    key={role}
                                    variant={role === "super_admin" ? "default" : role === "hospital_admin" ? "secondary" : "outline"}
                                    className="cursor-pointer"
                                    onClick={() => removeRole(user.user_id, role)}
                                    title="Click to remove"
                                  >
                                    {role} ×
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <Select onValueChange={(val) => assignRole(user.user_id, val)}>
                                <SelectTrigger className="w-[120px] sm:w-[160px] ml-auto text-xs sm:text-sm">
                                  <SelectValue placeholder="Add role..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {(["patient", "hospital_admin", "super_admin"] as const)
                                    .filter((r) => !user.roles.includes(r))
                                    .map((r) => (
                                      <SelectItem key={r} value={r}>{r}</SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}

            {tab === "logs" && <ActivityLogPanel />}
          </motion.div>
        </main>
      </div>

      {/* Patient Profile Dialog */}
      <PatientProfileDialog
        userId={selectedPatientId}
        open={profileOpen}
        onOpenChange={setProfileOpen}
      />

      {/* Delete Patient Dialog */}
      <DeletePatientDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        patientName={deleteTarget?.full_name || ""}
        onConfirm={handleDeletePatient}
      />
    </div>
  );
};

export default SuperAdminDashboard;
