import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  description: string;
  metadata: Record<string, any>;
  created_at: string;
}

export const logActivity = async (
  action: string,
  description: string,
  metadata: Record<string, any> = {}
) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("activity_logs" as any).insert({
    user_id: user.id,
    action,
    description,
    metadata,
  });
};

export const useUserActivityLogs = (userId?: string, limit = 20) => {
  return useQuery({
    queryKey: ["activity-logs", userId, limit],
    queryFn: async () => {
      const { data } = await (supabase.from("activity_logs" as any) as any)
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit);
      return (data || []) as ActivityLog[];
    },
    enabled: !!userId,
  });
};

export const useAllActivityLogs = (limit = 50, search = "") => {
  return useQuery({
    queryKey: ["all-activity-logs", limit, search],
    queryFn: async () => {
      let query = (supabase.from("activity_logs" as any) as any)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (search.trim()) {
        query = query.or(`action.ilike.%${search.trim()}%,description.ilike.%${search.trim()}%`);
      }

      const { data } = await query;
      const logs = (data || []) as ActivityLog[];

      // Fetch profile names for all unique user_ids
      const userIds = [...new Set(logs.map((l) => l.user_id))];
      if (userIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name")
        .in("user_id", userIds);

      const nameMap: Record<string, string> = {};
      (profiles || []).forEach((p: any) => {
        nameMap[p.user_id] = p.full_name || "Unknown";
      });

      return logs.map((l) => ({ ...l, user_name: nameMap[l.user_id] || "Unknown" }));
    },
  });
};

// Action type constants
export const LOG_ACTIONS = {
  USER_SIGNUP: "user_signup",
  USER_LOGIN: "user_login",
  HOSPITAL_APPROVED: "hospital_approved",
  HOSPITAL_REJECTED: "hospital_rejected",
  HOSPITAL_DELETED: "hospital_deleted",
  HOSPITAL_REGISTERED: "hospital_registered",
  ROLE_ASSIGNED: "role_assigned",
  ROLE_REMOVED: "role_removed",
  APPOINTMENT_CREATED: "appointment_created",
  APPOINTMENT_UPDATED: "appointment_updated",
  PROFILE_UPDATED: "profile_updated",
} as const;
