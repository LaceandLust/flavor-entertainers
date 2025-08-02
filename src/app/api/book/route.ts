

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Simple in-memory rate limiter
const ratelimit = new Map<string, { count: number; lastReset: number }>();
const MAX_REQUESTS = 5; // Max requests per minute
const WINDOW_SIZE_MS = 60 * 1000; // 1 minute

// Basic XSS sanitization function
function sanitizeInput(input: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  const reg = /[&<>"'/]/ig;
  return input.replace(reg, (match) => (map[match]));
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1'; // Fallback for local development

  // Rate limiting logic
  const now = Date.now();
  const entry = ratelimit.get(ip) || { count: 0, lastReset: now };

  if (now - entry.lastReset > WINDOW_SIZE_MS) {
    entry.count = 1;
    entry.lastReset = now;
  } else {
    entry.count++;
  }
  ratelimit.set(ip, entry);

  if (entry.count > MAX_REQUESTS) {
    return new NextResponse('Too many requests', { status: 429 });
  }

  try {
    const { name, email, phone, eventDate, eventTime, service, message, idUpload } = await req.json();

    // Server-side validation
    if (!name || !email || !phone || !eventDate || !eventTime || !service || !message) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/;
    if (!emailRegex.test(email)) {
      return new NextResponse('Invalid email format', { status: 400 });
    }

    const phoneRegex = /^[0-9\s\-\(\)]+$/;
    if (!phoneRegex.test(phone)) {
      return new NextResponse('Invalid phone number format', { status: 400 });
    }

    // Sanitize message
    const sanitizedMessage = sanitizeInput(message);

    // 1. Create a new client
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .insert({ name, email, phone })
      .select('id')
      .single();

    if (clientError) throw clientError;

    // 2. Create a new booking
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        client_id: client.id,
        // TODO: Get performer_id from the URL or a selection
        performer_id: 'f899f8e2-6e44-4088-9349-1983498f462c', // Hardcoded for now
        event_date: `${eventDate}T${eventTime}`,
        service,
        message: sanitizedMessage,
      })
      .select('id')
      .single();

    if (bookingError) throw bookingError;

    // 3. Upload the ID and create a vetting log (via Edge Function)
    if (idUpload) {
      const { error: functionError } = await supabase.functions.invoke('vetting-id-upload', {
        body: JSON.stringify({
          bookingId: booking.id,
          clientId: client.id,
          file: idUpload, // Assuming idUpload is already processed for the Edge Function
        }),
      });

      if (functionError) throw functionError;
    }

    return NextResponse.json({ success: true, bookingId: booking.id });
  } catch (error) {
    console.error('Error processing booking:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

