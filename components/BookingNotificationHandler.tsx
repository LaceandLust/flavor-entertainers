"use client";
import { useEffect } from 'react';
import { supabase } from '../src/lib/supabase';
import { createVettingNotification, VettingNotificationTemplates } from './NotificationService';

interface BookingNotificationHandlerProps {
  bookingData?: {
    id: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    performerId: string;
    performerName: string;
    serviceName: string;
    eventDate: string;
    status: string;
    createdAt: string;
  };
  onNotificationSent?: (type: string, success: boolean) => void;
}

// Comprehensive notification system for booking workflow
export class BookingNotificationSystem {
  
  // Send new vetting application notifications
  static async notifyNewVettingApplication(applicationData: any) {
    try {
      console.log('📨 Sending new vetting application notifications...');

      // 1. Notify Admin Team
      const adminNotification = VettingNotificationTemplates.newApplication(
        applicationData.clientName,
        applicationData.performerName
      );

      await createVettingNotification(
        'vetting_alert',
        adminNotification.priority,
        'admin',
        'admin-team-id', // Replace with actual admin team ID
        adminNotification.title,
        adminNotification.message,
        adminNotification.deliveryMethods,
        `/admin/vetting/${applicationData.id}`
      );

      // 2. Send SMS to Admin (using your Twilio credentials)
      try {
        const response = await fetch('/api/sms/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: '+61400000000', // Replace with admin phone number
            message: `New vetting application: ${applicationData.clientName} wants to book ${applicationData.performerName} for ${applicationData.serviceName}. Review required.`,
            type: 'vetting',
            priority: 'normal'
          })
        });

