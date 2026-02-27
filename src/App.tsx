import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import TopNav from "@/components/TopNav";
import Index from "./pages/Index";
import HospitalProfile from "./pages/HospitalProfile";
import MyAppointments from "./pages/MyAppointments";
import AdminDashboard from "./pages/AdminDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import RegisterHospital from "./pages/RegisterHospital";
import PatientOnboarding from "./pages/PatientOnboarding";
import PatientDashboard from "./pages/PatientDashboard";
import FindDoctors from "./pages/FindDoctors";
import HospitalRankings from "./pages/HospitalRankings";
import FeeEstimator from "./pages/FeeEstimator";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Messages from "./pages/Messages";
import NotFound from "./pages/NotFound";
import ChatWidget from "./components/chat/ChatWidget";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { user, loading, roles } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<><TopNav /><Index /></>} />
        <Route path="/hospital/:id" element={<><TopNav /><HospitalProfile /></>} />
        <Route path="/doctors" element={<><TopNav /><FindDoctors /></>} />
        <Route path="/rankings" element={<><TopNav /><HospitalRankings /></>} />
        <Route path="/fee-estimator" element={<><TopNav /><FeeEstimator /></>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const isHospitalAdmin = roles.includes("hospital_admin");
  const isSuperAdmin = roles.includes("super_admin");

  return (
    <>
      <TopNav />
      <ChatWidget />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/dashboard" element={<PatientDashboard />} />
        <Route path="/onboarding" element={<PatientOnboarding />} />
        <Route path="/hospital/:id" element={<HospitalProfile />} />
        <Route path="/doctors" element={<FindDoctors />} />
        <Route path="/rankings" element={<HospitalRankings />} />
        <Route path="/fee-estimator" element={<FeeEstimator />} />
        <Route path="/appointments" element={<MyAppointments />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/register-hospital" element={<RegisterHospital />} />
        {isHospitalAdmin && <Route path="/admin" element={<AdminDashboard />} />}
        {isSuperAdmin && <Route path="/super-admin" element={<SuperAdminDashboard />} />}
        <Route path="/auth" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
