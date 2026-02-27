import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface HospitalWithDetails {
  id: string;
  name: string;
  address: string;
  location: string;
  phone: string;
  email: string;
  operating_hours: string;
  website_url: string;
  verified: boolean;
  has_er: boolean;
  has_maternity: boolean;
  has_lab: boolean;
  has_pharmacy: boolean;
  admin_user_id: string | null;
  services: { id: string; name: string; category: string; fee: number }[];
  doctors: { id: string; name: string; specialty: string; qualifications: string; avatar_url: string | null }[];
  images: { id: string; image_url: string; caption: string }[];
}

export const useHospitals = () => {
  return useQuery({
    queryKey: ["hospitals"],
    queryFn: async (): Promise<HospitalWithDetails[]> => {
      const { data: hospitals, error } = await supabase
        .from("hospitals")
        .select("*")
        .eq("verified", true);

      if (error) throw error;

      const ids = (hospitals || []).map((h: any) => h.id);

      const [servicesRes, doctorsRes, imagesRes] = await Promise.all([
        supabase.from("services").select("*").in("hospital_id", ids),
        supabase.from("doctors").select("*").in("hospital_id", ids),
        supabase.from("hospital_images").select("*").in("hospital_id", ids),
      ]);

      return (hospitals || []).map((h: any) => ({
        ...h,
        services: (servicesRes.data || []).filter((s: any) => s.hospital_id === h.id),
        doctors: (doctorsRes.data || []).filter((d: any) => d.hospital_id === h.id),
        images: (imagesRes.data || []).filter((i: any) => i.hospital_id === h.id),
      }));
    },
  });
};

export const useHospital = (id: string) => {
  return useQuery({
    queryKey: ["hospital", id],
    queryFn: async (): Promise<HospitalWithDetails | null> => {
      const { data: hospital, error } = await supabase
        .from("hospitals")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !hospital) return null;

      const [servicesRes, doctorsRes, imagesRes] = await Promise.all([
        supabase.from("services").select("*").eq("hospital_id", id),
        supabase.from("doctors").select("*").eq("hospital_id", id),
        supabase.from("hospital_images").select("*").eq("hospital_id", id).order("created_at", { ascending: false }),
      ]);

      return {
        ...(hospital as any),
        services: servicesRes.data || [],
        doctors: doctorsRes.data || [],
        images: imagesRes.data || [],
      };
    },
    enabled: !!id,
  });
};
