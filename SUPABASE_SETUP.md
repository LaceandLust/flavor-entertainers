# Supabase Database Setup Instructions

## Quick Setup for Real Data

### 1. Access Supabase Dashboard
1. Go to [supabase.com](https://supabase.com)
2. Sign in to your account
3. Open your `flavor-entertainers` project

### 2. Run Database Schema
1. Go to the **SQL Editor** in your Supabase dashboard
2. Copy and paste the entire contents of `schema.sql` file
3. Click **Run** to execute the SQL commands

This will:
- Create optimized tables with proper image URL fields
- Add performance indexes
- Insert sample data with real images
- Set up storage buckets for file uploads

### 3. Enable Row Level Security (Optional but Recommended)
```sql
-- Enable RLS on all tables
ALTER TABLE performers ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Allow public read access to performers
CREATE POLICY "Public performers read" ON performers FOR SELECT USING (true);

-- Allow authenticated users to read their own bookings
CREATE POLICY "Users can view own bookings" ON bookings FOR SELECT USING (auth.uid()::text = client_id::text);
```

### 4. Verify Data
Run this query to check that performers were inserted:
```sql
SELECT name, service, location, rate, rating, image_url FROM performers LIMIT 6;
```

You should see 6 performers with real Unsplash images.

### 5. Test API Connection
The app will automatically use real data from Supabase when available, falling back to demo data if connection fails.

## Database Schema Overview

### Performers Table
- `id`: UUID primary key
- `name`: Performer name
- `service`: Primary service category
- `location`: City, State
- `rate`: Hourly rate in dollars
- `bio`: Description
- `image_url`: Primary profile image (required)
- `photos`: Array of additional photos
- `rating`: Rating from 1.0 to 5.0
- `category`: Array of service categories
- `availability_status`: available, busy, offline
- `status`: General status
- Timestamps for created_at and updated_at

### Enhanced Features
- Performance indexes on frequently queried fields
- Storage buckets for file uploads
- Proper data types and constraints
- Sample data with professional placeholder images

The new schema supports:
- Real image hosting via Unsplash
- Multiple service categories
- Availability status tracking
- Performance optimization
- Proper data relationships

## Your Live Site
🎯 **Production URL:** https://flavor-entertainers.vercel.app
📋 **Services Page:** https://flavor-entertainers.vercel.app/services

The site is now live with the new Flavor Entertainers design framework featuring:
- 🍑 Peach emoji branding
- Orange (#f97316) color scheme  
- Professional card layouts
- Responsive grid system
- Status indicators for performers
- Real image integration ready
- **Complete services catalog with pricing**
- **🔞 Age verification gate (18+ only)**
- **🛡️ Full compliance and security framework**

## Services Catalog Features
The new services system includes:

### Service Categories:
1. **Waitressing Services** ($110-$260/hour)
   - Lingerie Waitress
   - Topless Waitress  
   - Nude Waitress

2. **Strip Shows** ($380-$900 flat rate)
   - Hot Cream Show
   - Pearl Show
   - Toy Show
   - Pearls, Vibe + Cream
   - Works + Fruit
   - Greek Show

3. **Specialty Services** ($600-$800 flat rate)
   - Dom Show
   - BDSM Duo

### Database Features:
- Dedicated services table with pricing
- Performer-service relationships
- Custom rates per performer
- Service availability tracking
- Age restrictions and notes

## 🛡️ Compliance & Security Features

### Age Verification System:
- **Mandatory 18+ verification** before site access
- Session-based verification (lasts for browser session)
- Legal compliance notice and terms acceptance
- Automatic redirect for underage users

### Security & Compliance Framework:
- **🔒 Data Protection**: AES-256 encryption, GDPR compliance
- **✅ Identity Verification**: Government ID required, background checks
- **🏛️ Legal Compliance**: AML procedures, regular audits
- **🚨 Safety Measures**: 24/7 monitoring, emergency response

### Database Compliance Tables:
- **Enhanced client verification** (age, ID, background checks)
- **Compliance audit tracking** with full audit trails
- **Security event logging** with risk assessment
- **Terms acceptance tracking** with timestamps

### Legal Protections:
- Zero tolerance harassment policy
- Professional conduct requirements
- Privacy policy compliance
- Anti-money laundering (AML) procedures

## Next Steps
1. Run the schema.sql in Supabase (includes services + compliance data)
2. Verify the performers, services, and compliance tables loaded
3. Test the live site with age gate and compliance features
4. Configure compliance monitoring and reporting
5. Link performers to their available services
6. Set up automated compliance auditing