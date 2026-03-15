import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Stethoscope, Wallet, Heart, Shield, Activity, TrendingUp, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useHospitals } from "@/hooks/useHospitals";
import HospitalCard from "@/components/HospitalCard";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import GuidedTour from "@/components/GuidedTour";

const Index = () => {
  const { data: hospitals = [], isLoading } = useHospitals();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("all");
  const [specialty, setSpecialty] = useState("all");
  const [maxFee, setMaxFee] = useState([50000]);
  const [hasSearched, setHasSearched] = useState(false);
  const [myLocation, setMyLocation] = useState("all");

  const filtered = hospitals.filter((h) => {
    const matchSearch = h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.services.some((s) => s.name.toLowerCase().includes(search.toLowerCase()));
    const matchLocation = location === "all" || h.location === location;
    const matchSpecialty = specialty === "all" ||
      h.services.some((s) => s.category.toLowerCase() === specialty.toLowerCase());
    const matchFee = h.services.some((s) => s.fee <= maxFee[0]);
    const matchMyLocation = myLocation === "all" || h.location === myLocation;
    return matchSearch && matchLocation && matchSpecialty && matchFee && matchMyLocation;
  });

  const handleSearch = () => setHasSearched(true);
  const locations = [...new Set(hospitals.map((h) => h.location))];
  const specialties = [...new Set(hospitals.flatMap((h) => h.services.map((s) => s.category)))];

  return (
    <main className="min-h-screen bg-background">
      <GuidedTour />
      {/* Hero */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-36">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-success/3 rounded-full blur-3xl" />
          <div className="absolute top-20 -left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-float" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="mx-auto flex items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary w-fit mb-8">
              <Shield className="h-4 w-4" />
              Trusted Healthcare Directory
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight text-foreground md:text-7xl lg:text-8xl leading-[0.9]">
              Find Quality
              <br />
              <span className="gradient-text">Healthcare</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl leading-relaxed">
              Discover verified hospitals, view transparent consultation fees, and book physical visits — all in one place.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-12 max-w-4xl"
          >
            <div className="rounded-2xl border bg-card/90 backdrop-blur-sm p-5 shadow-2xl shadow-primary/5 md:p-7">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
                <div className="flex-1">
                  <label className="mb-1.5 block text-left text-sm font-semibold text-foreground">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Hospital name or service…"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10 h-12"
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    />
                  </div>
                </div>
                <div className="w-full md:w-44">
                  <label className="mb-1.5 block text-left text-sm font-semibold text-foreground">
                    <MapPin className="mr-1 inline h-3.5 w-3.5" />Location
                  </label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger className="h-12"><SelectValue placeholder="All Locations" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full md:w-44">
                  <label className="mb-1.5 block text-left text-sm font-semibold text-foreground">
                    <Stethoscope className="mr-1 inline h-3.5 w-3.5" />Specialty
                  </label>
                  <Select value={specialty} onValueChange={setSpecialty}>
                    <SelectTrigger className="h-12"><SelectValue placeholder="All Specialties" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Specialties</SelectItem>
                      {specialties.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button size="lg" onClick={handleSearch} className="w-full md:w-auto h-12 px-8 font-semibold">
                  <Search className="mr-2 h-4 w-4" /> Search
                </Button>
              </div>
              <div className="mt-5 flex items-center gap-4 pt-4 border-t border-border/50">
                <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-medium text-foreground whitespace-nowrap">Max Fee: KES {maxFee[0].toLocaleString()}</span>
                <Slider value={maxFee} onValueChange={setMaxFee} max={50000} step={500} min={0} className="flex-1" />
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mx-auto mt-10 flex items-center justify-center gap-4 sm:gap-8 text-center flex-wrap"
          >
            {[
              { icon: Activity, label: "Verified Hospitals", value: hospitals.length },
              { icon: Stethoscope, label: "Listed Doctors", value: hospitals.reduce((sum, h) => sum + h.doctors.length, 0) },
              { icon: TrendingUp, label: "Services Available", value: hospitals.reduce((sum, h) => sum + h.services.length, 0) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-lg font-bold text-foreground">{value}</span>
                <span className="text-sm text-muted-foreground hidden sm:inline">{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Near Me */}
      <section className="container mx-auto px-4 mb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div className="rounded-2xl border bg-card p-6 md:p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Navigation className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Find Hospitals Near You</h2>
                  <p className="text-sm text-muted-foreground">Select your location to see nearby hospitals</p>
                </div>
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <Select value={myLocation} onValueChange={(val) => { setMyLocation(val); setHasSearched(true); }}>
                  <SelectTrigger className="h-11 w-full sm:w-56">
                    <MapPin className="mr-2 h-4 w-4 text-primary" />
                    <SelectValue placeholder="Choose your area" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
                {myLocation !== "all" && (
                  <Button variant="outline" size="sm" onClick={() => setMyLocation("all")}>Clear</Button>
                )}
              </div>
            </div>
            {myLocation !== "all" && (
              <div className="mt-4 pt-4 border-t border-border/50">
                <p className="text-sm text-muted-foreground">
                  Showing <span className="font-semibold text-foreground">{filtered.length}</span> hospital{filtered.length !== 1 ? "s" : ""} in <span className="font-semibold text-primary">{myLocation}</span>
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* Results */}
      <section className="container mx-auto px-4 pb-20">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground">
                {hasSearched ? `${filtered.length} Result${filtered.length !== 1 ? "s" : ""}` : "Featured Hospitals"}
              </h2>
            </div>
            {(hasSearched ? filtered : hospitals).length === 0 ? (
              <div className="rounded-2xl border bg-card p-16 text-center">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground/30" />
                <p className="mt-4 text-lg text-muted-foreground">No hospitals match your search.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(hasSearched ? filtered : hospitals).map((h, i) => (
                  <HospitalCard key={h.id} hospital={h} onClick={() => navigate(`/hospital/${h.id}`)} index={i} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default Index;
