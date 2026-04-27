import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { format } from "date-fns";
import { useHospital } from "@/hooks/useHospitals";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  ArrowLeft, MapPin, Phone, Mail, Clock, Stethoscope, CalendarIcon,
  User, GraduationCap, Wallet, Siren, Baby, FlaskConical, Pill, CheckCircle, Globe, ImageIcon, ExternalLink,
} from "lucide-react";

const times = ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];

const validateName = (name: string) => /^[a-zA-Z\s'-]{2,100}$/.test(name.trim());

const HospitalProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: hospital, isLoading } = useHospital(id || "");

  const [bookOpen, setBookOpen] = useState(false);
  const [bookDate, setBookDate] = useState<Date>();
  const [bookTime, setBookTime] = useState("");
  const [bookService, setBookService] = useState("");
  const [patientName, setPatientName] = useState("");
  const [booking, setBooking] = useState(false);
  const [nameError, setNameError] = useState("");

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-4" />
        <Skeleton className="h-48 rounded-2xl mb-6" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-xl text-muted-foreground">Hospital not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/")}>Go Back</Button>
      </div>
    );
  }

  const handleBook = async () => {
    if (!user) {
      toast({ title: "Please sign in", description: "You need to sign in to book a visit.", variant: "destructive" });
      navigate("/auth");
      return;
    }

    // Validate name
    if (!patientName.trim()) {
      setNameError("Name is required");
      return;
    }
    if (!validateName(patientName)) {
      setNameError("Please enter a valid name (letters only, 2-100 chars)");
      return;
    }

    if (!bookDate || !bookTime || !bookService) {
      toast({ title: "Missing fields", description: "Please fill all booking details.", variant: "destructive" });
      return;
    }
    setBooking(true);
    const { error } = await supabase.from("appointments").insert({
      hospital_id: hospital.id,
      user_id: user.id,
      patient_name: patientName.trim(),
      service: bookService,
      date: format(bookDate, "yyyy-MM-dd"),
      time: bookTime,
    } as any);
    setBooking(false);

    if (error) {
      toast({ title: "Booking failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Booking Confirmed! ✅", description: `Your visit to ${hospital.name} is booked.` });
    setBookOpen(false);
    setBookDate(undefined);
    setBookTime("");
    setBookService("");
    setPatientName("");
    setNameError("");
  };

  const featureIcons = [
    hospital.has_er && { icon: Siren, label: "24/7 Emergency" },
    hospital.has_maternity && { icon: Baby, label: "Maternity" },
    hospital.has_lab && { icon: FlaskConical, label: "Laboratory" },
    hospital.has_pharmacy && { icon: Pill, label: "Pharmacy" },
  ].filter(Boolean) as { icon: any; label: string }[];

  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="container mx-auto px-4 py-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Search
        </Button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border bg-card p-6 md:p-8 overflow-hidden relative"
        >
          <div className="absolute top-0 left-0 right-0 h-1 gradient-primary" />
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-foreground md:text-3xl">{hospital.name}</h1>
                <Badge className="bg-success/10 text-success border-success/20">
                  <CheckCircle className="mr-1 h-3 w-3" /> Verified
                </Badge>
              </div>
              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary/60" /> {hospital.address}</p>
                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary/60" /> {hospital.operating_hours}</p>
                {hospital.website_url && (
                  <a
                    href={hospital.website_url.startsWith("http") ? hospital.website_url : `https://${hospital.website_url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-primary hover:underline break-all"
                  >
                    <Globe className="h-4 w-4 shrink-0" /> <span className="truncate">{hospital.website_url}</span> <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>
              {featureIcons.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {featureIcons.map(({ icon: Icon, label }) => (
                    <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" /> {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col">
              <Button size="lg" onClick={() => setBookOpen(true)} className="text-base font-semibold shadow-lg shadow-primary/20">
                <CalendarIcon className="mr-2 h-5 w-5" /> Book Physical Visit
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base">
                <a href={`tel:${hospital.phone.replace(/\s/g, "")}`}>
                  <Phone className="mr-2 h-5 w-5" /> Call Hospital
                </a>
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="services" className="mt-6">
          <TabsList className="w-full justify-start bg-muted/50 overflow-x-auto flex-nowrap">
            <TabsTrigger value="services" className="text-xs sm:text-sm whitespace-nowrap"><Wallet className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Services & </span>Fees</TabsTrigger>
            <TabsTrigger value="staff" className="text-xs sm:text-sm whitespace-nowrap"><Stethoscope className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" /> <span className="hidden sm:inline">Staff </span>Doctors</TabsTrigger>
            {hospital.images.length > 0 && (
              <TabsTrigger value="gallery" className="text-xs sm:text-sm whitespace-nowrap"><ImageIcon className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" /> Photos</TabsTrigger>
            )}
            <TabsTrigger value="contact" className="text-xs sm:text-sm whitespace-nowrap"><Phone className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" /> Contact</TabsTrigger>
          </TabsList>

          <TabsContent value="services">
            <Card className="mt-4">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Fee (KES)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hospital.services.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell><Badge variant="secondary">{s.category}</Badge></TableCell>
                        <TableCell className="text-right font-semibold">{s.fee === 0 ? "FREE" : s.fee.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff">
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {hospital.doctors.map((doc, i) => (
                <motion.div key={doc.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <Card>
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <User className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground">{doc.name}</h4>
                          <p className="text-sm text-primary font-medium">{doc.specialty}</p>
                        </div>
                      </div>
                      <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                        <GraduationCap className="h-4 w-4 shrink-0" /> {doc.qualifications}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {hospital.images.length > 0 && (
            <TabsContent value="gallery">
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {hospital.images.map((img, i) => (
                  <motion.div key={img.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}>
                    <Card className="overflow-hidden">
                      <div className="aspect-video">
                        <img
                          src={img.image_url}
                          alt={img.caption || "Hospital facility"}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      {img.caption && (
                        <CardContent className="p-3">
                          <p className="text-sm text-muted-foreground">{img.caption}</p>
                        </CardContent>
                      )}
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          )}

          <TabsContent value="contact">
            <Card className="mt-4">
              <CardContent className="p-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-4">
                    <p className="flex items-center gap-3 text-foreground"><Phone className="h-5 w-5 text-primary" /> {hospital.phone}</p>
                    <p className="flex items-center gap-3 text-foreground"><Mail className="h-5 w-5 text-primary" /> {hospital.email}</p>
                    <p className="flex items-center gap-3 text-foreground"><Clock className="h-5 w-5 text-primary" /> {hospital.operating_hours}</p>
                    <p className="flex items-center gap-3 text-foreground"><MapPin className="h-5 w-5 text-primary" /> {hospital.address}</p>
                  </div>
                  <div className="rounded-xl border bg-muted/50 flex items-center justify-center min-h-[200px]">
                    <div className="text-center text-muted-foreground">
                      <MapPin className="mx-auto h-10 w-10 mb-2 opacity-30" />
                      <p className="text-sm">Map placeholder</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Booking Dialog */}
      <Dialog open={bookOpen} onOpenChange={setBookOpen}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book Physical Visit</DialogTitle>
            <DialogDescription>Schedule a visit to {hospital.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Your Name</label>
              <Input
                value={patientName}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^a-zA-Z\s'-]/g, "");
                  setPatientName(val);
                  setNameError("");
                }}
                placeholder="Enter your name"
                className={cn("h-11", nameError && "border-destructive")}
                maxLength={100}
              />
              {nameError && <p className="text-sm text-destructive mt-1">{nameError}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Service</label>
              <Select value={bookService} onValueChange={setBookService}>
                <SelectTrigger className="h-11"><SelectValue placeholder="Select a service" /></SelectTrigger>
                <SelectContent>
                  {hospital.services.map((s) => (
                    <SelectItem key={s.id} value={s.name}>{s.name} — KES {s.fee.toLocaleString()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left h-11", !bookDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {bookDate ? format(bookDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={bookDate} onSelect={setBookDate} disabled={(d) => d < new Date()} initialFocus className="p-3 pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Time</label>
              <Select value={bookTime} onValueChange={setBookTime}>
                <SelectTrigger className="h-11"><SelectValue placeholder="Select time" /></SelectTrigger>
                <SelectContent>
                  {times.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleBook} className="w-full h-11 font-semibold" disabled={booking}>
              {booking ? "Booking..." : "Confirm Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default HospitalProfile;
