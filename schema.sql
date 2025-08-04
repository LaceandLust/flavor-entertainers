
-- Create the performers table
CREATE TABLE performers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  service TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  rate INTEGER NOT NULL,
  bio TEXT,
  image_url TEXT NOT NULL, -- Primary profile image
  photos TEXT[], -- Additional photos gallery
  rating DECIMAL(2,1) DEFAULT 5.0,
  category TEXT[], -- Service categories
  availability_status TEXT DEFAULT 'available', -- available, busy, offline
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  id_image_url TEXT,
  age_verified BOOLEAN DEFAULT false,
  id_verified BOOLEAN DEFAULT false,
  background_check_completed BOOLEAN DEFAULT false,
  verified BOOLEAN DEFAULT false,
  date_of_birth DATE, -- For age verification
  id_document_type TEXT, -- passport, license, etc.
  id_document_number TEXT, -- Encrypted ID number
  verification_date TIMESTAMP WITH TIME ZONE,
  terms_accepted BOOLEAN DEFAULT false,
  terms_accepted_date TIMESTAMP WITH TIME ZONE,
  privacy_policy_accepted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  performer_id UUID REFERENCES performers(id),
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  service TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected, completed, cancelled
  deposit_paid BOOLEAN NOT NULL DEFAULT false,
  deposit_receipt_url TEXT,
  total_amount INTEGER, -- Amount in cents
  duration_hours INTEGER DEFAULT 1,
  location_address TEXT,
  special_requests TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the services table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id TEXT UNIQUE NOT NULL, -- Used for code references
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL, -- waitressing, strip_show, specialty
  rate INTEGER NOT NULL, -- Price in dollars
  unit TEXT NOT NULL DEFAULT 'flat', -- hour or flat
  duration INTEGER, -- Duration in minutes for flat rate services
  min_duration INTEGER, -- Minimum duration in hours for hourly services
  notes TEXT,
  is_explicit BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create performer_services junction table for many-to-many relationship
CREATE TABLE performer_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  performer_id UUID REFERENCES performers(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE CASCADE,
  custom_rate INTEGER, -- Optional custom rate for this performer
  is_available BOOLEAN DEFAULT true,
  notes TEXT, -- Performer-specific notes for this service
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(performer_id, service_id)
);

