import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Building2, Users, CalendarIcon, Search, CheckCircle, XCircle, BarChart3, TrendingUp, Shield, Trash2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const SuperAdminDashboard = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"metrics" | "verification" | "roles" | "hospitals">("metrics");
  const [roleSearch, setRoleSearch] = useState("");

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
    toast({ title: `${ph.name} Approved ✅`, description: ph.submitted_by ? "Hospital admin role assigned to submitter." : undefined });
  };

  const rejectHospital = async (ph: any) => {
    await supabase.from("pending_hospitals").delete().eq("id", ph.id);
    queryClient.invalidateQueries({ queryKey: ["sa-pending"] });
    toast({ title: `${ph.name} Rejected` });
  };

  const deleteHospital = async (hospital: any) => {
    if (!window.confirm(`Are you sure you want to permanently remove "${hospital.name}"? This will also delete all associated doctors, services, appointments, and reviews.`)) return;

    // Delete related records first, then the hospital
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
    toast({ title: `"${hospital.name}" has been removed` });
  };

  const sideItems = [
    { key: "metrics" as const, label: "Global Metrics", icon: BarChart3 },
    { key: "hospitals" as const, label: "Manage Hospitals", icon: Building2 },
    { key: "verification" as const, label: "Hospital Verification", icon: CheckCircle },
    { key: "roles" as const, label: "User Roles", icon: Shield },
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
        <div className="md:hidden flex border-b bg-card">
          {sideItems.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors ${
                tab === key ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground"
              }`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {tab === "metrics" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-6">Platform Overview</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { icon: Building2, color: "text-primary", bg: "bg-primary/10", value: verifiedCount, label: "Verified Hospitals" },
                    { icon: Users, color: "text-success", bg: "bg-success/10", value: doctors.length, label: "Listed Doctors" },
                    { icon: CalendarIcon, color: "text-primary", bg: "bg-primary/10", value: appointmentCount, label: "Total Bookings" },
                    { icon: TrendingUp, color: "text-success", bg: "bg-success/10", value: pendingHospitals.length, label: "Pending Applications" },
                  ].map(({ icon: Icon, color, bg, value, label }) => (
                    <Card key={label} className="overflow-hidden">
                      <div className="h-1 gradient-primary" />
                      <CardContent className="p-6 flex items-center gap-4">
                        <div className={`rounded-xl ${bg} p-3`}><Icon className={`h-6 w-6 ${color}`} /></div>
                        <div>
                          <p className="text-2xl font-bold text-foreground">{value}</p>
                          <p className="text-sm text-muted-foreground">{label}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}

            {tab === "hospitals" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Manage Hospitals</h2>
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Email</TableHead>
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
                            <TableCell>{h.location}</TableCell>
                            <TableCell className="text-sm">{h.email}</TableCell>
                            <TableCell>
                              <Badge variant={h.verified ? "default" : "outline"}>
                                {h.verified ? "Verified" : "Unverified"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" variant="destructive" onClick={() => deleteHospital(h)}>
                                <Trash2 className="mr-1 h-4 w-4" /> Remove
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
            {tab === "verification" && (
              <>
                <h2 className="text-xl font-bold text-foreground mb-4">Hospital Verification</h2>
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Hospital Name</TableHead><TableHead>Location</TableHead><TableHead>Submitted</TableHead><TableHead>Contact</TableHead><TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingHospitals.length === 0 ? (
                          <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No pending applications.</TableCell></TableRow>
                        ) : pendingHospitals.map((ph: any) => (
                          <TableRow key={ph.id}>
                            <TableCell className="font-medium">{ph.name}</TableCell>
                            <TableCell>{ph.location}</TableCell>
                            <TableCell>{ph.submitted_date}</TableCell>
                            <TableCell className="text-sm">{ph.email}</TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button size="sm" onClick={() => approveHospital(ph)}><CheckCircle className="mr-1 h-4 w-4" /> Approve</Button>
                              <Button size="sm" variant="destructive" onClick={() => rejectHospital(ph)}><XCircle className="mr-1 h-4 w-4" /> Reject</Button>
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
                  <CardContent className="p-0">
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
                                <SelectTrigger className="w-[160px] ml-auto">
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
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
