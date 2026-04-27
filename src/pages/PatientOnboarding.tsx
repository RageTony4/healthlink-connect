import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Heart, User, Droplets, AlertTriangle, Phone, ChevronRight, ChevronLeft, Check, Baby } from "lucide-react";

const steps = ["Personal", "Health", "Emergency"];

const validatePhone = (phone: string) => /^(\+?\d{1,4}[\s-]?)?\d{7,15}$/.test(phone.replace(/\s/g, ""));
const validateName = (name: string) => /^[a-zA-Z\s'-]{2,100}$/.test(name.trim());

const PatientOnboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    date_of_birth: "",
    gender: "",
    blood_type: "",
    allergies: "",
    chronic_conditions: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    has_children: false,
    needs_maternity: false,
  });

  const update = (key: string, value: string | boolean) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validateStep = (s: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (s === 0) {
      if (!form.date_of_birth) {
        newErrors.date_of_birth = "Date of birth is required";
      } else {
        const dob = new Date(form.date_of_birth);
        const today = new Date();
        const age = today.getFullYear() - dob.getFullYear();
        if (dob > today) newErrors.date_of_birth = "Date cannot be in the future";
        else if (age > 150) newErrors.date_of_birth = "Please enter a valid date";
        else if (age < 0) newErrors.date_of_birth = "Invalid date of birth";
      }
      if (!form.gender) newErrors.gender = "Please select your gender";
    }

    if (s === 1) {
      if (form.allergies && form.allergies.length > 500)
        newErrors.allergies = "Allergies must be under 500 characters";
      if (form.chronic_conditions && form.chronic_conditions.length > 500)
        newErrors.chronic_conditions = "Conditions must be under 500 characters";
    }

    if (s === 2) {
      if (!form.emergency_contact_name.trim()) {
        newErrors.emergency_contact_name = "Contact name is required";
      } else if (!validateName(form.emergency_contact_name)) {
        newErrors.emergency_contact_name = "Please enter a valid name (letters only)";
      }
      if (!form.emergency_contact_phone.trim()) {
        newErrors.emergency_contact_phone = "Contact phone is required";
      } else if (!validatePhone(form.emergency_contact_phone)) {
        newErrors.emergency_contact_phone = "Please enter a valid phone number";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;
    if (!user) return;
    setSaving(true);
    try {
      const payload = {
        date_of_birth: form.date_of_birth,
        gender: form.gender,
        blood_type: form.blood_type,
        allergies: form.allergies.trim(),
        chronic_conditions: [
          form.chronic_conditions.trim(),
          form.has_children ? "Has children" : "",
          form.needs_maternity ? "Needs maternity services" : "",
        ].filter(Boolean).join(", "),
        emergency_contact_name: form.emergency_contact_name.trim(),
        emergency_contact_phone: form.emergency_contact_phone.trim(),
        onboarding_complete: true,
        updated_at: new Date().toISOString(),
      };

      const { error: updateErr } = await supabase
        .from("patient_profiles" as any)
        .update(payload as any)
        .eq("user_id", user.id);

      if (updateErr) {
        await supabase.from("patient_profiles" as any).insert({
          user_id: user.id,
          ...payload,
        } as any);
      }
      toast({ title: "Profile complete! 🎉", description: "Welcome to Health-Link." });
      navigate("/dashboard");
    } catch {
      toast({ title: "Error saving profile", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? (
      <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-destructive mt-1">
        {errors[field]}
      </motion.p>
    ) : null;

  // Calculate age display
  const age = form.date_of_birth
    ? Math.floor((Date.now() - new Date(form.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary shadow-lg shadow-primary/20 mb-4">
            <Heart className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Complete Your Profile</h1>
          <p className="text-muted-foreground mt-2">Help us personalize your healthcare experience</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                i <= step ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:inline ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
              {i < steps.length - 1 && <div className={`w-8 h-0.5 ${i < step ? "bg-primary" : "bg-border"}`} />}
            </div>
          ))}
        </div>

        <Card>
          <CardContent className="p-6">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <User className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Personal Information</h2>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Date of Birth</label>
                  <Input
                    type="date"
                    value={form.date_of_birth}
                    onChange={(e) => update("date_of_birth", e.target.value)}
                    max={new Date().toISOString().split("T")[0]}
                    className={errors.date_of_birth ? "border-destructive" : ""}
                  />
                  {age !== null && age >= 0 && age <= 150 && (
                    <p className="text-xs text-muted-foreground mt-1">Age: {age} years</p>
                  )}
                  <FieldError field="date_of_birth" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Gender</label>
                  <Select value={form.gender} onValueChange={(v) => update("gender", v)}>
                    <SelectTrigger className={errors.gender ? "border-destructive" : ""}><SelectValue placeholder="Select gender" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError field="gender" />
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Health Information</h2>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Blood Type</label>
                  <Select value={form.blood_type} onValueChange={(v) => update("blood_type", v)}>
                    <SelectTrigger><SelectValue placeholder="Select blood type" /></SelectTrigger>
                    <SelectContent>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bt) => (
                        <SelectItem key={bt} value={bt}>{bt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Allergies <span className="text-muted-foreground font-normal">({form.allergies.length}/500)</span>
                  </label>
                  <Textarea
                    placeholder="List any allergies (e.g., Penicillin, Peanuts)…"
                    value={form.allergies}
                    onChange={(e) => update("allergies", e.target.value)}
                    maxLength={500}
                    className={errors.allergies ? "border-destructive" : ""}
                  />
                  <FieldError field="allergies" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">
                    Chronic Conditions <span className="text-muted-foreground font-normal">({form.chronic_conditions.length}/500)</span>
                  </label>
                  <Textarea
                    placeholder="Any chronic conditions (e.g., Diabetes, Asthma)…"
                    value={form.chronic_conditions}
                    onChange={(e) => update("chronic_conditions", e.target.value)}
                    maxLength={500}
                    className={errors.chronic_conditions ? "border-destructive" : ""}
                  />
                  <FieldError field="chronic_conditions" />
                </div>

                {/* Maternal / Child checkboxes */}
                <div className="rounded-xl border border-border/50 bg-muted/30 p-4 space-y-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Baby className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">Family & Maternal Care</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="has_children"
                      checked={form.has_children}
                      onCheckedChange={(checked) => update("has_children", !!checked)}
                    />
                    <label htmlFor="has_children" className="text-sm text-foreground cursor-pointer leading-relaxed">
                      I have children (for pediatric services)
                    </label>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="needs_maternity"
                      checked={form.needs_maternity}
                      onCheckedChange={(checked) => update("needs_maternity", !!checked)}
                    />
                    <label htmlFor="needs_maternity" className="text-sm text-foreground cursor-pointer leading-relaxed">
                      I'm interested in maternity / prenatal services
                    </label>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Phone className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">Emergency Contact</h2>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Contact Name</label>
                  <Input
                    placeholder="Emergency contact full name"
                    value={form.emergency_contact_name}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^a-zA-Z\s'-]/g, "");
                      update("emergency_contact_name", val);
                    }}
                    maxLength={100}
                    className={errors.emergency_contact_name ? "border-destructive" : ""}
                  />
                  <FieldError field="emergency_contact_name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Contact Phone</label>
                  <Input
                    placeholder="+254 7XX XXX XXX"
                    value={form.emergency_contact_phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9+\s-]/g, "");
                      update("emergency_contact_phone", val);
                    }}
                    maxLength={20}
                    className={errors.emergency_contact_phone ? "border-destructive" : ""}
                  />
                  <FieldError field="emergency_contact_phone" />
                </div>
              </motion.div>
            )}

            <div className="flex justify-between mt-6 pt-4 border-t border-border/50">
              <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </Button>
              {step < 2 ? (
                <Button onClick={handleNext}>
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={saving}>
                  {saving ? "Saving…" : "Complete Profile"} <Check className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <button onClick={() => navigate("/dashboard")} className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors">
          Skip for now →
        </button>
      </motion.div>
    </main>
  );
};

export default PatientOnboarding;
