import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Building2, MapPin, Phone, Mail, ArrowLeft, Loader2 } from "lucide-react";
import { logActivity, LOG_ACTIONS } from "@/hooks/useActivityLog";
import { motion } from "framer-motion";
import { z } from "zod";

const hospitalSchema = z.object({
  name: z.string().trim().min(2, "Hospital name must be at least 2 characters").max(200),
  address: z.string().trim().min(5, "Address must be at least 5 characters").max(500),
  location: z.string().trim().min(2, "Location/city is required").max(100),
  phone: z.string().trim().min(7, "Phone number is required").max(20),
  email: z.string().trim().email("Enter a valid email").max(255),
});

const RegisterHospital = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", location: "", phone: "", email: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = hospitalSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("pending_hospitals").insert({
      name: result.data.name,
      address: result.data.address,
      location: result.data.location,
      phone: result.data.phone,
      email: result.data.email,
      submitted_by: user!.id,
    });

    setSubmitting(false);
    if (error) {
      toast({ title: "Submission failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Hospital submitted for review ✅", description: "A super admin will review your application shortly." });
      logActivity(LOG_ACTIONS.HOSPITAL_REGISTERED, `Submitted "${form.name}" for review`, { hospital_name: form.name });
      navigate("/");
    }
  };

  const fields = [
    { key: "name", label: "Hospital Name", icon: Building2, placeholder: "e.g. Nairobi General Hospital" },
    { key: "address", label: "Street Address", icon: MapPin, placeholder: "e.g. 123 Kenyatta Ave" },
    { key: "location", label: "City / Region", icon: MapPin, placeholder: "e.g. Nairobi" },
    { key: "phone", label: "Phone Number", icon: Phone, placeholder: "e.g. +254 700 000000" },
    { key: "email", label: "Contact Email", icon: Mail, placeholder: "e.g. info@hospital.co.ke" },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-background px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <Card className="overflow-hidden">
          <div className="h-1.5 gradient-primary" />
          <CardHeader className="pb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-2">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Register Your Hospital</CardTitle>
            <CardDescription>
              Submit your facility details for verification. Once approved, you'll get access to the hospital admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {fields.map(({ key, label, icon: Icon, placeholder }) => (
                <div key={key} className="space-y-1.5">
                  <Label htmlFor={key} className="flex items-center gap-1.5 text-sm font-medium">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" /> {label}
                  </Label>
                  <Input
                    id={key}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => update(key, e.target.value)}
                    placeholder={placeholder}
                    className={errors[key] ? "border-destructive" : ""}
                  />
                  {errors[key] && <p className="text-xs text-destructive">{errors[key]}</p>}
                </div>
              ))}
              <Button type="submit" className="w-full font-semibold" disabled={submitting}>
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Building2 className="mr-2 h-4 w-4" />}
                Submit for Review
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
};

export default RegisterHospital;
