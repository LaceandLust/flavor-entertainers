# Flavor Entertainers – Performer Booking System

This is a full-stack performer booking web application built with Next.js, Supabase, and Tailwind CSS.

## Features

### Public Website (Client-Facing)
- Dark theme with orange highlights.
- Homepage with real-time available performers (filter by service, location, status).
- Each performer card links to a bio page with photos, services, rate, and booking button.
- Booking form with:
  - Client name, email, phone, event date/time
  - Service selection
  - Custom message field
  - Live availability check
  - Upload ID (image file)
- Age verification checkbox and warning banner (18+ WA law compliance).
- Upon submission, trigger vetting workflow and show "pending approval" message.

### Admin + Performer Dashboard (Private)
- Supabase Auth with role-based access.
- Admin view:
  - New booking requests with Approve/Decline options.
  - Client vetting logs.
  - Performer calendar.
  - Audit logs (handled by Supabase).
- Performer view:
  - Toggle availability (syncs in real-time).
  - View accepted gigs.
  - WhatsApp notifications (placeholder).

### Vetting System
- Supabase Edge Function.
- Checks uploaded ID, stores record securely.
- Flags duplicates or blacklisted clients (future enhancement).
- Sends admin WhatsApp on new vetting request (placeholder).
- If approved → notify performer and client (placeholder).

### Payment Integration
- Display PayID (email: contact@flavorentertainers.com.au).
- Calculate and show 15% deposit.
- Upload screenshot of receipt.
- Optional: link to Stripe (test mode enabled - future enhancement).

### Edge Functions / Hooks
- `payid-webhook`: validate deposit uploads.
- `booking-automation`: auto notify admin & performer.
- `email-notifications`: fallback confirmations.

### Security & Compliance
- Rate limiting on form submission.
- Field validation and XSS sanitization.
- Store all sensitive data encrypted (handled by Supabase).
- Logs and actions stored with timestamp and user ID (handled by Supabase audit).

## Local Development Setup (for Mac users)

### Prerequisites
- Node.js (v18 or higher)
- npm (v8 or higher)
- Supabase CLI

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd flavor-entertainers
    ```

2.  **Install Node.js dependencies:**
    ```bash
    npm install
    ```

3.  **Set up Supabase:**
    - Create a new Supabase project at [Supabase](https://supabase.com/).
    - Get your Project URL and `anon` key from Project Settings -> API.
    - Create a `.env.local` file in the root of the project and add your Supabase credentials:
      ```
      NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
      NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
      ```

4.  **Run SQL Migrations:**
    - Open your Supabase dashboard, navigate to **SQL Editor**.
    - Copy the content of `schema.sql` from this project and paste it into the SQL editor.
    - Run the script to set up your database tables and RLS policies.

5.  **Deploy Supabase Edge Functions:**
    - Link your local Supabase project to your remote one:
      ```bash
      supabase link --project-ref YOUR_PROJECT_REF
      ```
      (Replace `YOUR_PROJECT_REF` with your Supabase project ID, found in Project Settings -> General -> Project ID)
    - Deploy the Edge Functions:
      ```bash
      supabase functions deploy vetting-id-upload
      supabase functions deploy payid-webhook
      supabase functions deploy booking-automation
      supabase functions deploy email-notifications
      ```

6.  **Set up Supabase Database Triggers:**
    - In your Supabase dashboard, navigate to **Database > Triggers**.
    - Create a new trigger for `booking-automation`:
      - **Name:** `on_new_booking`
      - **Table:** `bookings`
      - **Events:** `INSERT`
      - **Function:** `supabase_functions.http_handler`
      - **Arguments:** `booking-automation`
      - **Enable:** Check this box.

7.  **Run the development server:**
    ```bash
    npm run dev
    ```

    The application will be accessible at `http://localhost:3000`.

## Project Structure

```
flavor-entertainers/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── book/
│   │   │       └── route.ts
│   │   ├── book/
│   │   │   └── page.tsx
│   │   ├── booking/
│   │   │   └── [id]/
│   │   │       └── payment/
│   │   │           └── page.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── performers/
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── AcceptedGigs.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AvailabilityToggle.tsx
│   │   ├── Payment.tsx
│   │   ├── PerformerCard.tsx
│   │   └── PerformerDashboard.tsx
│   └── lib/
│       └── supabase.ts
├── supabase/
│   └── functions/
│       ├── booking-automation/
│       │   └── index.ts
│       ├── email-notifications/
│       │   └── index.ts
│       ├── payid-webhook/
│       │   └── index.ts
│       └── vetting-id-upload/
│           └── index.ts
├── .env.local
├── next.config.js
├── package.json
├── postcss.config.js
├── README.md
├── schema.sql
├── tailwind.config.ts
├── tsconfig.json
└── yarn.lock
```# flavor-entertainers
