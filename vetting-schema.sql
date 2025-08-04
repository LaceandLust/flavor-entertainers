-- ============================================================================
-- FLAVOR ENTERTAINERS - LEGALLY COMPLIANT VETTING SYSTEM SCHEMA
-- Western Australia Adult Entertainment Booking & Vetting System
-- ============================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- CORE TABLES (Enhanced from existing schema)
-- ============================================================================

-- Enhanced performers table (building on existing)
ALTER TABLE performers ADD COLUMN IF NOT EXISTS 
  available_now BOOLEAN DEFAULT false,
  weekly_availability JSONB DEFAULT '{}', -- {"monday": {"start": "09:00", "end": "17:00", "available": true}, ...}
  whatsapp_number TEXT,
  emergency_contact TEXT,
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  vetting_alerts_enabled BOOLEAN DEFAULT true,
  performer_status TEXT DEFAULT 'active' CHECK (performer_status IN ('active', 'inactive', 'suspended'));

-- Enhanced clients table (building on existing)
ALTER TABLE clients ADD COLUMN IF NOT EXISTS
  client_status TEXT DEFAULT 'pending' CHECK (client_status IN ('pending', 'approved', 'declined', 'blacklisted')),
  approval_expiry DATE,
  whatsapp_number TEXT,
  last_booking_date TIMESTAMP WITH TIME ZONE,
  total_bookings INTEGER DEFAULT 0,
  risk_level TEXT DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  encrypted_id_hash TEXT, -- For ID verification without storing actual ID
  vetting_notes TEXT;

-- ============================================================================
-- VETTING SYSTEM TABLES
-- ============================================================================

-- Vetting applications table
CREATE TABLE vetting_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  application_type TEXT NOT NULL DEFAULT 'new_client', -- new_client, renewal, update
  
  -- Client submitted data
  submitted_name TEXT NOT NULL,
  submitted_email TEXT NOT NULL,
  submitted_phone TEXT NOT NULL,
  submitted_address TEXT,
  date_of_birth DATE,
  
  -- ID verification
  id_document_type TEXT NOT NULL, -- drivers_license, passport, proof_of_age
  id_document_url TEXT NOT NULL, -- Encrypted storage URL
  id_document_hash TEXT NOT NULL, -- For duplicate detection
  
  -- Booking details that triggered vetting
  performer_id UUID REFERENCES performers(id),
  service_requested TEXT,
  event_date TIMESTAMP WITH TIME ZONE,
  event_address TEXT,
  
  -- Payment verification
  payment_type TEXT, -- payid, stripe, bank_transfer
  payment_receipt_url TEXT,
  payment_verified BOOLEAN DEFAULT false,
  
  -- Vetting status and workflow
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'declined', 'expired')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_admin_id UUID,
  
  -- Decision tracking
  decision_made_by UUID,
  decision_date TIMESTAMP WITH TIME ZONE,
  decision_reason TEXT,
  approval_expiry_date DATE,
  admin_notes TEXT,
  
  -- Security and compliance
  submission_ip INET NOT NULL,
  submission_user_agent TEXT,
  age_verified BOOLEAN DEFAULT false,
  terms_accepted BOOLEAN DEFAULT false,
  terms_accepted_date TIMESTAMP WITH TIME ZONE,
  
  -- Automated flags
  duplicate_detected BOOLEAN DEFAULT false,
  blacklist_match BOOLEAN DEFAULT false,
  risk_flags JSONB DEFAULT '[]', -- Array of risk indicators
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approved clients registry
CREATE TABLE approved_clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  vetting_application_id UUID REFERENCES vetting_applications(id),
  
  approval_level TEXT NOT NULL DEFAULT 'standard' CHECK (approval_level IN ('basic', 'standard', 'premium', 'vip')),
  approved_by UUID NOT NULL,
  approved_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expiry_date DATE NOT NULL,
  
  -- Restrictions and permissions
  service_restrictions TEXT[], -- Services client is NOT approved for
  performer_restrictions UUID[], -- Performers client cannot book
  location_restrictions TEXT[], -- Areas client cannot book in
  time_restrictions JSONB, -- Time-based restrictions
  
  -- Compliance tracking
  background_check_completed BOOLEAN DEFAULT false,
  reference_check_completed BOOLEAN DEFAULT false,
  compliance_notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(client_id, vetting_application_id)
);

