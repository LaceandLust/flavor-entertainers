"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../src/lib/supabase';

// WhatsApp Integration using CallMeBot API (Free tier)
// Alternative: Twilio API for production use

interface NotificationService {
  sendWhatsAppMessage: (phoneNumber: string, message: string) => Promise<boolean>;
  sendSMSMessage: (phoneNumber: string, message: string) => Promise<boolean>;
  sendEmailNotification: (email: string, subject: string, message: string) => Promise<boolean>;
  processSystemNotifications: () => Promise<void>;
}

class VettingNotificationService implements NotificationService {
  private callMeBotApiKey: string;
  private twilioConfig: {
    accountSid: string;
    authToken: string;
    fromNumber: string;
  };

  constructor() {
    // Initialize API keys from environment variables
    this.callMeBotApiKey = process.env.NEXT_PUBLIC_CALLMEBOT_API_KEY || '';
    this.twilioConfig = {
      accountSid: process.env.TWILIO_ACCOUNT_SID || '',
      authToken: process.env.TWILIO_AUTH_TOKEN || '',
      fromNumber: process.env.TWILIO_FROM_NUMBER || ''
    };
  }

  // CallMeBot WhatsApp API (Free - Rate Limited)
  async sendWhatsAppMessage(phoneNumber: string, message: string): Promise<boolean> {
    try {
      // CallMeBot requires phone number to be registered first
      // Format: https://api.callmebot.com/whatsapp.php?phone=PHONENUMBER&text=MESSAGE&apikey=APIKEY
      
      const cleanPhone = phoneNumber.replace(/\D/g, ''); // Remove non-digits
      const encodedMessage = encodeURIComponent(message);
      
      const url = `https://api.callmebot.com/whatsapp.php?phone=${cleanPhone}&text=${encodedMessage}&apikey=${this.callMeBotApiKey}`;
      
      const response = await fetch(url);
      
      if (response.ok) {
        console.log('WhatsApp message sent successfully');
        return true;
      } else {
        console.error('Failed to send WhatsApp message:', response.statusText);
        return false;
      }
    } catch (error) {
      console.error('WhatsApp sending error:', error);
      return false;
    }
  }

