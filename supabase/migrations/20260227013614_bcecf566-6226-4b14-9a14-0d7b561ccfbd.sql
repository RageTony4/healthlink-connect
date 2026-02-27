
-- Create doctor_availability table for time slots
CREATE TABLE public.doctor_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  slot_duration_minutes integer NOT NULL DEFAULT 30,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Add doctor_id to appointments (nullable for backward compat)
ALTER TABLE public.appointments ADD COLUMN doctor_id uuid REFERENCES public.doctors(id) ON DELETE SET NULL;

-- RLS for doctor_availability
ALTER TABLE public.doctor_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view doctor availability"
  ON public.doctor_availability FOR SELECT
  USING (true);

CREATE POLICY "Hospital admins can manage availability"
  ON public.doctor_availability FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.doctors d
      JOIN public.hospitals h ON h.id = d.hospital_id
      WHERE d.id = doctor_availability.doctor_id
      AND h.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Super admins can manage availability"
  ON public.doctor_availability FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'));
