
-- Add website_url to hospitals
ALTER TABLE public.hospitals ADD COLUMN website_url text DEFAULT '';

-- Create hospital_images table
CREATE TABLE public.hospital_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.hospital_images ENABLE ROW LEVEL SECURITY;

-- Anyone can view images of verified hospitals
CREATE POLICY "Anyone can view hospital images"
  ON public.hospital_images FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.hospitals WHERE hospitals.id = hospital_images.hospital_id AND (hospitals.verified = true OR hospitals.admin_user_id = auth.uid() OR has_role(auth.uid(), 'super_admin'))
  ));

-- Hospital admins can manage their images
CREATE POLICY "Hospital admins can manage images"
  ON public.hospital_images FOR ALL
  USING (EXISTS (
    SELECT 1 FROM public.hospitals WHERE hospitals.id = hospital_images.hospital_id AND hospitals.admin_user_id = auth.uid()
  ));

-- Super admins can manage all images
CREATE POLICY "Super admins can manage images"
  ON public.hospital_images FOR ALL
  USING (has_role(auth.uid(), 'super_admin'));

-- Create storage bucket for hospital images
INSERT INTO storage.buckets (id, name, public) VALUES ('hospital-images', 'hospital-images', true);

-- Storage policies
CREATE POLICY "Anyone can view hospital images storage"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'hospital-images');

CREATE POLICY "Hospital admins can upload images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'hospital-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Hospital admins can delete own images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'hospital-images' AND auth.uid() IS NOT NULL);
