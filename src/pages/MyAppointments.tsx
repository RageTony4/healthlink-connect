import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Clock, MapPin } from "lucide-react";

const MyAppointments = () => {
  const { appointments } = useApp();

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-success/10 text-success",
    rescheduled: "bg-primary/10 text-primary",
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">My Appointments</h1>
        {appointments.length === 0 ? (
          <div className="rounded-xl border bg-card p-12 text-center">
            <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-lg text-muted-foreground">No appointments yet. Book a visit from a hospital profile.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {appointments.map((a) => (
              <Card key={a.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-foreground">{a.hospitalName}</h3>
                    <Badge className={statusColor[a.status]}>{a.status}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{a.service}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CalendarIcon className="h-3.5 w-3.5" /> {a.date}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> {a.time}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">Patient: {a.patientName}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyAppointments;
