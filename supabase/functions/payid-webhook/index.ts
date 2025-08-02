
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { bookingId, file, fileName, fileType } = await req.json()

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )

  // 1. Upload the receipt to storage
  const filePath = `${bookingId}/${fileName}`
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('deposit_receipts')
    .upload(filePath, file, {
      contentType: fileType,
    })

  if (uploadError) {
    return new Response(JSON.stringify({ error: uploadError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  const receiptUrl = uploadData.path

  // 2. Update the booking with the receipt URL and mark deposit as paid
  const { error: bookingError } = await supabase
    .from('bookings')
    .update({ deposit_paid: true, deposit_receipt_url: receiptUrl })
    .eq('id', bookingId)

  if (bookingError) {
    // Handle error, maybe delete the uploaded file
    return new Response(JSON.stringify({ error: bookingError.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    })
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
