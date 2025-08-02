
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { bookingId, clientId, file } = await req.json()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  // 1. Upload the ID to storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('id_uploads')
    .upload(`${clientId}/${bookingId}.png`, file, {
      contentType: 'image/png',
    })

  if (uploadError) {
    return new Response(JSON.stringify({ error: uploadError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  const idImageUrl = uploadData.path

  // 2. Update the client with the ID image URL
  const { error: clientError } = await supabase
    .from('clients')
    .update({ id_image_url: idImageUrl })
    .eq('id', clientId)

  if (clientError) {
    // Handle error, maybe delete the uploaded file
    return new Response(JSON.stringify({ error: clientError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  // 3. Create a new vetting log entry
  const { error: vettingError } = await supabase.from('vetting_logs').insert([
    {
      client_id: clientId,
      booking_id: bookingId,
      status: 'pending',
      notes: 'New ID uploaded for verification.',
    },
  ])

  if (vettingError) {
    // Handle error
    return new Response(JSON.stringify({ error: vettingError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
