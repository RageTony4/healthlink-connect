import { useState } from "react";
import { useAllActivityLogs, ActivityLog } from "@/hooks/useActivityLog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Activity, User, Building2, Shield, Calendar, UserPlus, Trash2 } from "lucide-react";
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

const ActivityLogPanel = () => {
  const [search, setSearch] = useState("");
  const { data: logs = [], isLoading } = useAllActivityLogs(100, search);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-foreground">Activity Logs</h2>
        <Badge variant="outline" className="text-xs shrink-0">{logs.length} entries</Badge>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <Input
          placeholder="Search logs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-16rem)] sm:h-[600px]">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Loading logs...</div>
            ) : logs.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                <Activity className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2" />
                No activity logs found.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {logs.map((log: any) => {
                  const config = ACTION_CONFIG[log.action] || { icon: Activity, color: "text-muted-foreground", label: log.action };
                  const Icon = config.icon;
                  return (
                    <div key={log.id} className="flex items-start gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 hover:bg-muted/30 transition-colors">
                      <div className={`mt-0.5 rounded-lg bg-muted p-1.5 sm:p-2 ${config.color}`}>
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-medium text-foreground truncate max-w-[120px] sm:max-w-none">{(log as any).user_name || "User"}</span>
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2 sm:truncate">{log.description}</p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground/60 mt-0.5 sm:mt-1">
                          {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityLogPanel;
