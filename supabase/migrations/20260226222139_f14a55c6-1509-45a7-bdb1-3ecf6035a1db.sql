-- Allow super admins to delete doctors, services, appointments, and reviews (for hospital removal)
CREATE POLICY "Super admins can delete doctors"
ON public.doctors
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can delete services"
ON public.services
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can delete appointments"
ON public.appointments
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'super_admin'::app_role));

CREATE POLICY "Super admins can delete reviews"
ON public.hospital_reviews
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'super_admin'::app_role));