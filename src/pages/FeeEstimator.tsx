import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  Search,
  Building2,
  DollarSign,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  ArrowUpDown,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Service = {
  id: string;
  name: string;
  category: string;
  fee: number;
  hospital_id: string;
};

type Hospital = {
  id: string;
  name: string;
  location: string;
  verified: boolean;
};

const FeeEstimator = () => {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"low" | "high">("low");

  const { data: services = [], isLoading: loadingServices } = useQuery({
    queryKey: ["all-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("category");
      if (error) throw error;
      return data as Service[];
    },
  });

  const { data: hospitals = [] } = useQuery({
    queryKey: ["all-hospitals-fee"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hospitals")
        .select("id, name, location, verified")
        .eq("verified", true)
        .order("name");
      if (error) throw error;
      return data as Hospital[];
    },
  });

  const categories = useMemo(
    () => [...new Set(services.map((s) => s.category))].sort(),
    [services]
  );

  // Unique service names for selection
  const uniqueServiceNames = useMemo(() => {
    let filtered = services;
    if (categoryFilter !== "all") {
      filtered = filtered.filter((s) => s.category === categoryFilter);
    }
    if (searchTerm) {
      filtered = filtered.filter((s) =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    const names = [...new Set(filtered.map((s) => s.name))].sort();
    return names;
  }, [services, categoryFilter, searchTerm]);

  const toggleService = (name: string) => {
    setSelectedServices((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  // Compute per-hospital totals
  const hospitalEstimates = useMemo(() => {
    if (selectedServices.length === 0) return [];

    const estimates = hospitals.map((hospital) => {
      const hospitalServices = services.filter(
        (s) => s.hospital_id === hospital.id
      );
      let total = 0;
      let matchedCount = 0;
      const breakdown: { name: string; fee: number | null }[] = [];

      selectedServices.forEach((serviceName) => {
        const match = hospitalServices.find((s) => s.name === serviceName);
        if (match) {
          total += match.fee;
          matchedCount++;
          breakdown.push({ name: serviceName, fee: match.fee });
        } else {
          breakdown.push({ name: serviceName, fee: null });
        }
      });

      return {
        hospital,
        total,
        matchedCount,
        breakdown,
        hasAll: matchedCount === selectedServices.length,
      };
    });

    // Only show hospitals that have at least 1 selected service
    const filtered = estimates.filter((e) => e.matchedCount > 0);
    return filtered.sort((a, b) =>
      sortBy === "low" ? a.total - b.total : b.total - a.total
    );
  }, [selectedServices, hospitals, services, sortBy]);

  const cheapest = hospitalEstimates.length > 0 ? hospitalEstimates.reduce((min, e) => e.total < min.total ? e : min, hospitalEstimates[0]) : null;
  const mostExpensive = hospitalEstimates.length > 0 ? hospitalEstimates.reduce((max, e) => e.total > max.total ? e : max, hospitalEstimates[0]) : null;

  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-primary blur-3xl" />
          <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full bg-success blur-3xl" />
        </div>
        <div className="container mx-auto px-4 py-12 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-lg shadow-primary/20">
                <Calculator className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">
                Fee Estimator
              </h1>
            </div>
            <p className="text-muted-foreground text-lg">
              Select services to compare estimated costs across hospitals.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Service selection */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  Select Services
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All categories</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedServices.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedServices.map((name) => (
                      <Badge
                        key={name}
                        variant="secondary"
                        className="cursor-pointer hover:bg-destructive/10 hover:text-destructive transition-colors"
                        onClick={() => toggleService(name)}
                      >
                        {name} ✕
                      </Badge>
                    ))}
                  </div>
                )}

                <Separator />

                <div className="max-h-[400px] overflow-y-auto space-y-1 pr-1">
                  {loadingServices ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      Loading services...
                    </p>
                  ) : uniqueServiceNames.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No services found
                    </p>
                  ) : (
                    uniqueServiceNames.map((name) => (
                      <label
                        key={name}
                        className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                      >
                        <Checkbox
                          checked={selectedServices.includes(name)}
                          onCheckedChange={() => toggleService(name)}
                        />
                        <span className="text-sm text-foreground">{name}</span>
                      </label>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Hospital comparison */}
          <div className="lg:col-span-2 space-y-4">
            {selectedServices.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <DollarSign className="h-12 w-12 text-muted-foreground/30 mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    No services selected
                  </h3>
                  <p className="text-muted-foreground text-sm max-w-sm">
                    Select one or more services from the left panel to see
                    estimated costs across hospitals.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Summary row */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Card className="flex-1 border-success/30 bg-success/5">
                    <CardContent className="py-4 flex items-center gap-3">
                      <TrendingDown className="h-5 w-5 text-success" />
                      <div>
                        <p className="text-xs text-muted-foreground">Lowest estimate</p>
                        <p className="text-lg font-bold text-foreground">
                          KES {cheapest?.total.toLocaleString() ?? "—"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                          {cheapest?.hospital.name}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="flex-1 border-destructive/30 bg-destructive/5">
                    <CardContent className="py-4 flex items-center gap-3">
                      <TrendingUp className="h-5 w-5 text-destructive" />
                      <div>
                        <p className="text-xs text-muted-foreground">Highest estimate</p>
                        <p className="text-lg font-bold text-foreground">
                          KES {mostExpensive?.total.toLocaleString() ?? "—"}
                        </p>
                        <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                          {mostExpensive?.hospital.name}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <div className="flex items-center">
                    <Select value={sortBy} onValueChange={(v) => setSortBy(v as "low" | "high")}>
                      <SelectTrigger className="w-[160px]">
                        <ArrowUpDown className="h-4 w-4 mr-1" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Lowest first</SelectItem>
                        <SelectItem value="high">Highest first</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Hospital cards */}
                <AnimatePresence mode="popLayout">
                  {hospitalEstimates.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="py-10 text-center">
                        <p className="text-muted-foreground text-sm">
                          No hospitals offer the selected services.
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    hospitalEstimates.map((est, idx) => (
                      <motion.div
                        key={est.hospital.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ delay: idx * 0.04 }}
                      >
                        <Card
                          className={
                            est === cheapest
                              ? "border-success/50 shadow-success/10 shadow-md"
                              : ""
                          }
                        >
                          <CardContent className="py-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                                  <Building2 className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                                    {est.hospital.name}
                                    {est === cheapest && (
                                      <Badge className="bg-success text-success-foreground text-[10px]">
                                        Best Price
                                      </Badge>
                                    )}
                                  </h3>
                                  <p className="text-xs text-muted-foreground">
                                    {est.hospital.location}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-bold text-foreground">
                                  KES {est.total.toLocaleString()}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {est.matchedCount}/{selectedServices.length}{" "}
                                  services available
                                </p>
                              </div>
                            </div>
                            <Separator className="mb-3" />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {est.breakdown.map((item) => (
                                <div
                                  key={item.name}
                                  className="flex items-center justify-between text-sm px-2 py-1 rounded bg-muted/50"
                                >
                                  <span className="text-foreground truncate mr-2">
                                    {item.name}
                                  </span>
                                  {item.fee !== null ? (
                                    <span className="text-muted-foreground font-medium whitespace-nowrap">
                                      KES {item.fee.toLocaleString()}
                                    </span>
                                  ) : (
                                    <span className="text-destructive text-xs">
                                      N/A
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default FeeEstimator;