        if (response.ok) {
          console.log('✅ Admin SMS notification sent');
        } else {
          console.log('❌ Admin SMS notification failed');
        }
      } catch (error) {
        console.error('SMS notification error:', error);
      }

      // 3. Notify Performer about potential booking
      if (applicationData.performerId) {
        await createVettingNotification(
          'vetting_alert',
          'normal',
          'performer',
          applicationData.performerId,
          'New Booking Request',
          `A client has submitted a vetting application to book you for ${applicationData.serviceName} on ${new Date(applicationData.eventDate).toLocaleDateString()}. Pending admin approval.`,
          ['email', 'whatsapp'],
          `/performer/bookings/${applicationData.id}`
        );
      }

      // 4. Send confirmation email to client
      await createVettingNotification(
        'vetting_alert',
        'normal',
        'client',
        applicationData.clientId || 'client-email-id',
        'Vetting Application Received',
        `Thank you for your booking request! Your vetting application has been received and will be reviewed within 24 hours. You'll receive email confirmation once approved.`,
        ['email']
      );

      console.log('✅ All vetting application notifications sent successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to send vetting application notifications:', error);
      return false;
    }
  }

  // Send approval notifications
  static async notifyVettingApproval(applicationData: any, approved: boolean) {
    try {
      console.log(`📨 Sending vetting ${approved ? 'approval' : 'decline'} notifications...`);

      if (approved) {
        // 1. Notify performer - booking confirmed
        const performerNotification = VettingNotificationTemplates.applicationApproved(
          applicationData.clientName
        );

        await createVettingNotification(
          'booking_approved',
          performerNotification.priority,
          'performer',
          applicationData.performerId,
          'Booking Confirmed! 🎉',
          `Great news! The booking with ${applicationData.clientName} has been approved. Event: ${applicationData.serviceName} on ${new Date(applicationData.eventDate).toLocaleDateString()}. Please prepare accordingly.`,
          performerNotification.deliveryMethods,
          `/performer/bookings/${applicationData.id}`
        );

        // 2. Send SMS to performer
        try {
          const { data: performer } = await supabase
            .from('performers')
            .select('phone, whatsapp_number')
            .eq('id', applicationData.performerId)
            .single();

          if (performer?.phone) {
            await fetch('/api/sms/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                to: performer.phone,
                message: `🎉 Booking APPROVED! ${applicationData.clientName} - ${applicationData.serviceName} on ${new Date(applicationData.eventDate).toLocaleDateString()}. Check your dashboard for details.`,
                type: 'booking',
                priority: 'normal'
              })
            });
          }
        } catch (error) {
          console.error('Performer SMS error:', error);
        }

        // 3. Notify client - application approved
        await createVettingNotification(
          'booking_approved',
          'normal',
          'client',
          applicationData.clientId,
          'Booking Approved! 🎉',
          `Congratulations! Your booking request has been approved. ${applicationData.performerName} will contact you 24 hours before your event on ${new Date(applicationData.eventDate).toLocaleDateString()}. Please ensure you're available at the specified time and location.`,
          ['email']
        );

      } else {
        // Decline notifications
        const declineNotification = VettingNotificationTemplates.applicationDeclined(
          applicationData.clientName,
          applicationData.declineReason || 'Application did not meet our requirements'
        );

        // 1. Notify performer - booking declined
        await createVettingNotification(
          'vetting_alert',
          'normal',
          'performer',
          applicationData.performerId,
          'Booking Request Declined',
          `The booking request from ${applicationData.clientName} has been declined by admin. No action required from you.`,
          ['email']
        );

        // 2. Notify client - application declined
        await createVettingNotification(
          'vetting_alert',
          'normal',
          'client',
          applicationData.clientId,
          declineNotification.title,
          declineNotification.message,
          declineNotification.deliveryMethods
        );
      }

      console.log(`✅ All vetting ${approved ? 'approval' : 'decline'} notifications sent successfully`);
      return true;

    } catch (error) {
      console.error(`❌ Failed to send vetting ${approved ? 'approval' : 'decline'} notifications:`, error);
      return false;
    }
  }

  // Send DNS request notifications
  static async notifyDNSRequest(dnsData: any) {
    try {
      console.log('🚨 Sending DNS request notifications...');

      const dnsNotification = VettingNotificationTemplates.dnsRequest(
        dnsData.performerName,
        dnsData.clientName
      );

      // 1. High priority admin notification
      await createVettingNotification(
        'dns_request',
        dnsNotification.priority,
        'admin',
        'admin-team-id',
        dnsNotification.title,
        dnsNotification.message,
        dnsNotification.deliveryMethods,
        `/admin/dns/${dnsData.id}`
      );

      // 2. Urgent SMS to admin
      await fetch('/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: '+61400000000', // Admin phone
          message: `🚨 URGENT DNS REQUEST: ${dnsData.performerName} reports issue with ${dnsData.clientName}. Reason: ${dnsData.reason}. Review immediately.`,
          type: 'dns',
          priority: 'high'
        })
      });

      // 3. Confirmation to performer
      await createVettingNotification(
        'dns_request',
        'normal',
        'performer',
        dnsData.performerId,
        'DNS Request Submitted',
        `Your Do Not Serve request has been submitted and will be reviewed immediately. Reference: ${dnsData.id}. You'll receive confirmation once processed.`,
        ['email', 'whatsapp']
      );

      console.log('✅ All DNS request notifications sent successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to send DNS request notifications:', error);
      return false;
    }
  }

  // Send blacklist alert notifications
  static async notifyBlacklistAttempt(attemptData: any) {
    try {
      console.log('🚫 Sending blacklist attempt notifications...');

      const blacklistNotification = VettingNotificationTemplates.blacklistAlert(
        attemptData.clientEmail
      );

      // 1. High priority admin alert
      await createVettingNotification(
        'security_alert',
        blacklistNotification.priority,
        'admin',
        'admin-team-id',
        blacklistNotification.title,
        blacklistNotification.message,
        blacklistNotification.deliveryMethods
      );

      // 2. Urgent SMS to admin
      await fetch('/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: '+61400000000', // Admin phone
          message: `🚫 BLACKLIST ALERT: ${attemptData.clientEmail} (blacklisted) attempted booking. Auto-blocked. Review logs.`,
          type: 'security',
          priority: 'high'
        })
      });

      // 3. Log security event
      await supabase
        .from('audit_log')
        .insert({
          event_type: 'blacklist_attempt',
          entity_type: 'security',
          entity_id: attemptData.attemptId,
          action: 'BLOCKED_BOOKING_ATTEMPT',
          new_values: attemptData,
          risk_level: 'high'
        });

      console.log('✅ All blacklist attempt notifications sent successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to send blacklist attempt notifications:', error);
      return false;
    }
  }

  // Send security alert notifications
  static async notifySecurityAlert(alertData: any) {
    try {
      console.log('🛡️ Sending security alert notifications...');

      const securityNotification = VettingNotificationTemplates.securityAlert(
        alertData.description
      );

      // 1. Urgent admin notification
      await createVettingNotification(
        'security_alert',
        securityNotification.priority,
        'admin',
        'admin-team-id',
        securityNotification.title,
        securityNotification.message,
        securityNotification.deliveryMethods
      );

      // 2. Urgent SMS to admin
      await fetch('/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: '+61400000000', // Admin phone
          message: `🛡️ SECURITY ALERT: ${alertData.description}. Immediate attention required.`,
          type: 'security',
          priority: 'urgent'
        })
      });

      console.log('✅ All security alert notifications sent successfully');
      return true;

    } catch (error) {
      console.error('❌ Failed to send security alert notifications:', error);
      return false;
    }
  }

  // Process all pending notifications (call this periodically)
  static async processAllNotifications() {
    try {
      console.log('🔄 Processing all pending notifications...');

      const response = await fetch('/api/notifications/process', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NOTIFICATION_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        console.log(`✅ Notifications processed: ${result.successful}/${result.processed} successful`);
        return result;
      } else {
        console.error('❌ Failed to process notifications:', response.statusText);
        return null;
      }

    } catch (error) {
      console.error('❌ Notification processing error:', error);
      return null;
    }
  }
}

