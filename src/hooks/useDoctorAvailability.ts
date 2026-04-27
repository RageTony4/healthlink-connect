import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DoctorAvailability {
  id: string;
  doctor_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  is_available: boolean;
}

export const useDoctorAvailability = (doctorId: string) => {
  return useQuery({
    queryKey: ["doctor-availability", doctorId],
    queryFn: async (): Promise<DoctorAvailability[]> => {
      const { data, error } = await supabase
        .from("doctor_availability" as any)
        .select("*")
        .eq("doctor_id", doctorId)
        .eq("is_available", true)
        .order("day_of_week");
      if (error) throw error;
      return (data as any) || [];
    },
    enabled: !!doctorId,
  });
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const getDayName = (day: number) => DAY_NAMES[day] || "";

export const generateTimeSlots = (startTime: string, endTime: string, durationMinutes: number): string[] => {
  const slots: string[] = [];
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);
  let current = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (current + durationMinutes <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    slots.push(`${h12}:${m.toString().padStart(2, "0")} ${ampm}`);
    current += durationMinutes;
  }
  return slots;
};
