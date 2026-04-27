# MMUST Health-Link — Healthcare Directory MVP

A healthcare discovery platform that solves information asymmetry by helping patients find local hospitals, view transparent fees, see available staff, and book physical visits. Built for the MMUST ecosystem, the platform supports three user roles: **Patient**, **Hospital Admin**, and **Super Admin**.

## Overview

HealthLink Connect is a mobile-first, responsive web application built with modern technologies. It features a clean, trustworthy medical aesthetic with a custom color scheme (Slate text, Indigo primary, Emerald success) and a top navigation bar with a role switcher for easy demo access.

## Features

### Patient Experience
- **Landing Page**: Hero section with a prominent search bar ("Find a Hospital or Specialist near you"), location dropdown (Kakamega, Nairobi, etc.), specialty filter, and a Max Consultation Fee slider.
- **Hospital Directory**: Responsive grid of hospital cards showing name, address, a "Starts from KES X" badge, and service icons (24/7 ER, Maternity, Lab). Filterable and searchable in real-time.
- **Facility Profile Page** (3 tabs):
  - *Services & Fees*: Transparent pricing table for all services.
  - *Staff Directory*: Doctor cards with name, specialty, and qualifications.
  - *Contact & Location*: Phone, email, operating hours, and map placeholder.
- **Booking Flow**: "Book Physical Visit" button opens a modal with a date/time picker. Confirmation triggers a success toast. A "My Appointments" page lists all booked visits.

### Hospital Admin Dashboard
Sidebar navigation layout with full management tools:
- **Profile Settings**: Edit hospital name, address, phone, and operating hours.
- **Service & Fee Manager**: Full CRUD for services and pricing.
- **Staff Roster**: Add or remove doctors from the public listing.
- **Appointments Desk**: View incoming bookings with Confirm/Reschedule actions.

### Super Admin Dashboard
Sidebar navigation layout for platform-wide oversight:
- **Hospital Verification**: Review and Approve/Reject pending hospital registrations.
- **Global Metrics**: Stat cards for Total Verified Hospitals, Total Doctors, and Total Bookings.

## Mock Data

The MVP ships with three pre-populated hospitals:
- MMUST Referral Clinic
- Kakamega General
- Western Care Hospital

Each has unique services, fees, and staff. All data is stored in shared React state (in-memory — no backend required for MVP), so Hospital Admin edits instantly reflect in the Patient view.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Vite](https://vitejs.dev/) | Build tool & dev server |
| [React](https://react.dev/) | UI framework |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling |
| [shadcn/ui](https://ui.shadcn.com/) | UI components (Cards, Tables, Dialogs, Tabs, Toasts) |
| [Lucide React](https://lucide.dev/) | Icons (MapPin, Phone, Stethoscope, Wallet, Calendar, etc.) |

## Getting Started

Ensure you have [Node.js & npm installed](https://github.com/nvm-sh/nvm#installing-and-updating) (recommended via nvm), then run:

```bash
git clone https://github.com/RageTony4/healthlink-connect.git
cd healthlink-connect
npm install
npm run dev
```

Open your browser at `http://localhost:5173`. Use the role switcher in the top navigation bar to explore the Patient, Hospital Admin, and Super Admin views.

## Design Highlights

- Mobile-first responsive design throughout.
- Large, tap-friendly "Call Hospital" and "Book Visit" buttons optimized for mobile.
- Clean typography and generous spacing for a trustworthy medical feel.
- Custom medical color scheme: Slate text (`#0f172a`), Indigo primary (`#2563eb`), Emerald success (`#10b981`).
