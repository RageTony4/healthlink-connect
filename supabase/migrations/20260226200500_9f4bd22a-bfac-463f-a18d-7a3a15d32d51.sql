
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('patient', 'hospital_admin', 'super_admin');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'patient',
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Super admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));

-- Hospitals table
CREATE TABLE public.hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  location TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  operating_hours TEXT NOT NULL DEFAULT 'Mon-Fri: 8:00 AM - 5:00 PM',
  verified BOOLEAN NOT NULL DEFAULT false,
  has_er BOOLEAN NOT NULL DEFAULT false,
  has_maternity BOOLEAN NOT NULL DEFAULT false,
  has_lab BOOLEAN NOT NULL DEFAULT false,
  has_pharmacy BOOLEAN NOT NULL DEFAULT false,
  admin_user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view verified hospitals" ON public.hospitals FOR SELECT USING (verified = true OR auth.uid() = admin_user_id OR public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Hospital admins can update own hospital" ON public.hospitals FOR UPDATE USING (auth.uid() = admin_user_id);
CREATE POLICY "Super admins can manage hospitals" ON public.hospitals FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));

-- Services table
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  fee INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view services" ON public.services FOR SELECT USING (true);
CREATE POLICY "Hospital admins can manage services" ON public.services FOR ALL USING (
  EXISTS (SELECT 1 FROM public.hospitals WHERE id = hospital_id AND admin_user_id = auth.uid())
);

-- Doctors table
CREATE TABLE public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  qualifications TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view doctors" ON public.doctors FOR SELECT USING (true);
CREATE POLICY "Hospital admins can manage doctors" ON public.doctors FOR ALL USING (
  EXISTS (SELECT 1 FROM public.hospitals WHERE id = hospital_id AND admin_user_id = auth.uid())
);

-- Appointments table
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  service TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rescheduled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients can view own appointments" ON public.appointments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Patients can create appointments" ON public.appointments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Hospital admins can view hospital appointments" ON public.appointments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.hospitals WHERE id = hospital_id AND admin_user_id = auth.uid())
);
CREATE POLICY "Hospital admins can update appointment status" ON public.appointments FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.hospitals WHERE id = hospital_id AND admin_user_id = auth.uid())
);

-- Pending hospitals table
CREATE TABLE public.pending_hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  location TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  submitted_by UUID REFERENCES auth.users(id),
  submitted_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pending_hospitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins can manage pending hospitals" ON public.pending_hospitals FOR ALL USING (public.has_role(auth.uid(), 'super_admin'));
CREATE POLICY "Users can submit pending hospitals" ON public.pending_hospitals FOR INSERT WITH CHECK (auth.uid() = submitted_by);

-- Trigger function for auto-creating profile and default role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'patient');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_hospitals_updated_at BEFORE UPDATE ON public.hospitals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed mock hospital data
INSERT INTO public.hospitals (id, name, address, location, phone, email, operating_hours, verified, has_er, has_maternity, has_lab, has_pharmacy)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'MMUST Referral Clinic', 'Masinde Muliro University, Kakamega', 'Kakamega', '+254 700 111 222', 'info@mmustreferral.co.ke', 'Mon–Sat: 7:00 AM – 8:00 PM', true, true, false, true, true),
  ('a0000000-0000-0000-0000-000000000002', 'Kakamega General Hospital', 'Hospital Road, Kakamega Town', 'Kakamega', '+254 700 333 444', 'reception@kakamegagh.co.ke', '24/7', true, true, true, true, true),
  ('a0000000-0000-0000-0000-000000000003', 'Western Care Hospital', 'Lurambi Sub-County, Kakamega', 'Kakamega', '+254 700 555 666', 'hello@westerncare.co.ke', 'Mon–Fri: 8:00 AM – 6:00 PM', true, false, true, true, false);

-- Seed services
INSERT INTO public.services (hospital_id, name, category, fee) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'General Consultation', 'General', 500),
  ('a0000000-0000-0000-0000-000000000001', 'Dental Checkup', 'Dental', 1500),
  ('a0000000-0000-0000-0000-000000000001', 'X-Ray', 'Imaging', 2000),
  ('a0000000-0000-0000-0000-000000000001', 'Blood Test (CBC)', 'Lab', 800),
  ('a0000000-0000-0000-0000-000000000002', 'General Consultation', 'General', 300),
  ('a0000000-0000-0000-0000-000000000002', 'Maternity Package', 'Maternity', 25000),
  ('a0000000-0000-0000-0000-000000000002', 'Ultrasound', 'Imaging', 3000),
  ('a0000000-0000-0000-0000-000000000002', 'Malaria Test', 'Lab', 400),
  ('a0000000-0000-0000-0000-000000000002', 'Pediatric Consultation', 'Pediatric', 600),
  ('a0000000-0000-0000-0000-000000000003', 'General Consultation', 'General', 700),
  ('a0000000-0000-0000-0000-000000000003', 'Prenatal Care', 'Maternity', 2500),
  ('a0000000-0000-0000-0000-000000000003', 'Eye Examination', 'Ophthalmology', 1200),
  ('a0000000-0000-0000-0000-000000000003', 'HIV Testing', 'Lab', 0);

-- Seed doctors
INSERT INTO public.doctors (hospital_id, name, specialty, qualifications) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Dr. Amina Wekesa', 'General Practitioner', 'MBChB, University of Nairobi'),
  ('a0000000-0000-0000-0000-000000000001', 'Dr. Kevin Ochieng', 'Dentist', 'BDS, Moi University'),
  ('a0000000-0000-0000-0000-000000000002', 'Dr. Faith Njeri', 'Obstetrician', 'MBChB, MMed (OB/GYN), UoN'),
  ('a0000000-0000-0000-0000-000000000002', 'Dr. Samuel Kiprop', 'Pediatrician', 'MBChB, MMed (Paeds), Moi University'),
  ('a0000000-0000-0000-0000-000000000002', 'Dr. Lucy Akinyi', 'General Practitioner', 'MBChB, JKUAT'),
  ('a0000000-0000-0000-0000-000000000003', 'Dr. Grace Muthoni', 'Ophthalmologist', 'MBChB, MMed (Ophth), UoN'),
  ('a0000000-0000-0000-0000-000000000003', 'Dr. Peter Wafula', 'General Practitioner', 'MBChB, Maseno University');

-- Seed pending hospitals
INSERT INTO public.pending_hospitals (name, address, location, phone, email, submitted_date) VALUES
  ('Mumias Health Centre', 'Mumias Town, Kakamega County', 'Kakamega', '+254 700 777 888', 'info@mumiashc.co.ke', '2026-02-20'),
  ('Nairobi Wellness Clinic', 'Westlands, Nairobi', 'Nairobi', '+254 700 999 000', 'info@nairobiwellness.co.ke', '2026-02-22');