-- Blacklist and Do Not Serve registry
CREATE TABLE blacklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Identifying information
  name TEXT,
  email TEXT,
  phone TEXT,
  id_document_hash TEXT, -- For matching without storing actual ID
  
  -- Blacklist details
  blacklist_type TEXT NOT NULL CHECK (blacklist_type IN ('do_not_serve', 'high_risk', 'banned', 'legal_issue')),
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  
  -- Reason and details
  reason TEXT NOT NULL,
  incident_date DATE,
  reported_by UUID, -- Performer or admin who reported
  supporting_evidence TEXT[], -- URLs to evidence files
  
  -- Legal and compliance
  legal_action_pending BOOLEAN DEFAULT false,
  police_report_filed BOOLEAN DEFAULT false,
  court_order BOOLEAN DEFAULT false,
  
  -- Workflow
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'under_review', 'expired', 'lifted')),
  reviewed_by UUID,
  review_date TIMESTAMP WITH TIME ZONE,
  expiry_date DATE, -- When blacklist expires (if applicable)
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performer do-not-serve requests
CREATE TABLE performer_dns_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  performer_id UUID REFERENCES performers(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id),
  
  -- Request details
  request_type TEXT NOT NULL CHECK (request_type IN ('do_not_serve', 'high_risk', 'uncomfortable')),
  reason TEXT NOT NULL,
  incident_date DATE,
  booking_id UUID REFERENCES bookings(id), -- If related to specific booking
  
  -- Evidence and details
  evidence_urls TEXT[],
  witness_statements TEXT,
  police_report BOOLEAN DEFAULT false,
  
  -- Workflow
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'escalated')),
  admin_reviewed BOOLEAN DEFAULT false,
  admin_notes TEXT,
  reviewed_by UUID,
  review_date TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comprehensive audit logging
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Event details
  event_type TEXT NOT NULL, -- vetting_submitted, client_approved, booking_created, etc.
  entity_type TEXT NOT NULL, -- client, performer, booking, vetting_application
  entity_id UUID NOT NULL,
  
  -- User and session
  user_id UUID,
  user_type TEXT, -- client, performer, admin, system
  session_id TEXT,
  
  -- Action details
  action TEXT NOT NULL,
  old_values JSONB,
  new_values JSONB,
  
  -- Security and compliance
  ip_address INET,
  user_agent TEXT,
  risk_level TEXT DEFAULT 'low',
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications and alerts
CREATE TABLE system_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Notification details
  notification_type TEXT NOT NULL, -- vetting_alert, booking_alert, dns_alert, compliance_alert
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  
  -- Recipients
  recipient_type TEXT NOT NULL, -- admin, performer, client
  recipient_id UUID,
  
  -- Content
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT,
  
  -- Delivery
  delivery_method TEXT[] DEFAULT ARRAY['email'], -- email, whatsapp, sms, push
  delivered BOOLEAN DEFAULT false,
  delivery_attempts INTEGER DEFAULT 0,
  last_delivery_attempt TIMESTAMP WITH TIME ZONE,
  
  -- Workflow
  read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  actioned BOOLEAN DEFAULT false,
  actioned_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- ============================================================================
-- SECURITY AND COMPLIANCE TABLES
-- ============================================================================

-- User roles and permissions
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  user_type TEXT NOT NULL CHECK (user_type IN ('performer', 'admin', 'client')),
  role TEXT NOT NULL,
  permissions JSONB DEFAULT '{}',
  granted_by UUID,
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  active BOOLEAN DEFAULT true
);

-- Session tracking for security
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  user_type TEXT NOT NULL,
  session_token TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  location_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  active BOOLEAN DEFAULT true
);

-- ============================================================================
-- STORAGE BUCKETS (Enhanced)
-- ============================================================================

