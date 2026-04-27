import { useState } from "react";
import { format, getDay } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useDoctorAvailability, getDayName, generateTimeSlots } from "@/hooks/useDoctorAvailability";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { CalendarIcon, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logActivity, LOG_ACTIONS } from "@/hooks/useActivityLog";

interface DoctorBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor: {
    id: string;
    name: string;
    specialty: string;
    hospitalId: string;
    hospitalName: string;
  };
}

const validateName = (name: string) => /^[a-zA-Z\s'-]{2,100}$/.test(name.trim());

const DoctorBookingDialog = ({ open, onOpenChange, doctor }: DoctorBookingDialogProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: availability = [] } = useDoctorAvailability(doctor.id);

  const [bookDate, setBookDate] = useState<Date>();
  const [bookTime, setBookTime] = useState("");
  const [patientName, setPatientName] = useState("");
  const [booking, setBooking] = useState(false);
  const [nameError, setNameError] = useState("");

  const availableDays = availability.map((a) => a.day_of_week);

  const isDateAvailable = (date: Date) => {
    const day = getDay(date);
    return availableDays.includes(day) && date >= new Date(new Date().toDateString());
  };

  const selectedDaySlots = bookDate
    ? availability.find((a) => a.day_of_week === getDay(bookDate))
    : null;

  const timeSlots = selectedDaySlots
    ? generateTimeSlots(selectedDaySlots.start_time, selectedDaySlots.end_time, selectedDaySlots.slot_duration_minutes)
    : [];

  const handleBook = async () => {
    if (!user) {
      toast({ title: "Please sign in", description: "You need to sign in to book.", variant: "destructive" });
      navigate("/auth");
      return;
    }

    if (!patientName.trim()) {
      setNameError("Name is required");
      return;
    }
    if (!validateName(patientName)) {
      setNameError("Please enter a valid name (letters only, 2-100 chars)");
      return;
    }

    if (!bookDate || !bookTime) {
      toast({ title: "Missing fields", description: "Please select a date and time.", variant: "destructive" });
      return;
    }
    setBooking(true);
    const { error } = await supabase.from("appointments").insert({
      hospital_id: doctor.hospitalId,
      user_id: user.id,
      patient_name: patientName.trim(),
      service: `Consultation — ${doctor.specialty}`,
      date: format(bookDate, "yyyy-MM-dd"),
      time: bookTime,
      doctor_id: doctor.id,
    } as any);
    setBooking(false);

    if (error) {
      toast({ title: "Booking failed", description: error.message, variant: "destructive" });
      return;
    }

    logActivity(LOG_ACTIONS.APPOINTMENT_CREATED, `Booked appointment with Dr. ${doctor.name} at ${doctor.hospitalName}`, { doctor_name: doctor.name, hospital: doctor.hospitalName });
    toast({ title: "Booking Confirmed! ✅", description: `Your appointment with ${doctor.name} is booked.` });
    onOpenChange(false);
    setBookDate(undefined);
    setBookTime("");
    setPatientName("");
    setNameError("");
  };

  const availableDayNames = availability.map((a) => getDayName(a.day_of_week));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Book with {doctor.name}</DialogTitle>
          <DialogDescription>{doctor.specialty} at {doctor.hospitalName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Available days info */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Available Days</label>
            <div className="flex flex-wrap gap-1.5">
              {availableDayNames.length > 0 ? (
                availableDayNames.map((day) => (
                  <Badge key={day} variant="secondary" className="text-xs">{day}</Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No availability set</p>
              )}
            </div>
          </div>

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
            <label className="mb-1.5 block text-sm font-semibold">Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left h-11", !bookDate && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {bookDate ? format(bookDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={bookDate}
                  onSelect={(d) => { setBookDate(d); setBookTime(""); }}
                  disabled={(d) => !isDateAvailable(d)}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {bookDate && timeSlots.length > 0 && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                <Clock className="mr-1 inline h-3.5 w-3.5" /> Time Slot
              </label>
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {timeSlots.map((t) => (
                  <Button
                    key={t}
                    type="button"
                    variant={bookTime === t ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => setBookTime(t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleBook} className="w-full h-11 font-semibold" disabled={booking || !bookDate || !bookTime || !patientName.trim()}>
            {booking ? "Booking..." : "Confirm Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DoctorBookingDialog;