// React component wrapper for notification handling
const BookingNotificationHandler = ({ bookingData, onNotificationSent }: BookingNotificationHandlerProps) => {
  
  useEffect(() => {
    if (bookingData) {
      handleBookingNotifications(bookingData);
    }
  }, [bookingData]);

  const handleBookingNotifications = async (data: any) => {
    try {
      // Send new vetting application notifications
      const success = await BookingNotificationSystem.notifyNewVettingApplication({
        id: data.id,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        performerId: data.performerId,
        performerName: data.performerName,
        serviceName: data.serviceName,
        eventDate: data.eventDate,
        clientId: data.clientId || 'temp-client-id'
      });

      if (onNotificationSent) {
        onNotificationSent('vetting_application', success);
      }

      // Process all pending notifications
      setTimeout(() => {
        BookingNotificationSystem.processAllNotifications();
      }, 2000);

    } catch (error) {
      console.error('Booking notification handler error:', error);
      if (onNotificationSent) {
        onNotificationSent('vetting_application', false);
      }
    }
  };

  return null; // This is a logic-only component
};

export default BookingNotificationHandler;

// Usage examples:
/*
// 1. New vetting application
await BookingNotificationSystem.notifyNewVettingApplication({
  id: 'app-123',
  clientName: 'John Doe',
  clientEmail: 'john@example.com',
  performerId: 'perf-456',
  performerName: 'Sarah',
  serviceName: 'Lingerie Waitress',
  eventDate: '2025-08-10T19:00:00'
});

// 2. Vetting approval/decline
await BookingNotificationSystem.notifyVettingApproval({
  id: 'app-123',
  clientName: 'John Doe',
  performerId: 'perf-456',
  performerName: 'Sarah',
  serviceName: 'Lingerie Waitress',
  eventDate: '2025-08-10T19:00:00'
}, true); // true for approved, false for declined

// 3. DNS request
await BookingNotificationSystem.notifyDNSRequest({
  id: 'dns-789',
  performerId: 'perf-456',
  performerName: 'Sarah',
  clientName: 'Problem Client',
  reason: 'Inappropriate behavior during event'
});

// 4. Blacklist attempt
await BookingNotificationSystem.notifyBlacklistAttempt({
  clientEmail: 'banned@example.com',
  attemptId: 'attempt-321',
  timestamp: new Date().toISOString()
});

// 5. Security alert
await BookingNotificationSystem.notifySecurityAlert({
  description: 'Multiple failed login attempts from suspicious IP',
  severity: 'high',
  details: { ip: '192.168.1.100', attempts: 5 }
});
*/