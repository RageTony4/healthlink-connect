import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Building2, Users, CalendarIcon, TrendingUp, Stethoscope, Star,
  Pill, Activity, MapPin, Clock, UserCheck, Siren,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend,
} from "recharts";

const COLORS = [
  "hsl(221, 83%, 53%)", "hsl(160, 84%, 39%)", "hsl(200, 80%, 50%)",
  "hsl(38, 92%, 50%)", "hsl(0, 84%, 60%)", "hsl(280, 65%, 60%)",
  "hsl(150, 60%, 45%)", "hsl(30, 80%, 55%)",
];

const cardAnim = (i: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.05 } });

const SuperAdminAnalytics = () => {
  // ─── Data Fetches ───
  const { data: hospitals = [] } = useQuery({
    queryKey: ["analytics-hospitals"],
    queryFn: async () => {
      const { data } = await supabase.from("hospitals").select("id, name, location, verified, has_er, has_maternity, has_lab, has_pharmacy, created_at");
      return data || [];
    },
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ["analytics-doctors"],
    queryFn: async () => {
      const { data } = await supabase.from("doctors").select("id, specialty, hospital_id, created_at");
      return data || [];
    },
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ["analytics-appointments"],
    queryFn: async () => {
      const { data } = await supabase.from("appointments").select("id, date, status, hospital_id, service, created_at");
      return data || [];
    },
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["analytics-reviews"],
    queryFn: async () => {
      const { data } = await supabase.from("hospital_reviews").select("id, rating, hospital_id, created_at");
      return data || [];
    },
  });

  const { data: services = [] } = useQuery({
    queryKey: ["analytics-services"],
    queryFn: async () => {
      const { data } = await supabase.from("services").select("id, name, category, fee, hospital_id");
      return data || [];
    },
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["analytics-profiles"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, created_at");
      return data || [];
    },
  });

  const { data: userRoles = [] } = useQuery({
    queryKey: ["analytics-roles"],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role");
      return data || [];
    },
  });

  const { data: pendingCount = 0 } = useQuery({
    queryKey: ["analytics-pending"],
    queryFn: async () => {
      const { count } = await supabase.from("pending_hospitals").select("id", { count: "exact", head: true });
      return count || 0;
    },
  });

  // ─── Computed Stats ───
  const verifiedHospitals = hospitals.filter((h: any) => h.verified).length;
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";
  const totalFees = services.reduce((sum: number, s: any) => sum + (s.fee || 0), 0);
  const avgFee = services.length > 0 ? Math.round(totalFees / services.length) : 0;

  const facilityCounts = {
    ER: hospitals.filter((h: any) => h.has_er).length,
    Maternity: hospitals.filter((h: any) => h.has_maternity).length,
    Lab: hospitals.filter((h: any) => h.has_lab).length,
    Pharmacy: hospitals.filter((h: any) => h.has_pharmacy).length,
  };

  // ─── Chart Data ───
  // Appointments by status
  const statusMap: Record<string, number> = {};
  appointments.forEach((a: any) => { statusMap[a.status] = (statusMap[a.status] || 0) + 1; });
  const appointmentsByStatus = Object.entries(statusMap).map(([name, value]) => ({ name, value }));

  // Hospitals by location
  const locationMap: Record<string, number> = {};
  hospitals.forEach((h: any) => { locationMap[h.location] = (locationMap[h.location] || 0) + 1; });
  const hospitalsByLocation = Object.entries(locationMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Doctors by specialty
  const specMap: Record<string, number> = {};
  doctors.forEach((d: any) => { specMap[d.specialty] = (specMap[d.specialty] || 0) + 1; });
  const doctorsBySpecialty = Object.entries(specMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // Services by category
  const catMap: Record<string, number> = {};
  services.forEach((s: any) => { catMap[s.category] = (catMap[s.category] || 0) + 1; });
  const servicesByCategory = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  // Appointments by month
  const monthMap: Record<string, number> = {};
  appointments.forEach((a: any) => {
    const month = (a.date || a.created_at || "").slice(0, 7);
    if (month) monthMap[month] = (monthMap[month] || 0) + 1;
  });
  const appointmentsByMonth = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  // User roles distribution
  const roleMap: Record<string, number> = {};
  userRoles.forEach((r: any) => { roleMap[r.role] = (roleMap[r.role] || 0) + 1; });
  const roleDistribution = Object.entries(roleMap).map(([name, value]) => ({ name, value }));

  // Reviews distribution (1-5 stars)
  const ratingMap: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((r: any) => { if (r.rating >= 1 && r.rating <= 5) ratingMap[r.rating]++; });
  const ratingDistribution = Object.entries(ratingMap).map(([stars, count]) => ({ stars: `${stars}★`, count }));

  // Top hospitals by appointments
  const hospApptMap: Record<string, number> = {};
  appointments.forEach((a: any) => { hospApptMap[a.hospital_id] = (hospApptMap[a.hospital_id] || 0) + 1; });
  const topHospitals = Object.entries(hospApptMap)
    .map(([id, count]) => ({
      name: (hospitals.find((h: any) => h.id === id) as any)?.name || "Unknown",
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // User signups by month
  const signupMap: Record<string, number> = {};
  profiles.forEach((p: any) => {
    const month = (p.created_at || "").slice(0, 7);
    if (month) signupMap[month] = (signupMap[month] || 0) + 1;
  });
  const signupsByMonth = Object.entries(signupMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  // ─── KPI Cards ───
  const kpis = [
    { icon: Users, label: "Total Users", value: profiles.length, color: "text-primary", bg: "bg-primary/10" },
    { icon: Building2, label: "Verified Hospitals", value: verifiedHospitals, color: "text-success", bg: "bg-success/10" },
    { icon: Stethoscope, label: "Registered Doctors", value: doctors.length, color: "text-primary", bg: "bg-primary/10" },
    { icon: CalendarIcon, label: "Total Appointments", value: appointments.length, color: "text-success", bg: "bg-success/10" },
    { icon: Star, label: "Avg Rating", value: avgRating, color: "text-primary", bg: "bg-primary/10" },
    { icon: Pill, label: "Total Services", value: services.length, color: "text-success", bg: "bg-success/10" },
    { icon: Activity, label: "Total Reviews", value: reviews.length, color: "text-primary", bg: "bg-primary/10" },
    { icon: TrendingUp, label: "Pending Apps", value: pendingCount, color: "text-destructive", bg: "bg-destructive/10" },
  ];

  const CustomTooltipStyle = {
    backgroundColor: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: "0.5rem",
    color: "hsl(var(--foreground))",
    fontSize: "0.8rem",
    padding: "8px 12px",
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-foreground mb-1">Platform Analytics</h2>
        <p className="text-sm text-muted-foreground">Comprehensive overview of all platform metrics</p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ icon: Icon, label, value, color, bg }, i) => (
          <motion.div key={label} {...cardAnim(i)}>
            <Card className="overflow-hidden">
              <div className="h-1 gradient-primary" />
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`rounded-xl ${bg} p-3`}><Icon className={`h-5 w-5 ${color}`} /></div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Facility Features */}
      <motion.div {...cardAnim(8)}>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Siren className="h-4 w-4 text-primary" /> Hospital Facility Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(facilityCounts).map(([name, count]) => (
                <div key={name} className="rounded-xl bg-muted/50 p-4 text-center">
                  <p className="text-2xl font-bold text-foreground">{count}</p>
                  <p className="text-xs text-muted-foreground mt-1">with {name}</p>
                  <p className="text-xs text-primary mt-0.5">
                    {hospitals.length > 0 ? `${Math.round((count / hospitals.length) * 100)}%` : "0%"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Row: Appointments Over Time + Status Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div className="lg:col-span-2" {...cardAnim(9)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-primary" /> Appointments Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appointmentsByMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={appointmentsByMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Area type="monotone" dataKey="count" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.15} strokeWidth={2} name="Appointments" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">No appointment data yet</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...cardAnim(10)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Appointment Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {appointmentsByStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={appointmentsByStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {appointmentsByStatus.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Row: User Signups + Role Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div className="lg:col-span-2" {...cardAnim(11)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> User Signups Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {signupsByMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={signupsByMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Area type="monotone" dataKey="count" stroke={COLORS[1]} fill={COLORS[1]} fillOpacity={0.15} strokeWidth={2} name="Signups" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">No signup data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...cardAnim(12)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-primary" /> Role Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {roleDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={roleDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {roleDistribution.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Row: Hospitals by Location + Doctors by Specialty */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div {...cardAnim(13)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> Hospitals by Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              {hospitalsByLocation.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={hospitalsByLocation} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Bar dataKey="count" fill={COLORS[0]} radius={[0, 4, 4, 0]} name="Hospitals" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...cardAnim(14)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-primary" /> Doctors by Specialty
              </CardTitle>
            </CardHeader>
            <CardContent>
              {doctorsBySpecialty.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={doctorsBySpecialty} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Bar dataKey="count" fill={COLORS[1]} radius={[0, 4, 4, 0]} name="Doctors" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Row: Top Hospitals + Service Categories */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div {...cardAnim(15)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> Top Hospitals by Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topHospitals.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topHospitals}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} angle={-30} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Bar dataKey="count" fill={COLORS[2]} radius={[4, 4, 0, 0]} name="Appointments" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...cardAnim(16)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Pill className="h-4 w-4 text-primary" /> Services by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {servicesByCategory.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={servicesByCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={95} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {servicesByCategory.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={CustomTooltipStyle} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">No data</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Reviews & Ratings */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div className="lg:col-span-2" {...cardAnim(17)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Star className="h-4 w-4 text-primary" /> Rating Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={ratingDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="stars" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={CustomTooltipStyle} />
                  <Bar dataKey="count" fill={COLORS[3]} radius={[4, 4, 0, 0]} name="Reviews" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...cardAnim(18)}>
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Avg Service Fee</p>
                <p className="text-xl font-bold text-foreground">KES {avgFee.toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Platform Avg Rating</p>
                <p className="text-xl font-bold text-foreground">{avgRating} / 5.0 ⭐</p>
              </div>
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Doctors per Hospital</p>
                <p className="text-xl font-bold text-foreground">
                  {hospitals.length > 0 ? (doctors.length / hospitals.length).toFixed(1) : "0"}
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Services per Hospital</p>
                <p className="text-xl font-bold text-foreground">
                  {hospitals.length > 0 ? (services.length / hospitals.length).toFixed(1) : "0"}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default SuperAdminAnalytics;