  // Twilio SMS API (Production ready)
  async sendSMSMessage(phoneNumber: string, message: string): Promise<boolean> {
    try {
      // For production use - requires Twilio account
      const response = await fetch('/api/send-sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          message: message,
          ...this.twilioConfig
        })
      });

      if (response.ok) {
        console.log('SMS sent successfully');
        return true;
      } else {
        console.error('Failed to send SMS:', response.statusText);
        return false;
      }
    } catch (error) {
      console.error('SMS sending error:', error);
      return false;
    }
  }

  // Email notification using Supabase Auth or Resend
  async sendEmailNotification(email: string, subject: string, message: string): Promise<boolean> {
    try {
      // Using Supabase Edge Functions for email
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: email,
          subject: subject,
          html: message
        })
      });

      if (response.ok) {
        console.log('Email sent successfully');
        return true;
      } else {
        console.error('Failed to send email:', response.statusText);
        return false;
      }
    } catch (error) {
      console.error('Email sending error:', error);
      return false;
    }
  }

  // Process pending system notifications
  async processSystemNotifications(): Promise<void> {
    try {
      // Get undelivered notifications
      const { data: notifications, error } = await supabase
        .from('system_notifications')
        .select('*')
        .eq('delivered', false)
        .lt('delivery_attempts', 3) // Max 3 attempts
        .order('created_at', { ascending: true })
        .limit(50);

      if (error) throw error;

      if (!notifications || notifications.length === 0) {
        console.log('No pending notifications to process');
        return;
      }

      console.log(`Processing ${notifications.length} pending notifications`);

      for (const notification of notifications) {
        let deliverySuccess = false;
        const deliveryMethods = notification.delivery_method || ['email'];

        // Get recipient contact information
        let recipientContact = null;
        if (notification.recipient_id) {
          const { data: recipient } = await supabase
            .from(notification.recipient_type === 'performer' ? 'performers' : 
                  notification.recipient_type === 'client' ? 'clients' : 'users')
            .select('email, phone, whatsapp_number')
            .eq('id', notification.recipient_id)
            .single();
          
          recipientContact = recipient;
        }

        // Try each delivery method
        for (const method of deliveryMethods) {
          switch (method) {
            case 'whatsapp':
              if (recipientContact?.whatsapp_number) {
                const success = await this.sendWhatsAppMessage(
                  recipientContact.whatsapp_number,
                  `🎭 ${notification.title}\n\n${notification.message}`
                );
                if (success) deliverySuccess = true;
              }
              break;

            case 'sms':
              if (recipientContact?.phone) {
                const success = await this.sendSMSMessage(
                  recipientContact.phone,
                  `${notification.title}: ${notification.message}`
                );
                if (success) deliverySuccess = true;
              }
              break;

            case 'email':
              if (recipientContact?.email) {
                const success = await this.sendEmailNotification(
                  recipientContact.email,
                  notification.title,
                  this.formatEmailTemplate(notification)
                );
                if (success) deliverySuccess = true;
              }
              break;
          }
        }

        // Update notification status
        await supabase
          .from('system_notifications')
          .update({
            delivered: deliverySuccess,
            delivery_attempts: notification.delivery_attempts + 1,
            last_delivery_attempt: new Date().toISOString()
          })
          .eq('id', notification.id);

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      console.log('Notification processing completed');
    } catch (error) {
      console.error('Error processing notifications:', error);
    }
  }

  private formatEmailTemplate(notification: any): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${notification.title}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }
            .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; }
            .priority-high { border-left: 4px solid #dc2626; padding-left: 10px; }
            .priority-normal { border-left: 4px solid #f97316; padding-left: 10px; }
            .btn { background: #f97316; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎭 Flavor Entertainers</h1>
              <h2>Vetting System Notification</h2>
            </div>
            <div class="content priority-${notification.priority}">
              <h3>${notification.title}</h3>
              <p>${notification.message.replace(/\n/g, '<br>')}</p>
              ${notification.action_url ? `<a href="${notification.action_url}" class="btn">Take Action</a>` : ''}
              <hr>
              <p><strong>Priority:</strong> ${notification.priority.toUpperCase()}</p>
              <p><strong>Time:</strong> ${new Date(notification.created_at).toLocaleString()}</p>
            </div>
            <div class="footer">
              <p>This is an automated message from the Flavor Entertainers Vetting System.</p>
              <p>Western Australia • Legally Compliant Adult Entertainment</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}

// Notification helper functions for easy use in components
export const notificationService = new VettingNotificationService();

// Helper function to create and queue notifications
export const createVettingNotification = async (
  type: 'vetting_alert' | 'dns_request' | 'booking_approved' | 'security_alert',
  priority: 'low' | 'normal' | 'high' | 'urgent',
  recipientType: 'admin' | 'performer' | 'client',
  recipientId: string,
  title: string,
  message: string,
  deliveryMethods: string[] = ['email'],
  actionUrl?: string
) => {
  try {
    const { error } = await supabase
      .from('system_notifications')
      .insert({
        notification_type: type,
        priority,
        recipient_type: recipientType,
        recipient_id: recipientId,
        title,
        message,
        delivery_method: deliveryMethods,
        action_url: actionUrl
      });

    if (error) throw error;
    
    console.log('Notification queued successfully');
    return true;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return false;
  }
};

// Pre-defined notification templates
export const VettingNotificationTemplates = {
  newApplication: (clientName: string, performerName: string) => ({
    title: 'New Vetting Application Submitted',
    message: `A new vetting application has been submitted by ${clientName} for ${performerName}. Please review in the admin dashboard.`,
    priority: 'normal' as const,
    deliveryMethods: ['email', 'whatsapp']
  }),

  applicationApproved: (clientName: string) => ({
    title: 'Booking Application Approved',
    message: `Great news! The vetting application for ${clientName} has been approved. You can proceed with the booking.`,
    priority: 'normal' as const,
    deliveryMethods: ['email', 'whatsapp']
  }),

  applicationDeclined: (clientName: string, reason: string) => ({
    title: 'Booking Application Declined',
    message: `The vetting application for ${clientName} has been declined. Reason: ${reason}`,
    priority: 'normal' as const,
    deliveryMethods: ['email']
  }),

  dnsRequest: (performerName: string, clientName: string) => ({
    title: 'New Do Not Serve Request',
    message: `${performerName} has submitted a DNS request for client: ${clientName}. Urgent admin review required.`,
    priority: 'high' as const,
    deliveryMethods: ['email', 'whatsapp', 'sms']
  }),

  blacklistAlert: (clientEmail: string) => ({
    title: 'Blacklisted Client Booking Attempt',
    message: `A blacklisted client (${clientEmail}) attempted to submit a booking application. The application was automatically declined.`,
    priority: 'high' as const,
    deliveryMethods: ['email', 'whatsapp']
  }),

  securityAlert: (description: string) => ({
    title: 'Security Alert - Vetting System',
    message: `Security event detected: ${description}. Please review system logs immediately.`,
    priority: 'urgent' as const,
    deliveryMethods: ['email', 'whatsapp', 'sms']
  })
};

// React component for notification status display
export const NotificationStatus = ({ notificationId }: { notificationId: string }) => {
  const [notification, setNotification] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotification = async () => {
      const { data, error } = await supabase
        .from('system_notifications')
        .select('*')
        .eq('id', notificationId)
        .single();

      if (!error && data) {
        setNotification(data);
      }
      setLoading(false);
    };

    fetchNotification();
  }, [notificationId]);

  if (loading) return <div>Loading notification status...</div>;
  if (!notification) return <div>Notification not found</div>;

  return (
    <div style={{
      padding: '0.75rem',
      border: '1px solid var(--border)',
      borderRadius: '4px',
      fontSize: '0.9rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{notification.title}</span>
        <span style={{
          background: notification.delivered ? 'var(--success)' : 'var(--warning)',
          color: 'white',
          padding: '0.2rem 0.5rem',
          borderRadius: '3px',
          fontSize: '0.75rem'
        }}>
          {notification.delivered ? 'Delivered' : 'Pending'}
        </span>
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
        Methods: {notification.delivery_method?.join(', ')} • 
        Attempts: {notification.delivery_attempts}
      </div>
    </div>
  );
};

export default VettingNotificationService;