-- Create additional storage buckets for vetting system
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES 
('vetting_documents', 'vetting_documents', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]),
('payment_receipts', 'payment_receipts', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]),
('evidence_files', 'evidence_files', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4']::text[]);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Vetting applications indexes
CREATE INDEX idx_vetting_applications_status ON vetting_applications(status);
CREATE INDEX idx_vetting_applications_client_id ON vetting_applications(client_id);
CREATE INDEX idx_vetting_applications_created_at ON vetting_applications(created_at);
CREATE INDEX idx_vetting_applications_priority ON vetting_applications(priority);
CREATE INDEX idx_vetting_applications_blacklist ON vetting_applications(blacklist_match);

-- Approved clients indexes
CREATE INDEX idx_approved_clients_client_id ON approved_clients(client_id);
CREATE INDEX idx_approved_clients_expiry ON approved_clients(expiry_date);
CREATE INDEX idx_approved_clients_approved_by ON approved_clients(approved_by);

-- Blacklist indexes
CREATE INDEX idx_blacklist_email ON blacklist(email);
CREATE INDEX idx_blacklist_phone ON blacklist(phone);
CREATE INDEX idx_blacklist_status ON blacklist(status);
CREATE INDEX idx_blacklist_type ON blacklist(blacklist_type);
CREATE INDEX idx_blacklist_id_hash ON blacklist(id_document_hash);

-- Audit log indexes
CREATE INDEX idx_audit_log_event_type ON audit_log(event_type);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);

-- Notification indexes
CREATE INDEX idx_notifications_recipient ON system_notifications(recipient_type, recipient_id);
CREATE INDEX idx_notifications_delivered ON system_notifications(delivered);
CREATE INDEX idx_notifications_priority ON system_notifications(priority);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all sensitive tables
ALTER TABLE vetting_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE approved_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE blacklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE performer_dns_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- Performers can only see their own data
CREATE POLICY "Performers can view own vetting alerts" ON vetting_applications
  FOR SELECT USING (
    performer_id = (SELECT id FROM performers WHERE id = auth.uid())
  );

CREATE POLICY "Performers can view own DNS requests" ON performer_dns_requests
  FOR ALL USING (
    performer_id = (SELECT id FROM performers WHERE id = auth.uid())
  );

-- Admins can see everything
CREATE POLICY "Admins can view all vetting data" ON vetting_applications
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin' AND active = true)
  );

-- Clients can only see their own applications
CREATE POLICY "Clients can view own applications" ON vetting_applications
  FOR SELECT USING (
    client_id = (SELECT id FROM clients WHERE id = auth.uid())
  );

