
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const { to, subject, body } = await req.json()

  console.log(`Sending email to: ${to}`)
  console.log(`Subject: ${subject}`)
  console.log(`Body: ${body}`)

  // In a real scenario, you would integrate with an email service here
  // Example: await sendEmailService.send({ to, subject, body });

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
