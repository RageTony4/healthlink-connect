import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { format } from "date-fns";
import { useApp } from "@/context/AppContext";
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
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import {
  ArrowLeft, MapPin, Phone, Mail, Clock, Stethoscope, CalendarIcon,
  User, GraduationCap, Wallet, Siren, Baby, FlaskConical, Pill,
} from "lucide-react";

const times = ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];

const HospitalProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hospitals, addAppointment } = useApp();
  const hospital = hospitals.find((h) => h.id === id);

  const [bookOpen, setBookOpen] = useState(false);
  const [bookDate, setBookDate] = useState<Date>();
  const [bookTime, setBookTime] = useState("");
  const [bookService, setBookService] = useState("");
  const [patientName, setPatientName] = useState("");

  if (!hospital) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-xl text-muted-foreground">Hospital not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/")}>Go Back</Button>
      </div>
    );
  }

  const minFee = Math.min(...hospital.services.map((s) => s.fee).filter((f) => f > 0));

  const handleBook = () => {
    if (!bookDate || !bookTime || !bookService || !patientName.trim()) {
      toast({ title: "Missing fields", description: "Please fill all booking details.", variant: "destructive" });
      return;
    }
    addAppointment({
      id: `a-${Date.now()}`,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      patientName: patientName.trim(),
      service: bookService,
      date: format(bookDate, "yyyy-MM-dd"),
      time: bookTime,
      status: "pending",
    });
    toast({ title: "Booking Confirmed! ✅", description: `Your visit to ${hospital.name} is booked for ${format(bookDate, "PPP")} at ${bookTime}.` });
    setBookOpen(false);
    setBookDate(undefined);
    setBookTime("");
    setBookService("");
    setPatientName("");
  };

  const featureIcons = [
    hospital.hasER && { icon: Siren, label: "24/7 Emergency" },
    hospital.hasMaternity && { icon: Baby, label: "Maternity" },
    hospital.hasLab && { icon: FlaskConical, label: "Laboratory" },
    hospital.hasPharmacy && { icon: Pill, label: "Pharmacy" },
  ].filter(Boolean) as { icon: any; label: string }[];

  return (
    <main className="min-h-screen bg-background pb-20">
      <div className="container mx-auto px-4 py-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Search
        </Button>

        {/* Header */}
        <div className="rounded-2xl border bg-card p-6 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-foreground md:text-3xl">{hospital.name}</h1>
                <Badge className="bg-success text-success-foreground">Verified</Badge>
              </div>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {hospital.address}</p>
                <p className="flex items-center gap-2"><Clock className="h-4 w-4" /> {hospital.operatingHours}</p>
              </div>
              {featureIcons.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {featureIcons.map(({ icon: Icon, label }) => (
                    <span key={label} className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                      <Icon className="h-3 w-3" /> {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
              <Button size="lg" onClick={() => setBookOpen(true)} className="text-base">
                <CalendarIcon className="mr-2 h-5 w-5" /> Book Physical Visit
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base">
                <a href={`tel:${hospital.phone.replace(/\s/g, "")}`}>
                  <Phone className="mr-2 h-5 w-5" /> Call Hospital
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="services" className="mt-6">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="services"><Wallet className="mr-1.5 h-4 w-4" /> Services & Fees</TabsTrigger>
            <TabsTrigger value="staff"><Stethoscope className="mr-1.5 h-4 w-4" /> Staff Directory</TabsTrigger>
            <TabsTrigger value="contact"><Phone className="mr-1.5 h-4 w-4" /> Contact</TabsTrigger>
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
              {hospital.staff.map((doc) => (
                <Card key={doc.id}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{doc.name}</h4>
                        <p className="text-sm text-primary">{doc.specialty}</p>
                      </div>
                    </div>
                    <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                      <GraduationCap className="h-4 w-4 shrink-0" /> {doc.qualifications}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contact">
            <Card className="mt-4">
              <CardContent className="p-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-3">
                    <p className="flex items-center gap-3 text-foreground"><Phone className="h-5 w-5 text-primary" /> {hospital.phone}</p>
                    <p className="flex items-center gap-3 text-foreground"><Mail className="h-5 w-5 text-primary" /> {hospital.email}</p>
                    <p className="flex items-center gap-3 text-foreground"><Clock className="h-5 w-5 text-primary" /> {hospital.operatingHours}</p>
                    <p className="flex items-center gap-3 text-foreground"><MapPin className="h-5 w-5 text-primary" /> {hospital.address}</p>
                  </div>
                  <div className="rounded-xl border bg-muted/50 flex items-center justify-center min-h-[200px]">
                    <div className="text-center text-muted-foreground">
                      <MapPin className="mx-auto h-10 w-10 mb-2" />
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Book Physical Visit</DialogTitle>
            <DialogDescription>Schedule a visit to {hospital.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Your Name</label>
              <Input value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Enter your name" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Service</label>
              <Select value={bookService} onValueChange={setBookService}>
                <SelectTrigger><SelectValue placeholder="Select a service" /></SelectTrigger>
                <SelectContent>
                  {hospital.services.map((s) => (
                    <SelectItem key={s.id} value={s.name}>{s.name} — KES {s.fee.toLocaleString()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left", !bookDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {bookDate ? format(bookDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={bookDate}
                    onSelect={setBookDate}
                    disabled={(d) => d < new Date()}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Time</label>
              <Select value={bookTime} onValueChange={setBookTime}>
                <SelectTrigger><SelectValue placeholder="Select time" /></SelectTrigger>
                <SelectContent>
                  {times.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleBook} className="w-full">Confirm Booking</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default HospitalProfile;
