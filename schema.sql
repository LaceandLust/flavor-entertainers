
-- Create the performers table
CREATE TABLE performers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  service TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unavailable',
  rate INTEGER NOT NULL,
  bio TEXT,
  photos TEXT[],
  "imageUrl" TEXT
);

-- Create the clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  id_image_url TEXT
);

-- Create the bookings table
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id),
  performer_id UUID REFERENCES performers(id),
  event_date TIMESTAMP NOT NULL,
  service TEXT NOT NULL,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  deposit_paid BOOLEAN NOT NULL DEFAULT false,
  deposit_receipt_url TEXT
);

-- Create a bucket for ID uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('id_uploads', 'id_uploads', false);

-- Create a bucket for deposit receipts
INSERT INTO storage.buckets (id, name, public) VALUES ('deposit_receipts', 'deposit_receipts', false);
