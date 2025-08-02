#!/bin/bash

# Exit immediately if a command exits with a non-zero status.
set -e

echo "Starting Flavor Entertainers local setup..."

# Check for Node.js and npm
if ! command -v node &> /dev/null
then
    echo "Node.js not found. Please install Node.js (v18 or higher) and npm."
    echo "Visit https://nodejs.org/en/download/ for instructions."
    exit 1
fi

# Check for Supabase CLI
if ! command -v supabase &> /dev/null
then
    echo "Supabase CLI not found. Please install it."
    echo "Visit https://supabase.com/docs/guides/cli for instructions."
    exit 1
fi

# Install Node.js dependencies
echo "Installing Node.js dependencies..."
npm install

echo "Node.js dependencies installed."

# Supabase setup
echo "
==================================================================
SUPABASE SETUP: MANUAL STEPS REQUIRED
==================================================================
"

echo "1. Create a new Supabase project at https://supabase.com/."
echo "2. Go to Project Settings -> API to get your Project URL and anon key."
echo "3. Create a .env.local file in the root of this project and add:"
echo "   NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL"
echo "   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY"
echo "4. Get your Project ID from Project Settings -> General -> Project ID."
echo "   You will need this for the 'supabase link' command."

read -p "Press Enter once you have completed the above Supabase setup steps..."

# Link Supabase project
read -p "Enter your Supabase Project ID (e.g., abcdefghijklmnopqrst): " SUPABASE_PROJECT_ID
supabase link --project-ref "$SUPABASE_PROJECT_ID"

# Deploy Supabase Edge Functions
echo "Deploying Supabase Edge Functions..."
supabase functions deploy vetting-id-upload
supabase functions deploy payid-webhook
supabase functions deploy booking-automation
supabase functions deploy email-notifications

echo "Supabase Edge Functions deployed."

echo "
==================================================================
SUPABASE TRIGGER SETUP: MANUAL STEPS REQUIRED
==================================================================
"

echo "1. Go to your Supabase dashboard, navigate to Database > Triggers."
echo "2. Create a new trigger for 'booking-automation' with the following details:"
echo "   - Name: on_new_booking"
echo "   - Table: bookings"
echo "   - Events: INSERT"
echo "   - Function: supabase_functions.http_handler"
echo "   - Arguments: booking-automation"
echo "   - Enable: Check this box."

read -p "Press Enter once you have completed the Supabase trigger setup..."

echo "Setup complete! You can now run the development server:"
echo "npm run dev"
