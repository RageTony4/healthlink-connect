export interface Service {
  id: string;
  name: string;
  category: string;
  fee: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  avatar?: string;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  location: string;
  phone: string;
  email: string;
  operatingHours: string;
  services: Service[];
  staff: Doctor[];
  verified: boolean;
  hasER: boolean;
  hasMaternity: boolean;
  hasLab: boolean;
  hasPharmacy: boolean;
}

export interface Appointment {
  id: string;
  hospitalId: string;
  hospitalName: string;
  patientName: string;
  service: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "rescheduled";
}

export interface PendingHospital {
  id: string;
  name: string;
  address: string;
  location: string;
  phone: string;
  email: string;
  submittedDate: string;
}

export const initialHospitals: Hospital[] = [
  {
    id: "h1",
    name: "MMUST Referral Clinic",
    address: "Masinde Muliro University, Kakamega",
    location: "Kakamega",
    phone: "+254 700 111 222",
    email: "info@mmustreferral.co.ke",
    operatingHours: "Mon–Sat: 7:00 AM – 8:00 PM",
    verified: true,
    hasER: true,
    hasMaternity: false,
    hasLab: true,
    hasPharmacy: true,
    services: [
      { id: "s1", name: "General Consultation", category: "General", fee: 500 },
      { id: "s2", name: "Dental Checkup", category: "Dental", fee: 1500 },
      { id: "s3", name: "X-Ray", category: "Imaging", fee: 2000 },
      { id: "s4", name: "Blood Test (CBC)", category: "Lab", fee: 800 },
    ],
    staff: [
      { id: "d1", name: "Dr. Amina Wekesa", specialty: "General Practitioner", qualifications: "MBChB, University of Nairobi" },
      { id: "d2", name: "Dr. Kevin Ochieng", specialty: "Dentist", qualifications: "BDS, Moi University" },
    ],
  },
  {
    id: "h2",
    name: "Kakamega General Hospital",
    address: "Hospital Road, Kakamega Town",
    location: "Kakamega",
    phone: "+254 700 333 444",
    email: "reception@kakamegagh.co.ke",
    operatingHours: "24/7",
    verified: true,
    hasER: true,
    hasMaternity: true,
    hasLab: true,
    hasPharmacy: true,
    services: [
      { id: "s5", name: "General Consultation", category: "General", fee: 300 },
      { id: "s6", name: "Maternity Package", category: "Maternity", fee: 25000 },
      { id: "s7", name: "Ultrasound", category: "Imaging", fee: 3000 },
      { id: "s8", name: "Malaria Test", category: "Lab", fee: 400 },
      { id: "s9", name: "Pediatric Consultation", category: "Pediatric", fee: 600 },
    ],
    staff: [
      { id: "d3", name: "Dr. Faith Njeri", specialty: "Obstetrician", qualifications: "MBChB, MMed (OB/GYN), UoN" },
      { id: "d4", name: "Dr. Samuel Kiprop", specialty: "Pediatrician", qualifications: "MBChB, MMed (Paeds), Moi University" },
      { id: "d5", name: "Dr. Lucy Akinyi", specialty: "General Practitioner", qualifications: "MBChB, JKUAT" },
    ],
  },
  {
    id: "h3",
    name: "Western Care Hospital",
    address: "Lurambi Sub-County, Kakamega",
    location: "Kakamega",
    phone: "+254 700 555 666",
    email: "hello@westerncare.co.ke",
    operatingHours: "Mon–Fri: 8:00 AM – 6:00 PM",
    verified: true,
    hasER: false,
    hasMaternity: true,
    hasLab: true,
    hasPharmacy: false,
    services: [
      { id: "s10", name: "General Consultation", category: "General", fee: 700 },
      { id: "s11", name: "Prenatal Care", category: "Maternity", fee: 2500 },
      { id: "s12", name: "Eye Examination", category: "Ophthalmology", fee: 1200 },
      { id: "s13", name: "HIV Testing", category: "Lab", fee: 0 },
    ],
    staff: [
      { id: "d6", name: "Dr. Grace Muthoni", specialty: "Ophthalmologist", qualifications: "MBChB, MMed (Ophth), UoN" },
      { id: "d7", name: "Dr. Peter Wafula", specialty: "General Practitioner", qualifications: "MBChB, Maseno University" },
    ],
  },
];

export const initialAppointments: Appointment[] = [
  {
    id: "a1",
    hospitalId: "h1",
    hospitalName: "MMUST Referral Clinic",
    patientName: "John Mwangi",
    service: "General Consultation",
    date: "2026-03-01",
    time: "10:00 AM",
    status: "pending",
  },
  {
    id: "a2",
    hospitalId: "h2",
    hospitalName: "Kakamega General Hospital",
    patientName: "Mary Atieno",
    service: "Maternity Package",
    date: "2026-03-03",
    time: "9:00 AM",
    status: "confirmed",
  },
];

export const initialPendingHospitals: PendingHospital[] = [
  {
    id: "ph1",
    name: "Mumias Health Centre",
    address: "Mumias Town, Kakamega County",
    location: "Kakamega",
    phone: "+254 700 777 888",
    email: "info@mumiashc.co.ke",
    submittedDate: "2026-02-20",
  },
  {
    id: "ph2",
    name: "Nairobi Wellness Clinic",
    address: "Westlands, Nairobi",
    location: "Nairobi",
    phone: "+254 700 999 000",
    email: "info@nairobiwellness.co.ke",
    submittedDate: "2026-02-22",
  },
];
