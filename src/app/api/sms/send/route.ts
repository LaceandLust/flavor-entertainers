import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { to, message, type } = await request.json();

    // Twilio configuration from environment variables
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json({
        success: false,
        error: 'Twilio configuration missing. Please check environment variables.'
      }, { status: 500 });
    }

    // Format Australian phone numbers
    const formatAustralianNumber = (phoneNumber: string): string => {
      // Remove all non-digit characters
      let cleaned = phoneNumber.replace(/\D+/g, '');
      
      // If it starts with 61, it's already in international format
      if (cleaned.startsWith('61')) {
        return `+${cleaned}`;
      }
      
      // If it starts with 0, replace with 61
      if (cleaned.startsWith('0')) {
        return `+61${cleaned.substring(1)}`;
      }
      
      // If it's just the local number (9 digits), add +61
      if (cleaned.length === 9) {
        return `+61${cleaned}`;
      }
      
      // Default: assume it needs +61 prefix
      return `+61${cleaned}`;
    };

    const formattedTo = formatAustralianNumber(to);

    // Initialize Twilio client
    const client = require('twilio')(accountSid, authToken);

    // Send SMS
    const twilioMessage = await client.messages.create({
      body: message,
      from: fromNumber,
      to: formattedTo
    });

    console.log(`SMS sent successfully: ${twilioMessage.sid}`);

    return NextResponse.json({
      success: true,
      messageId: twilioMessage.sid,
      to: formattedTo,
      type: type || 'general'
    });

  } catch (error) {
    console.error('SMS sending error:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to send SMS',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// Handle GET requests (for testing)
export async function GET() {
  return NextResponse.json({
    message: 'SMS API endpoint is working',
    endpoint: '/api/sms/send',
    method: 'POST',
    required_fields: ['to', 'message'],
    optional_fields: ['type']
  });
}