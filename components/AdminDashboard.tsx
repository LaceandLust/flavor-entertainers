
"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../src/lib/supabase';

interface AdminDashboardProps {
  adminId: string;
  adminName: string;
}

interface VettingApplication {
  id: string;
  client_id: string;
  performer_id: string;
  submitted_name: string;
  submitted_email: string;
  submitted_phone: string;
  id_document_type: string;
  id_document_url: string;
  performer_name: string;
  service_requested: string;
  event_date: string;
  status: string;
  priority: string;
  blacklist_match: boolean;
  risk_flags: string[];
  created_at: string;
  payment_type: string;
  payment_verified: boolean;
}

interface BlacklistEntry {
  id: string;
  name: string;
  email: string;
  phone: string;
  blacklist_type: string;
  severity: string;
  reason: string;
  status: string;
  created_at: string;
  reported_by: string;
}

interface DNSRequest {
  id: string;
  performer_id: string;
  performer_name: string;
  request_type: string;
  reason: string;
  incident_date: string;
  status: string;
  created_at: string;
  client_name: string;
  client_email: string;
}

interface AdminStats {
  pending_applications: number;
  approved_today: number;
  blacklist_entries: number;
  pending_dns_requests: number;
}

const AdminDashboard = ({ adminId, adminName }: AdminDashboardProps) => {
  const [activeTab, setActiveTab] = useState('vetting');
  const [isLoading, setIsLoading] = useState(true);
  
  // Data states
  const [vettingApplications, setVettingApplications] = useState<VettingApplication[]>([]);
  const [blacklistEntries, setBlacklistEntries] = useState<BlacklistEntry[]>([]);
  const [dnsRequests, setDnsRequests] = useState<DNSRequest[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats>({
    pending_applications: 0,
    approved_today: 0,
    blacklist_entries: 0,
    pending_dns_requests: 0
  });

  // Modal states
  const [selectedApplication, setSelectedApplication] = useState<VettingApplication | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewDecision, setReviewDecision] = useState<'approved' | 'declined' | ''>('');
  
  // Blacklist form state
  const [showBlacklistForm, setShowBlacklistForm] = useState(false);
  const [blacklistForm, setBlacklistForm] = useState({
    name: '',
    email: '',
    phone: '',
    blacklist_type: 'do_not_serve',
    severity: 'medium',
    reason: '',
    incident_date: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    
    try {
      // Load vetting applications
      const { data: applications } = await supabase
        .from('vetting_applications')
        .select(`
          *,
          performers!inner(name),
          clients(name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      const formattedApplications = applications?.map(app => ({
        ...app,
        performer_name: app.performers?.name || 'Unknown',
        client_name: app.clients?.name || app.submitted_name
      })) || [];

      setVettingApplications(formattedApplications);

      // Load blacklist entries
      const { data: blacklist } = await supabase
        .from('blacklist')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      setBlacklistEntries(blacklist || []);

      // Load DNS requests
      const { data: dnsData } = await supabase
        .from('performer_dns_requests')
        .select(`
          *,
          performers!inner(name),
          clients(name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      const formattedDNS = dnsData?.map(dns => ({
        ...dns,
        performer_name: dns.performers?.name || 'Unknown',
        client_name: dns.clients?.name || 'Unknown',
        client_email: dns.clients?.email || 'Unknown'
      })) || [];

      setDnsRequests(formattedDNS);

      // Calculate admin stats
      const today = new Date().toISOString().split('T')[0];
      const stats = {
        pending_applications: formattedApplications.filter(app => app.status === 'pending').length,
        approved_today: formattedApplications.filter(app => 
          app.status === 'approved' && 
          app.decision_date?.startsWith(today)
        ).length,
        blacklist_entries: blacklist?.filter(entry => entry.status === 'active').length || 0,
        pending_dns_requests: formattedDNS.filter(dns => dns.status === 'pending').length
      };

      setAdminStats(stats);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const reviewApplication = async (applicationId: string, decision: 'approved' | 'declined', notes: string) => {
    try {
      const { error } = await supabase
        .from('vetting_applications')
        .update({
          status: decision,
          decision_made_by: adminId,
          decision_date: new Date().toISOString(),
          decision_reason: notes,
          admin_notes: notes
        })
        .eq('id', applicationId);

      if (error) throw error;

      // If approved, create approved client record
      if (decision === 'approved') {
        const application = vettingApplications.find(app => app.id === applicationId);
        if (application) {
          await supabase
            .from('approved_clients')
            .insert({
              client_id: application.client_id,
              vetting_application_id: applicationId,
              approved_by: adminId,
              expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 1 year
            });
        }
      }

      // Create notification for performer
      const application = vettingApplications.find(app => app.id === applicationId);
      if (application) {
        await supabase
          .from('system_notifications')
          .insert({
            notification_type: 'vetting_decision',
            priority: 'normal',
            recipient_type: 'performer',
            recipient_id: application.performer_id,
            title: `Booking ${decision === 'approved' ? 'Approved' : 'Declined'}`,
            message: `Vetting for ${application.submitted_name} has been ${decision}. ${decision === 'approved' ? 'You can proceed with the booking.' : 'Booking cannot proceed.'}`
          });
      }

      setSelectedApplication(null);
      setReviewNotes('');
      setReviewDecision('');
      loadDashboardData();

    } catch (error) {
      console.error('Failed to review application:', error);
    }
  };

  const addToBlacklist = async () => {
    try {
      const { error } = await supabase
        .from('blacklist')
        .insert({
          ...blacklistForm,
          reported_by: adminId,
          status: 'active'
        });

      if (error) throw error;

      setBlacklistForm({
        name: '',
        email: '',
        phone: '',
        blacklist_type: 'do_not_serve',
        severity: 'medium',
        reason: '',
        incident_date: ''
      });
      setShowBlacklistForm(false);
      loadDashboardData();

    } catch (error) {
      console.error('Failed to add to blacklist:', error);
    }
  };

  const approveDNSRequest = async (requestId: string, approved: boolean) => {
    try {
      const { error } = await supabase
        .from('performer_dns_requests')
        .update({
          status: approved ? 'approved' : 'declined',
          admin_reviewed: true,
          reviewed_by: adminId,
          review_date: new Date().toISOString()
        })
        .eq('id', requestId);

      if (error) throw error;

      // If approved, add to blacklist
      if (approved) {
        const dnsRequest = dnsRequests.find(dns => dns.id === requestId);
        if (dnsRequest) {
          await supabase
            .from('blacklist')
            .insert({
              name: dnsRequest.client_name,
              email: dnsRequest.client_email,
              blacklist_type: dnsRequest.request_type,
              severity: dnsRequest.request_type === 'do_not_serve' ? 'high' : 'medium',
              reason: dnsRequest.reason,
              incident_date: dnsRequest.incident_date,
              reported_by: dnsRequest.performer_id,
              status: 'active'
            });
        }
      }

      loadDashboardData();

    } catch (error) {
      console.error('Failed to process DNS request:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="pulse" style={{ fontSize: '2rem' }}>⏳</div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1 className="logo">🛡️ Admin Dashboard</h1>
        <p className="subtitle">Welcome back, {adminName}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--warning)', fontSize: '2rem', margin: '0 0 0.5rem 0' }}>
            {adminStats.pending_applications}
          </h3>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Pending Applications</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--success)', fontSize: '2rem', margin: '0 0 0.5rem 0' }}>
            {adminStats.approved_today}
          </h3>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Approved Today</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--danger)', fontSize: '2rem', margin: '0 0 0.5rem 0' }}>
            {adminStats.blacklist_entries}
          </h3>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Active Blacklist</p>
        </div>
        
        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--primary)', fontSize: '2rem', margin: '0 0 0.5rem 0' }}>
            {adminStats.pending_dns_requests}
          </h3>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>DNS Requests</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border)' }}>
          {[
            { key: 'vetting', label: '🔍 Vetting Queue', count: adminStats.pending_applications },
            { key: 'blacklist', label: '🚫 Blacklist Registry', count: adminStats.blacklist_entries },
            { key: 'dns', label: '⚠️ DNS Requests', count: adminStats.pending_dns_requests }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                background: 'none',
                border: 'none',
                padding: '1rem',
                borderBottom: activeTab === tab.key ? '2px solid var(--primary)' : '2px solid transparent',
                color: activeTab === tab.key ? 'var(--primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontWeight: activeTab === tab.key ? '600' : 'normal'
              }}
            >
              {tab.label}
              {tab.count > 0 && (
                <span style={{
                  background: 'var(--danger)',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.7rem',
                  marginLeft: '0.5rem'
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'vetting' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 className="card-title">🔍 Vetting Applications Queue</h3>
            <select
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}
              onChange={(e) => {
                // Filter logic would go here
              }}
            >
              <option value="all">All Applications</option>
              <option value="pending">Pending Only</option>
              <option value="high_priority">High Priority</option>
              <option value="flagged">Flagged</option>
            </select>
          </div>

          {vettingApplications.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Client</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Performer</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Service</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Flags</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Submitted</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vettingApplications.map(application => (
                    <tr key={application.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem' }}>
                        <div>
                          <strong>{application.submitted_name}</strong>
                          <br />
                          <small style={{ color: 'var(--text-muted)' }}>{application.submitted_email}</small>
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>{application.performer_name}</td>
                      <td style={{ padding: '0.75rem' }}>{application.service_requested}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          background: application.status === 'pending' ? 'var(--warning)' :
                                     application.status === 'approved' ? 'var(--success)' : 'var(--danger)',
                          color: application.status === 'pending' ? 'black' : 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {application.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {application.blacklist_match && <span style={{ color: 'var(--danger)' }}>🚫</span>}
                        {application.priority === 'high' && <span style={{ color: 'var(--warning)' }}>⚡</span>}
                        {!application.payment_verified && <span style={{ color: 'var(--warning)' }}>💳</span>}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {new Date(application.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                          onClick={() => setSelectedApplication(application)}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No vetting applications to review.
            </p>
          )}
        </div>
      )}

      {activeTab === 'blacklist' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 className="card-title">🚫 Blacklist Registry</h3>
            <button 
              className="btn" 
              onClick={() => setShowBlacklistForm(true)}
            >
              + Add Entry
            </button>
          </div>

          {blacklistEntries.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Name</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Contact</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Type</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Severity</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Reason</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Added</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {blacklistEntries.map(entry => (
                    <tr key={entry.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem' }}>{entry.name || 'N/A'}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <div>
                          {entry.email && <div style={{ fontSize: '0.9rem' }}>{entry.email}</div>}
                          {entry.phone && <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{entry.phone}</div>}
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>{entry.blacklist_type.replace('_', ' ')}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          background: entry.severity === 'high' ? 'var(--danger)' : 
                                     entry.severity === 'medium' ? 'var(--warning)' : 'var(--success)',
                          color: entry.severity === 'medium' ? 'black' : 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {entry.severity.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', maxWidth: '200px' }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {entry.reason}
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {new Date(entry.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          background: entry.status === 'active' ? 'var(--success)' : 'var(--text-muted)',
                          color: 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {entry.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No blacklist entries found.
            </p>
          )}
        </div>
      )}

      {activeTab === 'dns' && (
        <div className="card">
          <h3 className="card-title">⚠️ Do Not Serve Requests</h3>

          {dnsRequests.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Performer</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Client</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Type</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Reason</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Requested</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '0.75rem', color: 'var(--primary)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dnsRequests.map(request => (
                    <tr key={request.id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '0.75rem' }}>{request.performer_name}</td>
                      <td style={{ padding: '0.75rem' }}>
                        <div>
                          <strong>{request.client_name}</strong>
                          <br />
                          <small style={{ color: 'var(--text-muted)' }}>{request.client_email}</small>
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>{request.request_type.replace('_', ' ')}</td>
                      <td style={{ padding: '0.75rem', maxWidth: '200px' }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {request.reason}
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {new Date(request.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span style={{
                          background: request.status === 'pending' ? 'var(--warning)' :
                                     request.status === 'approved' ? 'var(--success)' : 'var(--danger)',
                          color: request.status === 'pending' ? 'black' : 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {request.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {request.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              className="btn"
                              style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem', background: 'var(--success)' }}
                              onClick={() => approveDNSRequest(request.id, true)}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-secondary"
                              style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
                              onClick={() => approveDNSRequest(request.id, false)}
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              No DNS requests pending.
            </p>
          )}
        </div>
      )}

      {/* Vetting Review Modal */}
      {selectedApplication && (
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
          <div className="card" style={{ maxWidth: '600px', margin: '1rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 className="card-title">Review Vetting Application</h3>

            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Client Details</h4>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong>Name:</strong> {selectedApplication.submitted_name}
                </div>
                <div>
                  <strong>Email:</strong> {selectedApplication.submitted_email}
                </div>
                <div>
                  <strong>Phone:</strong> {selectedApplication.submitted_phone}
                </div>
                <div>
                  <strong>ID Type:</strong> {selectedApplication.id_document_type}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Booking Details</h4>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong>Performer:</strong> {selectedApplication.performer_name}
                </div>
                <div>
                  <strong>Service:</strong> {selectedApplication.service_requested}
                </div>
                <div>
                  <strong>Event Date:</strong> {new Date(selectedApplication.event_date).toLocaleString()}
                </div>
                <div>
                  <strong>Payment:</strong> {selectedApplication.payment_type}
                </div>
              </div>
            </div>

            {(selectedApplication.blacklist_match || selectedApplication.risk_flags?.length > 0) && (
              <div style={{
                background: 'rgba(220, 38, 38, 0.1)',
                border: '1px solid #dc2626',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.5rem'
              }}>
                <h4 style={{ color: '#dc2626', marginBottom: '0.5rem' }}>⚠️ Security Alerts</h4>
                {selectedApplication.blacklist_match && (
                  <p style={{ color: '#dc2626', margin: '0.25rem 0' }}>🚫 Client matches blacklist registry</p>
                )}
                {selectedApplication.risk_flags?.map((flag, index) => (
                  <p key={index} style={{ color: '#dc2626', margin: '0.25rem 0' }}>⚡ {flag}</p>
                ))}
              </div>
            )}

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Decision</label>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="decision"
                    value="approved"
                    checked={reviewDecision === 'approved'}
                    onChange={(e) => setReviewDecision(e.target.value as 'approved')}
                  />
                  ✅ Approve
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="decision"
                    value="declined"
                    checked={reviewDecision === 'declined'}
                    onChange={(e) => setReviewDecision(e.target.value as 'declined')}
                  />
                  ❌ Decline
                </label>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Review Notes</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Enter your review notes and decision reasoning..."
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => {
                  setSelectedApplication(null);
                  setReviewNotes('');
                  setReviewDecision('');
                }}
              >
                Cancel
              </button>
              <button 
                className="btn" 
                onClick={() => reviewDecision && (reviewDecision === 'approved' || reviewDecision === 'declined') && reviewApplication(selectedApplication.id, reviewDecision, reviewNotes)}
                disabled={!reviewDecision || !reviewNotes}
              >
                Submit Decision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blacklist Form Modal */}
      {showBlacklistForm && (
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
            <h3 className="card-title">🚫 Add to Blacklist Registry</h3>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={blacklistForm.name}
                onChange={(e) => setBlacklistForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                value={blacklistForm.email}
                onChange={(e) => setBlacklistForm(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                value={blacklistForm.phone}
                onChange={(e) => setBlacklistForm(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Blacklist Type</label>
                <select
                  className="form-select"
                  value={blacklistForm.blacklist_type}
                  onChange={(e) => setBlacklistForm(prev => ({ ...prev, blacklist_type: e.target.value }))}
                >
                  <option value="do_not_serve">Do Not Serve</option>
                  <option value="high_risk">High Risk</option>
                  <option value="banned">Banned</option>
                  <option value="legal_issue">Legal Issue</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Severity</label>
                <select
                  className="form-select"
                  value={blacklistForm.severity}
                  onChange={(e) => setBlacklistForm(prev => ({ ...prev, severity: e.target.value }))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Reason</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={blacklistForm.reason}
                onChange={(e) => setBlacklistForm(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Detailed reason for blacklisting..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Incident Date (if applicable)</label>
              <input
                type="date"
                className="form-input"
                value={blacklistForm.incident_date}
                onChange={(e) => setBlacklistForm(prev => ({ ...prev, incident_date: e.target.value }))}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowBlacklistForm(false)}
              >
                Cancel
              </button>
              <button 
                className="btn" 
                onClick={addToBlacklist}
                disabled={!blacklistForm.name || !blacklistForm.reason}
              >
                Add to Blacklist
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
