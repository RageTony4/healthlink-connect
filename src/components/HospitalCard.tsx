import { HospitalWithDetails } from "@/hooks/useHospitals";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Siren, Baby, FlaskConical, Pill, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  hospital: HospitalWithDetails;
  onClick: () => void;
  index?: number;
}

const HospitalCard = ({ hospital, onClick, index = 0 }: Props) => {
  const fees = hospital.services.map((s) => s.fee).filter((f) => f > 0);
  const minFee = fees.length > 0 ? Math.min(...fees) : null;

  const icons = [
    hospital.has_er && { icon: Siren, label: "24/7 ER", color: "text-destructive" },
    hospital.has_maternity && { icon: Baby, label: "Maternity", color: "text-primary" },
    hospital.has_lab && { icon: FlaskConical, label: "Lab", color: "text-success" },
    hospital.has_pharmacy && { icon: Pill, label: "Pharmacy", color: "text-primary" },
  ].filter(Boolean) as { icon: any; label: string; color: string }[];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Card
        className="cursor-pointer group transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 hover:border-primary/20 overflow-hidden"
        onClick={onClick}
      >
        <CardContent className="p-0">
          {/* Top accent bar */}
          <div className="h-1 gradient-primary" />

          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-foreground leading-tight group-hover:text-primary transition-colors">
                  {hospital.name}
                </h3>
                <div className="mt-2 space-y-1">
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                    <span className="truncate">{hospital.address}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-primary/60" />
                    <span>{hospital.operating_hours}</span>
                  </p>
                </div>
              </div>
              {minFee !== null && (
                <Badge className="shrink-0 bg-success/10 text-success border-success/20 hover:bg-success/15 font-semibold">
                  From KES {minFee.toLocaleString()}
                </Badge>
              )}
            </div>

            {icons.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {icons.map(({ icon: Icon, label, color }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                  >
                    <Icon className={`h-3 w-3 ${color}`} /> {label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                {hospital.doctors.length} Doctor{hospital.doctors.length !== 1 ? "s" : ""} · {hospital.services.length} Service{hospital.services.length !== 1 ? "s" : ""}
              </p>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default HospitalCard;
