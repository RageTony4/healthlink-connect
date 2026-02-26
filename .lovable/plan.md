

# MMUST Health-Link — Healthcare Directory MVP

## Overview
A healthcare discovery platform solving information asymmetry by helping patients find local hospitals, view transparent fees, see available staff, and book physical visits. Features three roles: Patient, Hospital Admin, and Super Admin.

---

## 1. Foundation & Theme
- Custom medical color scheme: Slate text (#0f172a), Indigo primary (#2563eb), Emerald success (#10b981)
- Top navigation bar with role switcher (Patient / Hospital Admin / Super Admin) for demo purposes
- Mobile-first responsive design throughout

## 2. Patient Experience

### Landing Page
- Hero section with prominent search bar: "Find a Hospital or Specialist near you"
- Filter controls: Location dropdown (Kakamega, Nairobi, etc.), Specialty, Max Consultation Fee slider
- Clean, trustworthy medical aesthetic

### Hospital Directory (Search Results)
- Responsive grid of hospital cards showing: name, address, "Starts from KES X" badge, service icons (24/7 ER, Maternity, Lab)
- Filterable and searchable in real-time

### Facility Profile Page (3 Tabs)
- **Services & Fees**: Table of services with transparent pricing
- **Staff Directory**: Doctor cards with name, specialty, qualifications
- **Contact & Location**: Phone, email, hours, map placeholder

### Booking Flow
- "Book Physical Visit" button opens modal with date/time picker
- Success toast on confirmation
- "My Appointments" page listing all booked visits

## 3. Hospital Admin Dashboard
- Sidebar navigation layout
- **Profile Settings**: Edit hospital name, address, phone, operating hours
- **Service & Fee Manager**: Full CRUD for services and pricing
- **Staff Roster**: CRUD to add/remove doctors from public listing
- **Appointments Desk**: Table of incoming bookings with Confirm/Reschedule actions

## 4. Super Admin Dashboard
- Sidebar navigation layout
- **Hospital Verification**: Table of pending registrations with Approve/Reject
- **Global Metrics**: Stat cards for Total Verified Hospitals, Total Doctors, Total Bookings

## 5. Mock Data & State
- 3 pre-populated hospitals: "MMUST Referral Clinic", "Kakamega General", "Western Care Hospital"
- Each with unique services, fees, and staff members
- Shared React state so Admin edits instantly reflect in Patient views
- All data stored in-memory (no backend required for MVP)

## 6. Design Details
- Lucide icons throughout (MapPin, Phone, Stethoscope, Wallet, Calendar, etc.)
- Shadcn UI components (Cards, Tables, Dialogs, Tabs, Toasts)
- Large tap-friendly "Call Hospital" and "Book Visit" buttons on mobile
- Clean typography and generous spacing for a trustworthy medical feel

