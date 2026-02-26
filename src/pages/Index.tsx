import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Stethoscope, Wallet, Heart, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useApp } from "@/context/AppContext";
import HospitalCard from "@/components/HospitalCard";

const Index = () => {
  const { hospitals, incrementSearches } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("all");
  const [specialty, setSpecialty] = useState("all");
  const [maxFee, setMaxFee] = useState([5000]);
  const [hasSearched, setHasSearched] = useState(false);

  const verifiedHospitals = hospitals.filter((h) => h.verified);

  const filtered = verifiedHospitals.filter((h) => {
    const matchSearch = h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.services.some((s) => s.name.toLowerCase().includes(search.toLowerCase()));
    const matchLocation = location === "all" || h.location === location;
    const matchSpecialty = specialty === "all" ||
      h.services.some((s) => s.category.toLowerCase() === specialty.toLowerCase());
    const matchFee = h.services.some((s) => s.fee <= maxFee[0]);
    return matchSearch && matchLocation && matchSpecialty && matchFee;
  });

  const handleSearch = () => {
    setHasSearched(true);
    incrementSearches();
  };

  const locations = [...new Set(verifiedHospitals.map((h) => h.location))];
  const specialties = [...new Set(verifiedHospitals.flatMap((h) => h.services.map((s) => s.category)))];

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-success/5 pt-12 pb-20 md:pt-20 md:pb-32">
        <div className="container mx-auto px-4 text-center">
          <div className="mx-auto flex items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary w-fit mb-6">
            <Shield className="h-4 w-4" />
            Trusted Healthcare Directory
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-6xl lg:text-7xl">
            Find Quality Healthcare
            <span className="block text-primary">Near You</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Discover verified hospitals, view transparent consultation fees, and book physical visits — all in one place.
          </p>

          {/* Search Bar */}
          <div className="mx-auto mt-10 max-w-4xl rounded-2xl border bg-card p-4 shadow-lg md:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:gap-4">
              <div className="flex-1">
                <label className="mb-1 block text-left text-sm font-medium text-foreground">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Hospital name or service…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
              </div>
              <div className="w-full md:w-44">
                <label className="mb-1 block text-left text-sm font-medium text-foreground">
                  <MapPin className="mr-1 inline h-3.5 w-3.5" />Location
                </label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger><SelectValue placeholder="All Locations" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full md:w-44">
                <label className="mb-1 block text-left text-sm font-medium text-foreground">
                  <Stethoscope className="mr-1 inline h-3.5 w-3.5" />Specialty
                </label>
                <Select value={specialty} onValueChange={setSpecialty}>
                  <SelectTrigger><SelectValue placeholder="All Specialties" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specialties</SelectItem>
                    {specialties.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button size="lg" onClick={handleSearch} className="w-full md:w-auto">
                <Search className="mr-2 h-4 w-4" /> Search
              </Button>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm text-muted-foreground whitespace-nowrap">Max Fee: KES {maxFee[0].toLocaleString()}</span>
              <Slider value={maxFee} onValueChange={setMaxFee} max={50000} step={500} min={0} className="flex-1" />
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="container mx-auto px-4 py-12">
        {hasSearched ? (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-6">
              {filtered.length} Hospital{filtered.length !== 1 ? "s" : ""} Found
            </h2>
            {filtered.length === 0 ? (
              <div className="rounded-xl border bg-card p-12 text-center">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-lg text-muted-foreground">No hospitals match your search. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((h) => (
                  <HospitalCard key={h.id} hospital={h} onClick={() => navigate(`/hospital/${h.id}`)} />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-foreground mb-6">Featured Hospitals</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {verifiedHospitals.map((h) => (
                <HospitalCard key={h.id} hospital={h} onClick={() => navigate(`/hospital/${h.id}`)} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Index;
