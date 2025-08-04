"use client";
import { useState, useEffect } from 'react';

interface BookingSuccessNotificationProps {
  bookingData: {
    performerName: string;
    serviceName: string;
    eventDate: string;
    clientName: string;
    bookingReference: string;
  };
  onClose: () => void;
}

const BookingSuccessNotification = ({ bookingData, onClose }: BookingSuccessNotificationProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!showDetails) {
            onClose();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showDetails, onClose]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        maxWidth: '600px',
        width: '100%',
        overflow: 'hidden',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        animation: 'slideIn 0.5s ease-out'
      }}>
        {/* Success Header */}
        <div style={{
          background: 'linear-gradient(135deg, #10b981, #059669)',
          color: 'white',
          padding: '2rem',
          textAlign: 'center',
          position: 'relative'
        }}>
          <div style={{
            width: '4rem',
            height: '4rem',
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem auto',
            fontSize: '2rem'
          }}>
            🎉
          </div>
          <h2 style={{ margin: 0, fontSize: '2rem', fontWeight: '700' }}>
            Booking Submitted Successfully!
          </h2>
          <p style={{ margin: '1rem 0 0 0', opacity: 0.9, fontSize: '1.1rem' }}>
            Your vetting application is now being processed
          </p>

          {timeLeft > 0 && !showDetails && (
            <div style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              width: '2.5rem',
              height: '2.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              {timeLeft}
            </div>
          )}
        </div>

        {/* Booking Summary */}
        <div style={{ padding: '2rem' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '2rem'
          }}>
            <h3 style={{ 
              color: 'var(--success)', 
              margin: '0 0 1rem 0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              📋 Booking Summary
            </h3>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <strong>Performer:</strong> {bookingData.performerName}
              </div>
              <div>
                <strong>Service:</strong> {bookingData.serviceName}
              </div>
              <div>
                <strong>Date:</strong> {new Date(bookingData.eventDate).toLocaleDateString()}
              </div>
              <div>
                <strong>Reference:</strong> {bookingData.bookingReference}
              </div>
            </div>
          </div>

          {/* What Happens Next */}
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>
              🚀 What Happens Next?
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                {
                  step: 1,
                  title: 'Vetting Review (24 hours)',
                  description: 'Our admin team will review your ID and payment information',
                  status: 'pending'
                },
                {
                  step: 2,
                  title: 'Email Confirmation',
                  description: 'You\'ll receive approval/decline notification via email',
                  status: 'waiting'
                },
                {
                  step: 3,
                  title: 'Performer Contact',
                  description: 'If approved, the performer will contact you 24 hours before the event',
                  status: 'waiting'
                },
                {
                  step: 4,
                  title: 'Event Day',
                  description: 'Enjoy your professional entertainment experience!',
                  status: 'waiting'
                }
              ].map((item) => (
                <div key={item.step} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: item.step === 1 ? 'rgba(249, 115, 22, 0.1)' : 'var(--bg-tertiary)',
                  borderRadius: '8px',
                  border: item.step === 1 ? '1px solid rgba(249, 115, 22, 0.3)' : '1px solid var(--border)'
                }}>
                  <div style={{
                    width: '2rem',
                    height: '2rem',
                    background: item.step === 1 ? 'var(--primary)' : 'var(--text-muted)',
                    color: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    flexShrink: 0
                  }}>
                    {item.step === 1 ? '⏳' : item.step}
                  </div>
                  <div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: item.step === 1 ? 'var(--primary)' : 'var(--text-primary)',
                      marginBottom: '0.25rem' 
                    }}>
                      {item.title}
                    </div>
                    <div style={{ 
                      fontSize: '0.9rem', 
                      color: 'var(--text-secondary)',
                      lineHeight: '1.4'
                    }}>
                      {item.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications Sent */}
          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '2rem'
          }}>
            <h4 style={{ color: '#3b82f6', margin: '0 0 1rem 0' }}>
              📨 Notifications Sent
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✅</span>
                <span style={{ fontSize: '0.9rem' }}>Admin team notified (Email + SMS)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✅</span>
                <span style={{ fontSize: '0.9rem' }}>Performer alerted about potential booking</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--success)' }}>✅</span>
                <span style={{ fontSize: '0.9rem' }}>Confirmation email sent to you</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => setShowDetails(!showDetails)}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              {showDetails ? 'Hide Details' : 'Show Details'}
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '0.75rem 2rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600'
              }}
            >
              Continue Browsing
            </button>
          </div>

          {/* Additional Details */}
          {showDetails && (
            <div style={{
              marginTop: '2rem',
              padding: '1.5rem',
              background: 'var(--bg-tertiary)',
              borderRadius: '8px',
              fontSize: '0.9rem',
              lineHeight: '1.6'
            }}>
              <h5 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>
                📋 Important Information
              </h5>
              <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
                <li>Vetting applications are processed within 24 hours during business days</li>
                <li>You'll receive email confirmation regardless of approval status</li>
                <li>Full refund available if your application is declined</li>
                <li>The performer will contact you directly if approved</li>
                <li>Keep your booking reference: <strong>{bookingData.bookingReference}</strong></li>
                <li>For urgent inquiries, contact: admin@flavorentertainers.com.au</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-50px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default BookingSuccessNotification;