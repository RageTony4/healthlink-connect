import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  Hospital, Appointment, PendingHospital, Service, Doctor,
  initialHospitals, initialAppointments, initialPendingHospitals,
} from "@/data/mock-data";

export type Role = "patient" | "hospital-admin" | "super-admin";

interface AppState {
  role: Role;
  setRole: (r: Role) => void;
  hospitals: Hospital[];
  setHospitals: React.Dispatch<React.SetStateAction<Hospital[]>>;
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  pendingHospitals: PendingHospital[];
  setPendingHospitals: React.Dispatch<React.SetStateAction<PendingHospital[]>>;
  selectedHospitalId: string; // for hospital admin
  setSelectedHospitalId: (id: string) => void;
  // helpers
  addAppointment: (a: Appointment) => void;
  updateService: (hospitalId: string, service: Service) => void;
  addService: (hospitalId: string, service: Service) => void;
  deleteService: (hospitalId: string, serviceId: string) => void;
  addDoctor: (hospitalId: string, doctor: Doctor) => void;
  deleteDoctor: (hospitalId: string, doctorId: string) => void;
  updateHospitalProfile: (hospitalId: string, data: Partial<Hospital>) => void;
  approveHospital: (id: string) => void;
  rejectHospital: (id: string) => void;
  updateAppointmentStatus: (id: string, status: Appointment["status"]) => void;
  totalSearches: number;
  incrementSearches: () => void;
}

const AppContext = createContext<AppState | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [role, setRole] = useState<Role>("patient");
  const [hospitals, setHospitals] = useState<Hospital[]>(initialHospitals);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [pendingHospitals, setPendingHospitals] = useState<PendingHospital[]>(initialPendingHospitals);
  const [selectedHospitalId, setSelectedHospitalId] = useState("h1");
  const [totalSearches, setTotalSearches] = useState(42);

  const incrementSearches = () => setTotalSearches((s) => s + 1);

  const addAppointment = (a: Appointment) => setAppointments((prev) => [...prev, a]);

  const updateService = (hospitalId: string, service: Service) => {
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === hospitalId
          ? { ...h, services: h.services.map((s) => (s.id === service.id ? service : s)) }
          : h
      )
    );
  };

  const addService = (hospitalId: string, service: Service) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === hospitalId ? { ...h, services: [...h.services, service] } : h))
    );
  };

  const deleteService = (hospitalId: string, serviceId: string) => {
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === hospitalId ? { ...h, services: h.services.filter((s) => s.id !== serviceId) } : h
      )
    );
  };

  const addDoctor = (hospitalId: string, doctor: Doctor) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === hospitalId ? { ...h, staff: [...h.staff, doctor] } : h))
    );
  };

  const deleteDoctor = (hospitalId: string, doctorId: string) => {
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === hospitalId ? { ...h, staff: h.staff.filter((d) => d.id !== doctorId) } : h
      )
    );
  };

  const updateHospitalProfile = (hospitalId: string, data: Partial<Hospital>) => {
    setHospitals((prev) => prev.map((h) => (h.id === hospitalId ? { ...h, ...data } : h)));
  };

  const approveHospital = (id: string) => {
    const ph = pendingHospitals.find((p) => p.id === id);
    if (!ph) return;
    const newH: Hospital = {
      id: `h-${Date.now()}`,
      name: ph.name,
      address: ph.address,
      location: ph.location,
      phone: ph.phone,
      email: ph.email,
      operatingHours: "Mon–Fri: 8:00 AM – 5:00 PM",
      verified: true,
      hasER: false, hasMaternity: false, hasLab: false, hasPharmacy: false,
      services: [],
      staff: [],
    };
    setHospitals((prev) => [...prev, newH]);
    setPendingHospitals((prev) => prev.filter((p) => p.id !== id));
  };

  const rejectHospital = (id: string) => {
    setPendingHospitals((prev) => prev.filter((p) => p.id !== id));
  };

  const updateAppointmentStatus = (id: string, status: Appointment["status"]) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  return (
    <AppContext.Provider
      value={{
        role, setRole, hospitals, setHospitals, appointments, setAppointments,
        pendingHospitals, setPendingHospitals, selectedHospitalId, setSelectedHospitalId,
        addAppointment, updateService, addService, deleteService, addDoctor, deleteDoctor,
        updateHospitalProfile, approveHospital, rejectHospital, updateAppointmentStatus,
        totalSearches, incrementSearches,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
