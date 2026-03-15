import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, User, Calendar, Heart, Phone, AlertTriangle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

interface PatientProfileDialogProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PatientProfileDialog = ({ userId, open, onOpenChange }: PatientProfileDialogProps) => {
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["patient-profile-detail", userId],
    enabled: !!userId && open,
    queryFn: async () => {
      const [{ data: prof }, { data: patient }] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", userId!).single(),
        supabase.from("patient_profiles").select("*").eq("user_id", userId!).single(),
      ]);
      return { profile: prof, patient };
    },
  });

  const { data: appointments = [], isLoading: apptsLoading } = useQuery({
    queryKey: ["patient-appointments-admin", userId],
    enabled: !!userId && open,
    queryFn: async () => {
      const { data } = await supabase
        .from("appointments")
        .select("*, hospitals(name)")
        .eq("user_id", userId!)
        .order("date", { ascending: false })
        .limit(20);
      return data || [];
    },
  });

  const handleUpdateAppointment = async (appointmentId: string, status: string) => {
    const { error } = await supabase.from("appointments").update({ status } as any).eq("id", appointmentId);
    if (error) {
      toast({ title: "Error updating appointment", description: error.message, variant: "destructive" });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["patient-appointments-admin", userId] });
    toast({ title: `Appointment ${status}` });
  };

  const prof = profile?.profile;
  const patient = profile?.patient;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" /> Patient Profile
          </DialogTitle>
          <DialogDescription>View patient details and manage their appointments</DialogDescription>
        </DialogHeader>

        {profileLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : prof ? (
          <div className="space-y-4">
            {/* Profile Header */}
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {(prof.full_name || "?").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-bold text-foreground text-lg">{prof.full_name || "Unnamed"}</h3>
                <p className="text-sm text-muted-foreground">Joined {new Date(prof.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Medical Info */}
            {patient && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {patient.gender && (
                  <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Gender</p><p className="text-sm font-medium text-foreground">{patient.gender}</p></CardContent></Card>
                )}
                {patient.blood_type && (
                  <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground flex items-center gap-1"><Heart className="h-3 w-3" /> Blood Type</p><p className="text-sm font-medium text-foreground">{patient.blood_type}</p></CardContent></Card>
                )}
                {patient.date_of_birth && (
                  <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> DOB</p><p className="text-sm font-medium text-foreground">{patient.date_of_birth}</p></CardContent></Card>
                )}
                {patient.allergies && (
                  <Card className="col-span-2 sm:col-span-3"><CardContent className="p-3"><p className="text-xs text-muted-foreground flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Allergies</p><p className="text-sm font-medium text-foreground">{patient.allergies}</p></CardContent></Card>
                )}
                {patient.chronic_conditions && (
                  <Card className="col-span-2 sm:col-span-3"><CardContent className="p-3"><p className="text-xs text-muted-foreground">Chronic Conditions</p><p className="text-sm font-medium text-foreground">{patient.chronic_conditions}</p></CardContent></Card>
                )}
                {patient.emergency_contact_name && (
                  <Card className="col-span-2 sm:col-span-3"><CardContent className="p-3"><p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Emergency Contact</p><p className="text-sm font-medium text-foreground">{patient.emergency_contact_name} — {patient.emergency_contact_phone}</p></CardContent></Card>
                )}
              </div>
            )}

            {/* Appointments */}
            <div>
              <h4 className="font-semibold text-foreground mb-2">Appointments</h4>
              {apptsLoading ? (
                <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : appointments.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No appointments found</p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Hospital</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {appointments.map((a: any) => (
                        <TableRow key={a.id}>
                          <TableCell className="text-sm">{(a.hospitals as any)?.name || "—"}</TableCell>
                          <TableCell className="text-sm">{a.service}</TableCell>
                          <TableCell className="text-sm">{a.date} {a.time}</TableCell>
                          <TableCell>
                            <Badge variant={a.status === "confirmed" ? "default" : a.status === "cancelled" ? "destructive" : "secondary"}>
                              {a.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Select onValueChange={(val) => handleUpdateAppointment(a.id, val)}>
                              <SelectTrigger className="w-[120px] h-8 text-xs ml-auto">
                                <SelectValue placeholder="Change..." />
                              </SelectTrigger>
                              <SelectContent>
                                {["pending", "confirmed", "cancelled", "rescheduled"].filter(s => s !== a.status).map(s => (
                                  <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">Profile not found</p>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PatientProfileDialog;
