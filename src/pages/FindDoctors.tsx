import { useState, useMemo } from "react";
import { useHospitals } from "@/hooks/useHospitals";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { Search, Stethoscope, Building2, MapPin, User, CalendarIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DoctorBookingDialog from "@/components/DoctorBookingDialog";

const FindDoctors = () => {
  const { data: hospitals = [], isLoading } = useHospitals();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [location, setLocation] = useState("all");
  const [bookingDoctor, setBookingDoctor] = useState<{
    id: string; name: string; specialty: string; hospitalId: string; hospitalName: string;
  } | null>(null);

  const allDoctors = useMemo(() =>
    hospitals.flatMap((h) =>
      h.doctors.map((d) => ({ ...d, hospitalName: h.name, hospitalId: h.id, hospitalLocation: h.location }))
    ), [hospitals]);

  const specialties = [...new Set(allDoctors.map((d) => d.specialty))];
  const locations = [...new Set(hospitals.map((h) => h.location))];

  const filtered = allDoctors.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty.toLowerCase().includes(search.toLowerCase());
    const matchSpecialty = specialty === "all" || d.specialty.toLowerCase() === specialty.toLowerCase();
    const matchLocation = location === "all" || d.hospitalLocation === location;
    return matchSearch && matchSpecialty && matchLocation;
  });

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-foreground mb-2">Find Doctors</h1>
          <p className="text-muted-foreground mb-8">Browse doctors across all verified hospitals</p>
        </motion.div>

        {/* Filters */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="mb-8">
            <CardContent className="p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-semibold text-foreground">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Doctor name or specialty…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 h-11" />
                  </div>
                </div>
                <div className="w-full md:w-48">
                  <label className="mb-1.5 block text-sm font-semibold text-foreground">
                    <Stethoscope className="mr-1 inline h-3.5 w-3.5" /> Specialty
                  </label>
                  <Select value={specialty} onValueChange={setSpecialty}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="All Specialties" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Specialties</SelectItem>
                      {specialties.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full md:w-48">
                  <label className="mb-1.5 block text-sm font-semibold text-foreground">
                    <MapPin className="mr-1 inline h-3.5 w-3.5" /> Location
                  </label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="All Locations" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">{filtered.length} doctor{filtered.length !== 1 ? "s" : ""} found</p>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border bg-card p-16 text-center">
            <User className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <p className="mt-4 text-lg text-muted-foreground">No doctors match your search.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((d, i) => (
              <motion.div key={`${d.id}-${d.hospitalId}`} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card className="hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 transition-all hover:border-primary/20">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12 shrink-0 cursor-pointer" onClick={() => navigate(`/hospital/${d.hospitalId}`)}>
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {d.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-foreground truncate cursor-pointer hover:text-primary transition-colors" onClick={() => navigate(`/hospital/${d.hospitalId}`)}>{d.name}</h3>
                        <Badge variant="outline" className="mt-1 bg-primary/5 text-primary border-primary/20 text-xs">
                          {d.specialty}
                        </Badge>
                        {d.qualifications && (
                          <p className="text-xs text-muted-foreground mt-1.5 truncate">{d.qualifications}</p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border/50 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Building2 className="h-3.5 w-3.5 text-primary/60" />
                      <span className="truncate">{d.hospitalName}</span>
                      <span className="text-border">·</span>
                      <MapPin className="h-3.5 w-3.5 text-primary/60 shrink-0" />
                      <span className="truncate">{d.hospitalLocation}</span>
                    </div>
                    <Button
                      size="sm"
                      className="w-full mt-3 font-semibold"
                      onClick={() => setBookingDoctor({
                        id: d.id,
                        name: d.name,
                        specialty: d.specialty,
                        hospitalId: d.hospitalId,
                        hospitalName: d.hospitalName,
                      })}
                    >
                      <CalendarIcon className="mr-1.5 h-3.5 w-3.5" /> Book Appointment
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      {bookingDoctor && (
        <DoctorBookingDialog
          open={!!bookingDoctor}
          onOpenChange={(open) => !open && setBookingDoctor(null)}
          doctor={bookingDoctor}
        />
      )}
    </main>
  );
};

export default FindDoctors;
