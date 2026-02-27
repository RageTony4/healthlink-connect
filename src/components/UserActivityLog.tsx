import { useUserActivityLogs, ActivityLog } from "@/hooks/useActivityLog";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, User, Building2, Shield, Calendar, UserPlus, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ACTION_CONFIG: Record<string, { icon: typeof Activity; color: string; label: string }> = {
  user_signup: { icon: UserPlus, color: "text-success", label: "Sign Up" },
  user_login: { icon: User, color: "text-primary", label: "Login" },
  hospital_approved: { icon: Building2, color: "text-success", label: "Approved" },
  hospital_rejected: { icon: Building2, color: "text-destructive", label: "Rejected" },
  hospital_deleted: { icon: Trash2, color: "text-destructive", label: "Deleted" },
  hospital_registered: { icon: Building2, color: "text-primary", label: "Registered" },
  role_assigned: { icon: Shield, color: "text-primary", label: "Role Assigned" },
  role_removed: { icon: Shield, color: "text-muted-foreground", label: "Role Removed" },
  appointment_created: { icon: Calendar, color: "text-success", label: "Appointment" },
  appointment_updated: { icon: Calendar, color: "text-primary", label: "Updated" },
  profile_updated: { icon: User, color: "text-primary", label: "Profile" },
};

const UserActivityLog = () => {
  const { user } = useAuth();
  const { data: logs = [], isLoading } = useUserActivityLogs(user?.id, 15);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" /> Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-sm text-muted-foreground py-4 text-center">Loading...</div>
        ) : logs.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">
            <Activity className="mx-auto h-6 w-6 text-muted-foreground/30 mb-1" />
            No activity yet
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-1">
              {logs.map((log) => {
                const config = ACTION_CONFIG[log.action] || { icon: Activity, color: "text-muted-foreground", label: log.action };
                const Icon = config.icon;
                return (
                  <div key={log.id} className="flex items-start gap-2.5 py-2 px-1">
                    <div className={`mt-0.5 ${config.color}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{log.description}</p>
                      <p className="text-xs text-muted-foreground/60">
                        {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default UserActivityLog;
