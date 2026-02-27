import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { CalendarIcon, Clock, Building2, Activity, TrendingUp, Heart, Stethoscope, AlertTriangle, User, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";
import UserActivityLog from "@/components/UserActivityLog";

const COLORS = ["hsl(221,83%,53%)", "hsl(160,84%,39%)", "hsl(0,84%,60%)", "hsl(45,93%,47%)", "hsl(280,67%,50%)"];

const PatientDashboard = () => {
  const { user, profile } = useAuth();

  const { data: patientProfile } = useQuery({
    queryKey: ["patient-profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("patient_profiles" as any).select("*").eq("user_id", user!.id).single();
      return data as any;
    },
    enabled: !!user,
  });

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["dashboard-appointments", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("appointments")
        .select("*, hospitals(name)")
        .eq("user_id", user!.id)
        .order("date", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  // Stats
  const totalAppointments = appointments.length;
  const pendingCount = appointments.filter((a: any) => a.status === "pending").length;
  const confirmedCount = appointments.filter((a: any) => a.status === "confirmed").length;

  // Monthly appointment data for chart
  const monthlyData = appointments.reduce((acc: any[], a: any) => {
    const month = new Date(a.date).toLocaleString("default", { month: "short", year: "2-digit" });
    const existing = acc.find((m) => m.month === month);
    if (existing) existing.count++;
    else acc.push({ month, count: 1 });
    return acc;
  }, []).reverse().slice(-6);

  // Service breakdown for pie chart
  const serviceData = appointments.reduce((acc: any[], a: any) => {
    const existing = acc.find((s) => s.name === a.service);
    if (existing) existing.value++;
    else acc.push({ name: a.service, value: 1 });
    return acc;
  }, []).slice(0, 5);

  const statusStyles: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
    confirmed: "bg-success/10 text-success border-success/20",
    rescheduled: "bg-primary/10 text-primary border-primary/20",
  };

  const recentAppointments = appointments.slice(0, 5);

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Welcome back, {profile?.full_name || "Patient"} 👋
              </h1>
              <p className="text-muted-foreground mt-1">Here's your health overview</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/onboarding"><Edit2 className="h-4 w-4 mr-2" /> Edit Profile</Link>
            </Button>
          </div>
        </motion.div>

        {/* Health Profile Summary */}
        {patientProfile && patientProfile.onboarding_complete && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card className="mb-6 overflow-hidden">
              <div className="h-1 gradient-primary" />
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <User className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Health Profile</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  {patientProfile.blood_type && (
                    <div><span className="text-muted-foreground">Blood Type</span><p className="font-semibold text-foreground">{patientProfile.blood_type}</p></div>
                  )}
                  {patientProfile.gender && (
                    <div><span className="text-muted-foreground">Gender</span><p className="font-semibold text-foreground capitalize">{patientProfile.gender}</p></div>
                  )}
                  {patientProfile.allergies && (
                    <div><span className="text-muted-foreground">Allergies</span><p className="font-semibold text-foreground">{patientProfile.allergies || "None"}</p></div>
                  )}
                  {patientProfile.emergency_contact_name && (
                    <div><span className="text-muted-foreground">Emergency Contact</span><p className="font-semibold text-foreground">{patientProfile.emergency_contact_name}</p></div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {[
            { icon: CalendarIcon, label: "Total Visits", value: totalAppointments, color: "text-primary" },
            { icon: Clock, label: "Pending", value: pendingCount, color: "text-yellow-600" },
            { icon: Activity, label: "Confirmed", value: confirmedCount, color: "text-success" },
            { icon: Heart, label: "Profile", value: patientProfile?.onboarding_complete ? "Complete" : "Incomplete", color: "text-primary" },
          ].map(({ icon: Icon, label, value, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
              <Card>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/5">
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="text-2xl font-bold text-foreground">{value}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" /> Appointment Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                {monthlyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                      <Bar dataKey="count" fill="hsl(221,83%,53%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">No appointment data yet</div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary" /> Services Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                {serviceData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={serviceData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {serviceData.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">No service data yet</div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Appointments */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Appointments</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/appointments">View all →</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
              ) : recentAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon className="mx-auto h-10 w-10 text-muted-foreground/30" />
                  <p className="mt-3 text-sm text-muted-foreground">No appointments yet</p>
                  <Button size="sm" className="mt-3" asChild><Link to="/">Find a Hospital</Link></Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentAppointments.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 text-primary shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{(a.hospitals as any)?.name || "Hospital"}</p>
                          <p className="text-xs text-muted-foreground">{a.service} · {a.date} at {a.time}</p>
                        </div>
                      </div>
                      <Badge className={statusStyles[a.status] || ""} variant="outline">{a.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Activity Log */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-6">
          <UserActivityLog />
        </motion.div>
      </div>
    </main>
  );
};

export default PatientDashboard;