-- ============================================================================
-- TRIGGERS AND FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_vetting_applications_updated_at 
  BEFORE UPDATE ON vetting_applications 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approved_clients_updated_at 
  BEFORE UPDATE ON approved_clients 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_blacklist_updated_at 
  BEFORE UPDATE ON blacklist 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION create_audit_log_entry()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_log (
    event_type,
    entity_type,
    entity_id,
    user_id,
    action,
    old_values,
    new_values,
    ip_address
  ) VALUES (
    TG_TABLE_NAME || '_' || TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    auth.uid(),
    TG_OP,
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(OLD) END,
    CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END,
    inet_client_addr()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply audit triggers to sensitive tables
CREATE TRIGGER audit_vetting_applications 
  AFTER INSERT OR UPDATE OR DELETE ON vetting_applications
  FOR EACH ROW EXECUTE FUNCTION create_audit_log_entry();

CREATE TRIGGER audit_approved_clients 
  AFTER INSERT OR UPDATE OR DELETE ON approved_clients
  FOR EACH ROW EXECUTE FUNCTION create_audit_log_entry();

CREATE TRIGGER audit_blacklist 
  AFTER INSERT OR UPDATE OR DELETE ON blacklist
  FOR EACH ROW EXECUTE FUNCTION create_audit_log_entry();

-- Function to check blacklist on vetting submission
CREATE OR REPLACE FUNCTION check_blacklist_on_vetting()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if client is blacklisted
  IF EXISTS (
    SELECT 1 FROM blacklist 
    WHERE (email = NEW.submitted_email OR phone = NEW.submitted_phone)
    AND status = 'active'
  ) THEN
    NEW.blacklist_match = true;
    NEW.status = 'declined';
    NEW.decision_reason = 'Client appears on blacklist registry';
    
    -- Create notification for admin
    INSERT INTO system_notifications (
      notification_type, priority, recipient_type, title, message
    ) VALUES (
      'blacklist_alert', 'high', 'admin',
      'Blacklisted Client Attempted Booking',
      'A blacklisted client (' || NEW.submitted_email || ') attempted to submit a vetting application.'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply blacklist check trigger
CREATE TRIGGER check_blacklist_before_vetting 
  BEFORE INSERT ON vetting_applications
  FOR EACH ROW EXECUTE FUNCTION check_blacklist_on_vetting();

-- ============================================================================
-- DEMO DATA FOR TESTING
-- ============================================================================

-- Insert demo vetting applications for testing
INSERT INTO vetting_applications (
  client_id, submitted_name, submitted_email, submitted_phone, 
  id_document_type, id_document_url, id_document_hash,
  performer_id, service_requested, submission_ip, age_verified, terms_accepted
) VALUES 
(
  (SELECT id FROM clients LIMIT 1),
  'John Test Client', 'john@example.com', '+61400000001',
  'drivers_license', 'https://example.com/demo-id.jpg', 'demo_hash_001',
  (SELECT id FROM performers LIMIT 1),
  'Lingerie Waitress', '192.168.1.100'::inet, true, true
),
(
  (SELECT id FROM clients LIMIT 1),
  'Jane Test Client', 'jane@example.com', '+61400000002',  
  'passport', 'https://example.com/demo-id-2.jpg', 'demo_hash_002',
  (SELECT id FROM performers LIMIT 1),
  'Pearl Show', '192.168.1.101'::inet, true, true
);

-- Insert demo blacklist entries
INSERT INTO blacklist (
  name, email, phone, blacklist_type, severity, reason, status
) VALUES 
(
  'Banned User', 'banned@example.com', '+61400000999',
  'banned', 'high', 'Inappropriate behavior and harassment of performers', 'active'
),
(
  'High Risk Client', 'risk@example.com', '+61400000998',
  'high_risk', 'medium', 'Multiple no-shows and payment issues', 'active'
);

-- ============================================================================
-- UTILITY VIEWS FOR EASY QUERYING
-- ============================================================================

-- View for pending vetting applications with client details
CREATE VIEW pending_vetting_queue AS
SELECT 
  va.*,
  c.name as client_name,
  c.email as client_email,
  p.name as performer_name,
  s.name as service_name
FROM vetting_applications va
LEFT JOIN clients c ON va.client_id = c.id
LEFT JOIN performers p ON va.performer_id = p.id
LEFT JOIN services s ON s.service_id = va.service_requested
WHERE va.status = 'pending'
ORDER BY va.created_at ASC;

-- View for active blacklist with details
CREATE VIEW active_blacklist AS
SELECT 
  b.*,
  COUNT(va.id) as attempted_applications
FROM blacklist b
LEFT JOIN vetting_applications va ON (va.submitted_email = b.email OR va.submitted_phone = b.phone)
WHERE b.status = 'active'
GROUP BY b.id
ORDER BY b.severity DESC, b.created_at DESC;

-- View for performer availability with DNS alerts
CREATE VIEW performer_dashboard_view AS
SELECT 
  p.*,
  COUNT(pdr.id) as active_dns_requests,
  COUNT(CASE WHEN pdr.status = 'pending' THEN 1 END) as pending_dns_requests
FROM performers p
LEFT JOIN performer_dns_requests pdr ON p.id = pdr.performer_id AND pdr.status IN ('pending', 'approved')
GROUP BY p.id;

COMMENT ON SCHEMA public IS 'Flavor Entertainers - Legally Compliant Vetting System for Western Australia Adult Entertainment';