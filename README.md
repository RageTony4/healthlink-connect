# MMUST Health-Link

A cleaned presentation version of **Health-Link**, focused on the core workflow a panel can easily evaluate:

- search hospitals
- compare services and consultation fees
- view doctor/staff information
- book physical visits
- manage appointments from the hospital admin side

## Core presentation scope

### Patient flow
- Browse and search hospitals
- Filter by location, specialty, and fee range
- Open a hospital profile
- View services, fees, doctors, photos, and contact details
- Book a physical appointment
- Review booked appointments

### Hospital admin flow
- View hospital profile details
- Update hospital profile information
- Manage services and fees
- Manage listed doctors
- Confirm appointments

## What was removed from the presentation build

To keep the project cleaner and easier to defend during assessment, this build hides non-core features such as:

- hospital registration
- rankings
- fee estimator
- messaging and chat
- super-admin presentation pages
- onboarding and extra dashboard flows

## Tech stack

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Supabase
- TanStack Query

## Running the project

1. Install dependencies
2. Create a `.env` file from `.env.example`
3. Start the dev server

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment variables

Create a `.env` file with:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_SUPABASE_PROJECT_ID=your_supabase_project_id
```

## Presentation recommendation

For the demo, present only this sequence:

1. Search hospitals
2. Open one hospital profile
3. Book an appointment
4. Show the appointment in the admin dashboard

That gives the project a clean, defensible MVP story.