-- Create indexes for better performance
CREATE INDEX idx_performers_status ON performers(status);
CREATE INDEX idx_performers_location ON performers(location);
CREATE INDEX idx_performers_rating ON performers(rating);
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_active ON services(is_active);
CREATE INDEX idx_performer_services_performer ON performer_services(performer_id);
CREATE INDEX idx_performer_services_service ON performer_services(service_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_event_date ON bookings(event_date);
CREATE INDEX idx_bookings_performer_id ON bookings(performer_id);
CREATE INDEX idx_bookings_client_id ON bookings(client_id);

-- Create a bucket for performer images
INSERT INTO storage.buckets (id, name, public) VALUES ('performer_images', 'performer_images', true);

-- Create a bucket for ID uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('id_uploads', 'id_uploads', false);

-- Create a bucket for deposit receipts
INSERT INTO storage.buckets (id, name, public) VALUES ('deposit_receipts', 'deposit_receipts', false);

-- Insert sample performers data
INSERT INTO performers (name, service, location, rate, bio, image_url, photos, rating, category) VALUES
('Sofia Charm', 'Adult Entertainment', 'Sydney, NSW', 300, 'Professional adult entertainer with 5+ years experience. Specializing in elegant companionship and entertainment services.', 'https://images.unsplash.com/photo-1494790108755-2616c33e8afc?w=400&h=500&fit=crop', ARRAY['https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=500&fit=crop'], 4.8, ARRAY['Adult Entertainment', 'Companionship']),

('Isabella Rose', 'Escort Services', 'Melbourne, VIC', 250, 'Elegant companion for special occasions. Experienced in providing sophisticated entertainment for discerning clients.', 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400&h=500&fit=crop', ARRAY['https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=500&fit=crop'], 4.9, ARRAY['Escort Services', 'Social Events']),

('Victoria Luna', 'Premium Entertainment', 'Brisbane, QLD', 350, 'Premium entertainment services for exclusive clientele. Known for professionalism and discretion.', 'https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?w=400&h=500&fit=crop', ARRAY['https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400&h=500&fit=crop'], 5.0, ARRAY['Premium Entertainment', 'VIP Services']),

('Aria Divine', 'Adult Entertainment', 'Perth, WA', 280, 'Sophisticated adult entertainment with a focus on creating memorable experiences for clients.', 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=500&fit=crop', ARRAY['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop'], 4.7, ARRAY['Adult Entertainment', 'Private Shows']),

('Celeste Star', 'Escort Services', 'Adelaide, SA', 320, 'Professional escort with excellent reviews. Specializes in dinner dates and social companionship.', 'https://images.unsplash.com/photo-1484328861630-cf73b7d34772?w=400&h=500&fit=crop', ARRAY['https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=400&h=500&fit=crop'], 4.8, ARRAY['Escort Services', 'Dinner Dates']),

('Luna Mystique', 'Entertainment', 'Gold Coast, QLD', 290, 'Captivating entertainment experiences with a mystical touch. Perfect for themed events and parties.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop', ARRAY['https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=500&fit=crop'], 4.9, ARRAY['Entertainment', 'Themed Events']);

-- Insert services data
INSERT INTO services (service_id, name, description, category, rate, unit, duration, min_duration, notes, is_explicit) VALUES
-- Waitressing Services
('lingerie_waitress', 'Lingerie Waitress', 'Elegant and flirty. Serves drinks in sexy lingerie.', 'waitressing', 110, 'hour', NULL, 1, 'Private events only', false),
('topless_waitress', 'Topless Waitress', 'Topless service for fun and cheeky vibes.', 'waitressing', 160, 'hour', NULL, 1, 'Private events only', false),
('nude_waitress', 'Nude Waitress', 'Bold full nude service. Great for wild private parties.', 'waitressing', 260, 'hour', NULL, 1, 'Private events only', false),

-- Strip Show Services
('hot_cream_show', 'Hot Cream Show', 'Flirty strip ending with whipped cream play.', 'strip_show', 380, 'flat', 10, NULL, 'Includes cream + strip', false),
('pearl_show', 'Pearl Show', 'G-string strip with classic pearl finish.', 'strip_show', 500, 'flat', 15, NULL, '', false),
('toy_show', 'Toy Show', 'Full nude strip with toy performance.', 'strip_show', 550, 'flat', 15, NULL, '', true),
('pearls_vibe_cream', 'Pearls, Vibe + Cream', 'All-in-one show with cream, pearls, and toy play.', 'strip_show', 650, 'flat', 20, NULL, '', true),
('works_fruit', 'Works + Fruit', 'Full XXX combo show with fruit play.', 'strip_show', 700, 'flat', 20, NULL, 'Includes fruit and toy use', true),
('greek_show', 'Greek Show', 'Explicit 40-minute show including Greek (anal). High-intensity, premium performance.', 'strip_show', 900, 'flat', 40, NULL, 'Performer consent required. Must be booked in advance.', true),

-- Specialty Services
('dom_show', 'Dom Show', 'Dominatrix-style performance with verbal degradation.', 'specialty', 600, 'flat', 15, NULL, 'Props must be confirmed in advance', true),
('bdsm_duo', 'BDSM Duo', 'Two-performer BDSM performance with themed gear.', 'specialty', 800, 'flat', 20, NULL, 'Subject to performer availability', true);

-- Create compliance audit table
CREATE TABLE compliance_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_type TEXT NOT NULL, -- age_verification, id_check, background_check, etc.
  entity_type TEXT NOT NULL, -- client, performer, booking
  entity_id UUID NOT NULL,
  status TEXT NOT NULL, -- passed, failed, pending
  audit_data JSONB, -- Store verification details
  auditor_id TEXT, -- System or human auditor
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create security logs table
CREATE TABLE security_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL, -- login, failed_login, booking, verification, etc.
  user_id UUID,
  ip_address INET,
  user_agent TEXT,
  event_data JSONB,
  risk_level TEXT DEFAULT 'low', -- low, medium, high, critical
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add compliance indexes
CREATE INDEX idx_compliance_audits_entity ON compliance_audits(entity_type, entity_id);
CREATE INDEX idx_compliance_audits_status ON compliance_audits(status);
CREATE INDEX idx_security_logs_event_type ON security_logs(event_type);
CREATE INDEX idx_security_logs_risk_level ON security_logs(risk_level);
CREATE INDEX idx_security_logs_created_at ON security_logs(created_at);
CREATE INDEX idx_clients_verified ON clients(verified);
CREATE INDEX idx_clients_age_verified ON clients(age_verified);
