import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider, useApp } from "@/context/AppContext";
import TopNav from "@/components/TopNav";
import Index from "./pages/Index";
import HospitalProfile from "./pages/HospitalProfile";
import MyAppointments from "./pages/MyAppointments";
import AdminDashboard from "./pages/AdminDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { role } = useApp();

  return (
    <>
      <TopNav />
      <Routes>
        {role === "patient" && (
          <>
            <Route path="/" element={<Index />} />
            <Route path="/hospital/:id" element={<HospitalProfile />} />
            <Route path="/appointments" element={<MyAppointments />} />
          </>
        )}
        {role === "hospital-admin" && (
          <Route path="*" element={<AdminDashboard />} />
        )}
        {role === "super-admin" && (
          <Route path="*" element={<SuperAdminDashboard />} />
        )}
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
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
