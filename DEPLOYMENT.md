# 🚀 Deployment Guide - Flavor Entertainers Vetting System

## Overview
This guide will walk you through deploying the complete legally compliant booking and vetting system for your Western Australia adult entertainment agency.

## 📋 Pre-Deployment Checklist

### ✅ Your Current Credentials
- **PayID**: annaivky@gmail.com ✓
- **Bank BSB**: 06 2692 ✓
- **Account Number**: 47062803 ✓
- **Twilio Account SID**: [Configured in environment] ✓
- **Twilio Auth Token**: [Configured in environment] ✓
- **Twilio Phone**: [Configured in environment] ✓

### 🔑 Still Need to Obtain
- [ ] Supabase project credentials
- [ ] NextAuth secret key
- [ ] CallMeBot API key (for WhatsApp)
- [ ] Resend API key (for emails)
- [ ] Domain name and SSL certificate

## 🗄️ Database Setup (Supabase)

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create new project: "flavor-entertainers-vetting"
3. Choose region: "Southeast Asia (Singapore)" (closest to Australia)
4. Note down your project URL and anon key

### 2. Run Database Schema
```sql
-- Copy and paste the entire vetting-schema.sql file into Supabase SQL Editor
-- This creates all 14 tables, RLS policies, triggers, and sample data
```

### 3. Configure Storage Buckets
```sql
-- Storage buckets are created automatically by the schema
-- Verify these buckets exist in Supabase Storage:
-- - performer_images
-- - vetting_documents  
-- - payment_receipts
-- - evidence_files
```

### 4. Set Up Row Level Security
All RLS policies are automatically created by the schema. Verify:
- Users can only access their own data
- Admins have full access
- Performers can manage their DNS requests
- Audit logs are protected

## 🌐 Application Deployment (Vercel)

### 1. Environment Variables
Create these environment variables in Vercel:

```bash
# Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Authentication  
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=32_character_random_string

# Your Business Details
NEXT_PUBLIC_BUSINESS_PAYID=annaivky@gmail.com
NEXT_PUBLIC_BUSINESS_BSB=06 2692
NEXT_PUBLIC_BUSINESS_ACCOUNT=47062803
NEXT_PUBLIC_BUSINESS_NAME=Flavor Entertainers

# Your Twilio SMS Setup
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# WhatsApp (Get from CallMeBot)
CALLMEBOT_API_KEY=your_callmebot_key

# Email (Get from Resend)
RESEND_API_KEY=your_resend_key
FROM_EMAIL=noreply@your-domain.com

# Security
NOTIFICATION_API_KEY=generate_secure_32_char_key
ENCRYPTION_KEY=generate_32_byte_encryption_key

# Settings
MAX_ID_DOCUMENT_SIZE=10485760
MAX_RECEIPT_SIZE=5242880
MINIMUM_AGE=18
NODE_ENV=production
```

### 2. Deploy to Vercel
```bash
# Option 1: Deploy via GitHub
1. Push code to GitHub repository
2. Connect Vercel to your GitHub repo
3. Add environment variables in Vercel dashboard
4. Deploy automatically

# Option 2: Deploy via Vercel CLI
npm install -g vercel
vercel --prod
```

## 📱 SMS/WhatsApp Setup

### 1. Twilio Configuration (Already Done ✅)
Your Twilio account is ready:
- **Account SID**: [Configured in environment variables]
- **Phone Number**: [Configured in environment variables]
- **Status**: Active and ready for Australian SMS

Test your SMS setup using the SMS Test Panel component.

### 2. CallMeBot WhatsApp Setup
1. Add +34 644 67 47 47 to your WhatsApp contacts
2. Send message: "I allow callmebot to send me messages"
3. Get your API key from the response
4. Add API key to environment variables

