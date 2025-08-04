"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../src/lib/supabase';

interface PerformerDashboardProps {
  performerId: string;
  performerName: string;
}

interface DNSAlert {
  id: string;
  client_name: string;
  client_email: string;
  reason: string;
  severity: string;
  created_at: string;
}

interface Booking {
  id: string;
  client_name: string;
  service: string;
  event_date: string;
  status: string;
  risk_flags: string[];
}

const PerformerDashboardAdvanced = ({ performerId, performerName }: PerformerDashboardProps) => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [weeklySchedule, setWeeklySchedule] = useState<any>({});
  const [dnsAlerts, setDnsAlerts] = useState<DNSAlert[]>([]);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDNSForm, setShowDNSForm] = useState(false);
  
  // DNS Report Form
  const [dnsFormData, setDnsFormData] = useState({
    clientName: '',
    clientEmail: '',
    reason: '',
    requestType: 'do_not_serve',
    incidentDate: '',
    evidence: ''
  });

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  useEffect(() => {
    loadDashboardData();
  }, [performerId]);

  const loadDashboardData = async () => {
    try {
      // Load performer availability
      const { data: performer } = await supabase
        .from('performers')
        .select('available_now, weekly_availability')
        .eq('id', performerId)
        .single();

      if (performer) {
        setIsAvailable(performer.available_now || false);
        setWeeklySchedule(performer.weekly_availability || {});
      }

      // Load DNS alerts
      const { data: alerts } = await supabase
        .from('blacklist')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(10);

      setDnsAlerts(alerts || []);

      // Load recent bookings with risk flags
      const { data: bookings } = await supabase
        .from('bookings')
        .select(`
          id, service, event_date, status,
          clients!inner(name, email)
        `)
        .eq('performer_id', performerId)
        .order('created_at', { ascending: false })
        .limit(10);

      // Transform the data to match the expected interface
      const transformedBookings = (bookings || []).map((booking: any) => ({
        id: booking.id,
        client_name: booking.clients?.[0]?.name || 'Unknown Client',
        service: booking.service,
        event_date: booking.event_date,
        status: booking.status,
        risk_flags: [] // Default empty array for risk flags
      }));
      
      setRecentBookings(transformedBookings);

      // Load notifications
      const { data: notifs } = await supabase
        .from('system_notifications')
        .select('*')
        .eq('recipient_type', 'performer')
        .eq('recipient_id', performerId)
        .eq('read', false)
        .order('created_at', { ascending: false });

      setNotifications(notifs || []);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAvailability = async () => {
    try {
      const newStatus = !isAvailable;
      
      const { error } = await supabase
        .from('performers')
        .update({ 
          available_now: newStatus,
          last_activity: new Date().toISOString()
        })
        .eq('id', performerId);

      if (error) throw error;

      setIsAvailable(newStatus);

      // Log the availability change
      await supabase
        .from('audit_log')
        .insert({
          event_type: 'availability_changed',
          entity_type: 'performer',
          entity_id: performerId,
          action: newStatus ? 'SET_AVAILABLE' : 'SET_UNAVAILABLE',
          new_values: { available_now: newStatus }
        });

    } catch (error) {
      console.error('Failed to update availability:', error);
    }
  };

  const updateWeeklySchedule = async (day: string, schedule: any) => {
    try {
      const updatedSchedule = { ...weeklySchedule, [day]: schedule };
      
      const { error } = await supabase
        .from('performers')
        .update({ weekly_availability: updatedSchedule })
        .eq('id', performerId);

      if (error) throw error;

      setWeeklySchedule(updatedSchedule);
    } catch (error) {
      console.error('Failed to update schedule:', error);
    }
  };

  const submitDNSRequest = async () => {
    try {
      const { error } = await supabase
        .from('performer_dns_requests')
        .insert({
          performer_id: performerId,
          request_type: dnsFormData.requestType,
          reason: dnsFormData.reason,
          incident_date: dnsFormData.incidentDate || null,
          evidence_urls: dnsFormData.evidence ? [dnsFormData.evidence] : [],
          status: 'pending'
        });

      if (error) throw error;

      // Create admin notification
      await supabase
        .from('system_notifications')
        .insert({
          notification_type: 'dns_request',
          priority: 'high',
          recipient_type: 'admin',
          title: 'New Do Not Serve Request',
          message: `${performerName} has submitted a DNS request for client: ${dnsFormData.clientName}`,
          delivery_method: ['email', 'whatsapp']
        });

      // Reset form and close
      setDnsFormData({
        clientName: '',
        clientEmail: '',
        reason: '',
        requestType: 'do_not_serve',
        incidentDate: '',
        evidence: ''
      });
      setShowDNSForm(false);
      
      // Reload data
      loadDashboardData();

    } catch (error) {
      console.error('Failed to submit DNS request:', error);
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    try {
      await supabase
        .from('system_notifications')
        .update({ 
          read: true, 
          read_at: new Date().toISOString() 
        })
        .eq('id', notificationId);

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="pulse" style={{ fontSize: '2rem' }}>⏳</div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1 className="logo">🎭 Performer Dashboard</h1>
        <p className="subtitle">Welcome back, {performerName}</p>
      </div>

      {/* Notifications Bar */}
      {notifications.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          {notifications.map(notification => (
            <div
              key={notification.id}
              style={{
                background: notification.priority === 'high' ? '#dc2626' : 'var(--primary)',
                color: 'white',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '0.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <strong>{notification.title}</strong>
                <p style={{ margin: 0, opacity: 0.9 }}>{notification.message}</p>
              </div>
              <button
                onClick={() => markNotificationRead(notification.id)}
                style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid">
        {/* Availability Toggle */}
        <div className="card">
          <h3 className="card-title">🟢 Availability Status</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>
              {isAvailable ? '✅ Available Now' : '🔴 Unavailable'}
            </span>
            <button
              onClick={toggleAvailability}
              style={{
                background: isAvailable ? 'var(--success)' : 'var(--danger)',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '25px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              {isAvailable ? 'Set Unavailable' : 'Set Available'}
            </button>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Toggle your availability for immediate bookings. Clients will see your status when browsing.
          </p>
        </div>

        {/* DNS Alerts */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 className="card-title">🚨 Do Not Serve Registry</h3>
            <button 
              className="btn btn-secondary" 
              onClick={() => setShowDNSForm(true)}
              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
            >
              + Report Client
            </button>
          </div>
          
          {dnsAlerts.length > 0 ? (
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {dnsAlerts.map(alert => (
                <div
                  key={alert.id}
                  style={{
                    background: alert.severity === 'high' ? 'rgba(220, 38, 38, 0.1)' : 'rgba(249, 115, 22, 0.1)',
                    border: `1px solid ${alert.severity === 'high' ? '#dc2626' : 'var(--primary)'}`,
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong>{alert.client_name || alert.client_email}</strong>
                      <p style={{ margin: '0.25rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {alert.reason}
                      </p>
                      <small style={{ color: 'var(--text-muted)' }}>
                        Added: {new Date(alert.created_at).toLocaleDateString()}
                      </small>
                    </div>
                    <span style={{
                      background: alert.severity === 'high' ? '#dc2626' : '#f97316',
                      color: 'white',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No active DNS alerts. This is good! 🎉
            </p>
          )}
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="card">
        <h3 className="card-title">📅 Recent Bookings</h3>
        {recentBookings.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Client</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Service</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Date</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Flags</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map(booking => (
                  <tr key={booking.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.75rem' }}>{booking.client_name}</td>
                    <td style={{ padding: '0.75rem' }}>{booking.service}</td>
                    <td style={{ padding: '0.75rem' }}>
                      {new Date(booking.event_date).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        background: booking.status === 'confirmed' ? 'var(--success)' : 
                                   booking.status === 'pending' ? 'var(--warning)' : 'var(--danger)',
                        color: booking.status === 'pending' ? 'black' : 'white',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        {booking.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {booking.risk_flags && booking.risk_flags.length > 0 ? (
                        <span style={{ color: '#dc2626', fontWeight: '600' }}>⚠️ {booking.risk_flags.length}</span>
                      ) : (
                        <span style={{ color: 'var(--success)' }}>✅</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
            No recent bookings to display.
          </p>
        )}
      </div>

      {/* Weekly Schedule */}
      <div className="card">
        <h3 className="card-title">📋 Weekly Availability</h3>
        <div className="grid grid-small">
          {daysOfWeek.map(day => {
            const daySchedule = weeklySchedule[day] || { available: false, start: '09:00', end: '17:00' };
            return (
              <div key={day} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ textTransform: 'capitalize' }}>{day}</strong>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="checkbox"
                      checked={daySchedule.available}
                      onChange={(e) => updateWeeklySchedule(day, { ...daySchedule, available: e.target.checked })}
                    />
                    Available
                  </label>
                </div>
                {daySchedule.available && (
                  <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <input
                      type="time"
                      value={daySchedule.start}
                      onChange={(e) => updateWeeklySchedule(day, { ...daySchedule, start: e.target.value })}
                      style={{ flex: 1, padding: '0.25rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                    />
                    <span style={{ alignSelf: 'center' }}>to</span>
                    <input
                      type="time"
                      value={daySchedule.end}
                      onChange={(e) => updateWeeklySchedule(day, { ...daySchedule, end: e.target.value })}
                      style={{ flex: 1, padding: '0.25rem', borderRadius: '4px', border: '1px solid var(--border)' }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* DNS Report Form Modal */}
      {showDNSForm && (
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
          zIndex: 9999
        }}>
          <div className="card" style={{ maxWidth: '500px', margin: '1rem' }}>
            <h3 className="card-title">🚨 Report Client for DNS Registry</h3>
            
            <div className="form-group">
              <label className="form-label">Client Name</label>
              <input
                type="text"
                className="form-input"
                value={dnsFormData.clientName}
                onChange={(e) => setDnsFormData(prev => ({ ...prev, clientName: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Client Email (if known)</label>
              <input
                type="email"
                className="form-input"
                value={dnsFormData.clientEmail}
                onChange={(e) => setDnsFormData(prev => ({ ...prev, clientEmail: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Report Type</label>
              <select 
                className="form-select"
                value={dnsFormData.requestType}
                onChange={(e) => setDnsFormData(prev => ({ ...prev, requestType: e.target.value }))}
              >
                <option value="do_not_serve">Do Not Serve</option>
                <option value="high_risk">High Risk Client</option>
                <option value="uncomfortable">Made Me Uncomfortable</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Reason for Report</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={dnsFormData.reason}
                onChange={(e) => setDnsFormData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Please provide detailed information about the incident..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Incident Date (if applicable)</label>
              <input
                type="date"
                className="form-input"
                value={dnsFormData.incidentDate}
                onChange={(e) => setDnsFormData(prev => ({ ...prev, incidentDate: e.target.value }))}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowDNSForm(false)}
              >
                Cancel
              </button>
              <button 
                className="btn" 
                onClick={submitDNSRequest}
                disabled={!dnsFormData.clientName || !dnsFormData.reason}
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformerDashboardAdvanced;