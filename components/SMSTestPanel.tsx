"use client";
import { useState } from 'react';

const SMSTestPanel = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'vetting' | 'booking' | 'alert' | 'dns' | 'security' | 'notification'>('notification');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [serviceStatus, setServiceStatus] = useState<any>(null);

  // Pre-defined message templates
  const messageTemplates = {
    vetting: "New vetting application submitted by John Doe for Sarah - Lingerie Waitress service. Please review in admin dashboard.",
    booking: "Your booking request for tomorrow 8PM has been approved! Performer will contact you 1 hour before arrival.",
    alert: "Blacklisted client (banned@example.com) attempted to submit booking application. Application automatically declined.",
    dns: "URGENT: New Do Not Serve request submitted by performer. Client flagged for inappropriate behavior. Admin review required.",
    security: "Security alert: Multiple failed login attempts detected from IP 192.168.1.100. Account temporarily locked.",
    notification: "Your vetting application has been processed. Check your email for detailed results and next steps."
  };

  const checkServiceStatus = async () => {
    try {
      const response = await fetch('/api/sms/send');
      const status = await response.json();
      setServiceStatus(status);
    } catch (error) {
      console.error('Failed to check service status:', error);
      setServiceStatus({ status: 'error', message: 'Failed to check status' });
    }
  };

  const sendTestSMS = async () => {
    if (!phoneNumber || !message) {
      setResult({ error: 'Phone number and message are required' });
      return;
    }

    setSending(true);
    setResult(null);

    try {
      const response = await fetch('/api/sms/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          message: message,
          type: messageType
        })
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('SMS test failed:', error);
      setResult({ error: 'Failed to send SMS' });
    } finally {
      setSending(false);
    }
  };

  const loadTemplate = (template: keyof typeof messageTemplates) => {
    setMessage(messageTemplates[template]);
    setMessageType(template);
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <h3 className="card-title">📱 SMS Testing Panel</h3>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Test SMS notifications using your Twilio integration
      </p>

      {/* Service Status Check */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h4 style={{ color: 'var(--primary)' }}>Service Status</h4>
          <button 
            className="btn btn-secondary"
            onClick={checkServiceStatus}
            style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
          >
            Check Status
          </button>
        </div>
        
        {serviceStatus && (
          <div style={{
            padding: '1rem',
            borderRadius: '6px',
            border: '1px solid var(--border)',
            background: serviceStatus.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : 
                        serviceStatus.status === 'error' ? 'rgba(220, 38, 38, 0.1)' : 'rgba(245, 158, 11, 0.1)'
          }}>
            <div style={{ 
              color: serviceStatus.status === 'active' ? 'var(--success)' : 
                     serviceStatus.status === 'error' ? 'var(--danger)' : 'var(--warning)',
              fontWeight: '600',
              marginBottom: '0.5rem'
            }}>
              Status: {serviceStatus.status.toUpperCase()}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {serviceStatus.message}
            </div>
            {serviceStatus.from_number && (
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                From Number: {serviceStatus.from_number}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Message Templates */}
      <div style={{ marginBottom: '2rem' }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Quick Templates</h4>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {Object.keys(messageTemplates).map((template) => (
            <button
              key={template}
              onClick={() => loadTemplate(template as keyof typeof messageTemplates)}
              style={{
                background: messageType === template ? 'var(--primary)' : 'var(--bg-tertiary)',
                color: messageType === template ? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border)',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                fontSize: '0.8rem',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {template}
            </button>
          ))}
        </div>
      </div>

      {/* SMS Form */}
      <div className="form-group">
        <label className="form-label">Phone Number</label>
        <input
          type="tel"
          className="form-input"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="+61400000000 or 0400000000"
        />
        <small style={{ color: 'var(--text-muted)' }}>
          Australian mobile numbers will be automatically formatted
        </small>
      </div>

      <div className="form-group">
        <label className="form-label">Message Type</label>
        <select
          className="form-select"
          value={messageType}
          onChange={(e) => setMessageType(e.target.value as any)}
        >
          <option value="notification">Notification</option>
          <option value="vetting">Vetting Alert</option>
          <option value="booking">Booking Update</option>
          <option value="alert">General Alert</option>
          <option value="dns">DNS Request</option>
          <option value="security">Security Alert</option>
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Message</label>
        <textarea
          className="form-textarea"
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your test message here..."
          maxLength={1400}
        />
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          marginTop: '0.5rem'
        }}>
          <span>Characters: {message.length}/1400</span>
          <span>Estimated SMS: {Math.ceil((message.length + 50) / 160)} parts</span>
        </div>
      </div>

      {/* Send Button */}
      <div style={{ marginBottom: '2rem' }}>
        <button
          className="btn"
          onClick={sendTestSMS}
          disabled={sending || !phoneNumber || !message}
          style={{
            width: '100%',
            padding: '1rem',
            fontSize: '1rem',
            opacity: (sending || !phoneNumber || !message) ? 0.6 : 1
          }}
        >
          {sending ? '📱 Sending SMS...' : '📤 Send Test SMS'}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div style={{
          padding: '1rem',
          borderRadius: '6px',
          border: '1px solid var(--border)',
          background: result.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(220, 38, 38, 0.1)',
          marginTop: '1rem'
        }}>
          <div style={{ 
            color: result.success ? 'var(--success)' : 'var(--danger)',
            fontWeight: '600',
            marginBottom: '0.5rem'
          }}>
            {result.success ? '✅ SMS Sent Successfully!' : '❌ SMS Failed'}
          </div>
          
          {result.success ? (
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <div><strong>Message ID:</strong> {result.messageId}</div>
              <div><strong>To:</strong> {result.to}</div>
              <div><strong>Status:</strong> {result.status}</div>
            </div>
          ) : (
            <div style={{ fontSize: '0.9rem', color: 'var(--danger)' }}>
              <div><strong>Error:</strong> {result.error}</div>
              {result.details && <div><strong>Details:</strong> {result.details}</div>}
            </div>
          )}
        </div>
      )}

      {/* Integration Notes */}
      <div style={{
        background: 'rgba(249, 115, 22, 0.1)',
        border: '1px solid rgba(249, 115, 22, 0.3)',
        borderRadius: '8px',
        padding: '1.5rem',
        marginTop: '2rem'
      }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>🔧 Integration Notes</h4>
        <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          <li><strong>Twilio Account:</strong> [Configured in environment]</li>
          <li><strong>From Number:</strong> [Configured in environment]</li>
          <li><strong>Rate Limits:</strong> Check your Twilio console for current limits</li>
          <li><strong>Cost:</strong> ~$0.075 per SMS to Australian numbers</li>
          <li><strong>Auto-formatting:</strong> Australian mobile numbers automatically formatted</li>
          <li><strong>Message Limits:</strong> 1600 characters max, multiple SMS if longer</li>
        </ul>
      </div>

      {/* Production Usage */}
      <div style={{
        background: 'var(--bg-tertiary)',
        padding: '1.5rem',
        borderRadius: '8px',
        marginTop: '1rem'
      }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>📋 Production Usage Examples</h4>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <p><strong>Vetting Alerts:</strong> Notify admins of new applications requiring review</p>
          <p><strong>Booking Updates:</strong> Inform clients and performers of booking status changes</p>
          <p><strong>Security Alerts:</strong> Immediate notification of critical security events</p>
          <p><strong>DNS Requests:</strong> Urgent alerts when performers report problematic clients</p>
        </div>
      </div>
    </div>
  );
};

export default SMSTestPanel;