### 3. Email Setup (Resend)
1. Sign up at [resend.com](https://resend.com)
2. Verify your domain (or use resend's domain)
3. Generate API key
4. Add to environment variables

## 🔐 Security Configuration

### 1. Generate Security Keys
```bash
# NextAuth Secret (32 characters)
openssl rand -base64 32

# Notification API Key (32 characters)  
openssl rand -base64 32

# Encryption Key (32 bytes)
openssl rand -base64 32
```

### 2. Domain and SSL
- Purchase domain: `flavorentertainers.com.au`
- Configure DNS to point to Vercel
- SSL certificate automatically provided by Vercel

### 3. Security Headers
The app automatically includes:
- Content Security Policy (CSP)
- HTTPS enforcement
- HSTS headers
- XSS protection

## 🔄 Automated Tasks Setup

### 1. Notification Processing
Set up a cron job to process notifications:

```bash
# Add to Vercel cron jobs or use GitHub Actions
# Call: POST /api/notifications/process
# Frequency: Every 5 minutes
```

### 2. Database Maintenance
```sql
-- Schedule these to run weekly
SELECT cleanup_expired_sessions();
SELECT cleanup_old_audit_logs();  
SELECT process_expired_approvals();
```

## 🧪 Testing & Validation

### 1. SMS Testing
1. Go to `/admin` (after deploying)
2. Use SMS Test Panel component
3. Test all notification types
4. Verify Australian number formatting

### 2. Payment Testing
1. Create test booking
2. Verify PayID details display correctly
3. Test file upload functionality
4. Check payment receipt handling

### 3. Vetting Workflow
1. Submit test vetting application
2. Upload ID document
3. Check blacklist functionality
4. Test admin approval process
5. Verify notifications sent

### 4. Security Testing
- Test age gate functionality
- Verify RLS policies work
- Check audit logging
- Test blacklist blocking
- Validate file upload restrictions

## 📊 Monitoring & Analytics

### 1. Supabase Dashboard
Monitor:
- Database performance
- Storage usage
- API requests
- Error logs

### 2. Vercel Analytics
Track:
- Page views
- Performance metrics
- Error rates
- Function invocations

### 3. Twilio Console
Monitor:
- SMS delivery rates
- Message costs
- Failed deliveries
- Account balance

## 🚨 Post-Deployment Actions

### 1. Legal Compliance Check
- [ ] Age verification working
- [ ] ID document encryption active
- [ ] Audit logging functional
- [ ] Data retention policies set
- [ ] Privacy policy updated

### 2. Staff Training
- [ ] Train admin staff on vetting system
- [ ] Test emergency procedures
- [ ] Verify notification systems
- [ ] Practice blacklist management

### 3. Backup & Recovery
- [ ] Database backups configured
- [ ] File storage backups enabled
- [ ] Recovery procedures tested
- [ ] Emergency contacts updated

## 💰 Cost Estimates (Monthly)

### Infrastructure
- **Supabase Pro**: $25/month (includes database, storage, auth)
- **Vercel Pro**: $20/month (includes functions, bandwidth)
- **Domain**: $2/month (.com.au domain)

### Communications  
- **Twilio SMS**: ~$0.075 per SMS to AU numbers
- **Resend Email**: Free tier (3,000 emails/month)
- **CallMeBot WhatsApp**: Free (rate limited)

### Estimated Total
- **Base Infrastructure**: ~$47/month
- **Variable Costs**: $20-100/month (depending on SMS volume)
- **Total**: $67-147/month

## 🔧 Maintenance Schedule

### Daily
- [ ] Check notification queue
- [ ] Review new vetting applications
- [ ] Monitor system alerts

### Weekly  
- [ ] Review audit logs
- [ ] Update blacklist entries
- [ ] Check system performance
- [ ] Backup verification

### Monthly
- [ ] Security audit
- [ ] Update dependencies
- [ ] Review compliance metrics
- [ ] Financial reconciliation

### Quarterly
- [ ] Full security review
- [ ] Legal compliance audit
- [ ] Staff training updates
- [ ] System optimization

## 📞 Support & Troubleshooting

### Technical Issues
- **Database**: Check Supabase status page
- **SMS**: Verify Twilio account balance
- **Deployment**: Check Vercel function logs
- **Performance**: Review Next.js performance metrics

### Emergency Contacts
- **Technical Lead**: [Your Contact]
- **Legal Compliance**: [Legal Team]
- **System Admin**: [Admin Contact]

### Common Issues & Solutions

#### SMS Not Sending
1. Check Twilio account balance
2. Verify phone number format
3. Check rate limits
4. Review message content restrictions

#### File Upload Failing
1. Check file size limits
2. Verify file type restrictions
3. Review storage permissions
4. Check Supabase storage quotas

#### Vetting Process Stuck
1. Check RLS policies
2. Verify admin permissions
3. Review notification delivery
4. Check blacklist triggers

## 🎯 Go-Live Checklist

### Pre-Launch (24 hours before)
- [ ] Final security audit completed
- [ ] All environment variables configured
- [ ] SMS/email notifications tested
- [ ] Payment instructions verified
- [ ] Staff training completed
- [ ] Backup systems confirmed
- [ ] Legal review signed off

### Launch Day
- [ ] Switch DNS to production
- [ ] Monitor error rates
- [ ] Test critical user flows
- [ ] Verify notification delivery
- [ ] Check payment processing
- [ ] Monitor system performance

### Post-Launch (24 hours after)
- [ ] Review system metrics
- [ ] Check user feedback
- [ ] Verify data integrity
- [ ] Monitor costs and usage
- [ ] Update documentation
- [ ] Plan next improvements

---

## 🎉 Ready for Production!

Your Flavor Entertainers vetting system is now ready for deployment with:

✅ **Complete Database Schema** - 14 tables with full relationships
✅ **Payment Integration** - Your PayID and bank details configured  
✅ **SMS Notifications** - Twilio integration with your number
✅ **Legal Compliance** - Western Australia law compliance
✅ **Security Framework** - Comprehensive audit and protection
✅ **Admin Tools** - Complete vetting and management system

**Next Step**: Set up your Supabase project and deploy to Vercel!

---

**Last Updated**: January 2025
**Version**: 1.0 (Production Ready)
**Support**: Technical team available for deployment assistance