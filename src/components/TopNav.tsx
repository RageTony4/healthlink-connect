import { useApp, Role } from "@/context/AppContext";
import { Link, useLocation } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const TopNav = () => {
  const { role, setRole } = useApp();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Heart className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-foreground">Health-Link</span>
        </Link>

        <div className="flex items-center gap-3">
          {role === "patient" && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/appointments" className="flex items-center gap-1.5">
                <CalendarIcon className="h-4 w-4" /> <span className="hidden sm:inline">My Appointments</span>
              </Link>
            </Button>
          )}
          <Select value={role} onValueChange={(v) => setRole(v as Role)}>
            <SelectTrigger className="w-[160px] text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="patient">👤 Patient</SelectItem>
              <SelectItem value="hospital-admin">🏥 Hospital Admin</SelectItem>
              <SelectItem value="super-admin">🛡️ Super Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
