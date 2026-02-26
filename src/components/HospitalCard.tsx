import { Hospital } from "@/data/mock-data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Siren, Baby, FlaskConical, Pill } from "lucide-react";

interface Props {
  hospital: Hospital;
  onClick: () => void;
}

const HospitalCard = ({ hospital, onClick }: Props) => {
  const minFee = Math.min(...hospital.services.map((s) => s.fee).filter((f) => f > 0));
  const icons = [
    hospital.hasER && { icon: Siren, label: "24/7 ER" },
    hospital.hasMaternity && { icon: Baby, label: "Maternity" },
    hospital.hasLab && { icon: FlaskConical, label: "Lab" },
    hospital.hasPharmacy && { icon: Pill, label: "Pharmacy" },
  ].filter(Boolean) as { icon: any; label: string }[];

  return (
    <Card
      className="cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 hover:border-primary/30"
      onClick={onClick}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold text-foreground leading-tight">{hospital.name}</h3>
          {minFee > 0 && (
            <Badge className="shrink-0 bg-success text-success-foreground hover:bg-success/90 whitespace-nowrap">
              From KES {minFee.toLocaleString()}
            </Badge>
          )}
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>{hospital.address}</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{hospital.operatingHours}</span>
        </div>
        {icons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {icons.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                <Icon className="h-3 w-3" /> {label}
              </span>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          {hospital.staff.length} Doctor{hospital.staff.length !== 1 ? "s" : ""} · {hospital.services.length} Service{hospital.services.length !== 1 ? "s" : ""}
        </p>
      </CardContent>
    </Card>
  );
};

export default HospitalCard;
