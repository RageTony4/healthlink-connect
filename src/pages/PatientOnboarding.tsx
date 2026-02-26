import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Heart, User, Droplets, AlertTriangle, Phone, ChevronRight, ChevronLeft, Check } from "lucide-react";

const steps = ["Personal", "Health", "Emergency"];

const PatientOnboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    date_of_birth: "",
    gender: "",
    blood_type: "",
    allergies: "",
    chronic_conditions: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    if (!user) return;
    setSaving(true);
    try {
      // Try update first, then insert
      const { error: updateErr } = await supabase
        .from("patient_profiles" as any)
        .update({ ...form, onboarding_complete: true, updated_at: new Date().toISOString() } as any)
        .eq("user_id", user.id);

      if (updateErr) {
        await supabase.from("patient_profiles" as any).insert({
          user_id: user.id,
          ...form,
          onboarding_complete: true,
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
                  <Input type="date" value={form.date_of_birth} onChange={(e) => update("date_of_birth", e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Gender</label>
                  <Select value={form.gender} onValueChange={(v) => update("gender", v)}>
                    <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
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
                  <label className="block text-sm font-medium text-foreground mb-1.5">Allergies</label>
                  <Textarea placeholder="List any allergies (e.g., Penicillin, Peanuts)…" value={form.allergies} onChange={(e) => update("allergies", e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Chronic Conditions</label>
                  <Textarea placeholder="Any chronic conditions (e.g., Diabetes, Asthma)…" value={form.chronic_conditions} onChange={(e) => update("chronic_conditions", e.target.value)} />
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
                  <Input placeholder="Emergency contact full name" value={form.emergency_contact_name} onChange={(e) => update("emergency_contact_name", e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Contact Phone</label>
                  <Input placeholder="+254 7XX XXX XXX" value={form.emergency_contact_phone} onChange={(e) => update("emergency_contact_phone", e.target.value)} />
                </div>
              </motion.div>
            )}

            <div className="flex justify-between mt-6 pt-4 border-t border-border/50">
              <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </Button>
              {step < 2 ? (
                <Button onClick={() => setStep((s) => s + 1)}>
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
