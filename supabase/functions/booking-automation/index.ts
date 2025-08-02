
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const payload = await req.json()
  const newBooking = payload.record

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  // Fetch client and performer details
  const { data: clientData, error: clientError } = await supabase
    .from('clients')
    .select('name, email, phone')
    .eq('id', newBooking.client_id)
    .single()

  if (clientError) {
    console.error('Error fetching client:', clientError)
    return new Response(JSON.stringify({ error: clientError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  const { data: performerData, error: performerError } = await supabase
    .from('performers')
    .select('name, email') // Assuming performers have an email for notifications
    .eq('id', newBooking.performer_id)
    .single()

  if (performerError) {
    console.error('Error fetching performer:', performerError)
    return new Response(JSON.stringify({ error: performerError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  // Send notifications (placeholder for Twilio/ClickSend)
  console.log(
    `New booking for ${performerData.name} from ${clientData.name}.`,
  )
  console.log(`Client Email: ${clientData.email}, Phone: ${clientData.phone}`)
  console.log(`Performer Email: ${performerData.email}`)

  // In a real scenario, you would integrate with Twilio/ClickSend here
  // Example: sendWhatsAppNotification(performerData.phone, 'New booking!');
  // Example: sendSmsToClient(clientData.phone, 'Booking received!');

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
