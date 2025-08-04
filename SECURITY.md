# Security Best Practices - Flavor Entertainers Vetting System

## Overview
This document outlines the security measures and best practices implemented in the Flavor Entertainers vetting system to ensure compliance with Western Australian laws and protect sensitive client data.

## 🔐 Data Protection & Privacy

### Personal Information Handling
- **ID Documents**: All uploaded ID documents are encrypted at rest using AES-256 encryption
- **Storage**: Sensitive documents stored in Supabase Storage with restricted access policies
- **Hashing**: Client identifying information is hashed (SHA-256) for duplicate detection without storing plaintext
- **Retention**: ID documents automatically expire after legal retention period (7 years for WA)

### Database Security
```sql
-- Row Level Security (RLS) enabled on all sensitive tables
ALTER TABLE vetting_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE blacklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE performer_dns_requests ENABLE ROW LEVEL SECURITY;

-- Example RLS policy: Users can only access their own data
CREATE POLICY "Users can view own data" ON vetting_applications
  FOR SELECT USING (client_id = auth.uid());
```

### Environment Variables
```bash
# Required environment variables for production
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key  # Server-side only
NEXTAUTH_SECRET=random_32_char_string
TWILIO_ACCOUNT_SID=your_twilio_sid              # For SMS notifications
TWILIO_AUTH_TOKEN=your_twilio_token             # For SMS notifications
CALLMEBOT_API_KEY=your_callmebot_key            # For WhatsApp notifications
```

## 🛡️ Access Control & Authentication

### User Roles & Permissions
```typescript
// Implemented user role system
interface UserRole {
  user_id: string;
  user_type: 'performer' | 'admin' | 'client';
  role: string;
  permissions: {
    read_vetting: boolean;
    approve_vetting: boolean;
    manage_blacklist: boolean;
    view_audit_logs: boolean;
  };
}
```

### Session Management
- **JWT Tokens**: Secure session tokens with 24-hour expiry
- **Session Tracking**: All user sessions logged with IP and device info
- **Automatic Logout**: Sessions expire after 30 minutes of inactivity
- **Multi-device Detection**: Alert users when account accessed from new device

### API Security
```typescript
// Example middleware for API route protection
export async function middleware(request: NextRequest) {
  const token = request.cookies.get('session-token')?.value;
  
  if (!token || !await verifyJWT(token)) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // Log access attempt
  await logAPIAccess(request);
  
  return NextResponse.next();
}
```

## 📊 Audit & Compliance

### Comprehensive Audit Logging
```sql
-- All sensitive actions logged automatically
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  user_id UUID,
  action TEXT NOT NULL,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Legal Compliance
- **Age Verification**: Mandatory ID upload and verification for all clients
- **Consent Tracking**: All consent timestamps logged with IP addresses
- **Data Retention**: Automated cleanup after legal retention periods
- **GDPR Rights**: Data export and deletion capabilities implemented

### Monitoring & Alerts
```typescript
// Security event monitoring
const SecurityEvents = {
  BLACKLIST_ATTEMPT: 'blacklisted_client_booking_attempt',
  MULTIPLE_FAILED_LOGIN: 'multiple_failed_login_attempts',
  SUSPICIOUS_ACTIVITY: 'suspicious_user_activity',
  DATA_BREACH_ATTEMPT: 'potential_data_breach',
  ADMIN_ACTION: 'sensitive_admin_action'
};

// Automatic alert system
async function triggerSecurityAlert(event: string, details: any) {
  await createVettingNotification(
    'security_alert',
    'urgent',
    'admin',
    'security-team-id',
    `Security Alert: ${event}`,
    JSON.stringify(details),
    ['email', 'whatsapp', 'sms']
  );
}
```

## 🚨 Incident Response

### Blacklist System
- **Automated Blocking**: Blacklisted clients automatically blocked from booking
- **Performer Safety**: DNS (Do Not Serve) request system for performer protection
- **Escalation**: High-risk entries automatically escalated to authorities
- **Legal Integration**: Direct integration with legal action tracking

### Emergency Procedures
1. **Data Breach Response**:
   - Immediate notification to admin team
   - Automatic user session termination
   - Evidence preservation in audit logs
   - Legal notification procedures

2. **Suspicious Activity**:
   - Account automatic suspension
   - Multi-factor authentication required
   - Admin review triggered
   - Client/performer notification

## 🔧 Technical Security Measures

### Input Validation & Sanitization
```typescript
// Example validation for client data
const ClientDataSchema = z.object({
  name: z.string().min(2).max(100).regex(/^[a-zA-Z\s\-']+$/),
  email: z.string().email().toLowerCase(),
  phone: z.string().regex(/^\+61[0-9]{9,10}$/),
  age: z.number().min(18).max(120)
});

// Sanitize all inputs
function sanitizeInput(input: string): string {
  return DOMPurify.sanitize(input.trim());
}
```

### File Upload Security
```typescript
// Secure file upload handling
const allowedMimeTypes = [
  'image/jpeg', 'image/png', 'image/webp', 'application/pdf'
];

const maxFileSize = 10 * 1024 * 1024; // 10MB

function validateUpload(file: File): boolean {
  return allowedMimeTypes.includes(file.type) && 
         file.size <= maxFileSize &&
         !containsMaliciousContent(file);
}
```

### Database Security
```sql
-- Prepared statements prevent SQL injection
-- RLS policies enforce data isolation
-- Encrypted connections (SSL/TLS) required
-- Regular security updates applied

-- Example secure query pattern
const { data, error } = await supabase
  .from('vetting_applications')
  .select('*')
  .eq('client_id', userId)  -- Parameterized query
  .single();
```

## 🌐 Network Security

### HTTPS Enforcement
- **SSL/TLS**: All communications encrypted with TLS 1.3
- **HSTS**: HTTP Strict Transport Security headers implemented
- **Certificate Pinning**: SSL certificate validation enforced

### Content Security Policy
```typescript
// CSP headers for XSS protection
const CSP = {
  'default-src': "'self'",
  'script-src': "'self' 'unsafe-inline'",
  'style-src': "'self' 'unsafe-inline'",
  'img-src': "'self' data: https:",
  'connect-src': "'self' https://api.supabase.io",
  'frame-ancestors': "'none'"
};
```

## 📱 Client-Side Security

### Age Gate Implementation
```typescript
// Secure age verification with session storage
export function AgeVerification() {
  const [ageVerified, setAgeVerified] = useState(false);

  useEffect(() => {
    const verified = sessionStorage.getItem('age_verified');
    if (verified === 'true') {
      setAgeVerified(true);
    }
  }, []);

  const verifyAge = () => {
    sessionStorage.setItem('age_verified', 'true');
    sessionStorage.setItem('verification_timestamp', Date.now().toString());
    setAgeVerified(true);
    
    // Log verification event
    logAuditEvent('age_verification', 'client_verified_age');
  };
}
```

### Form Security
- **CSRF Protection**: Anti-CSRF tokens on all forms
- **Rate Limiting**: Submission rate limits to prevent abuse
- **Client-Side Validation**: Input validation before submission
- **Sanitization**: All form data sanitized before processing

## 🔄 Regular Security Maintenance

### Automated Security Tasks
```typescript
// Daily security maintenance tasks
async function runDailySecurityTasks() {
  // Clean expired sessions
  await cleanExpiredSessions();
  
  // Process failed login attempts
  await reviewFailedLogins();
  
  // Check for suspicious patterns
  await analyzeSuspiciousActivity();
  
  // Update security metrics
  await updateSecurityDashboard();
  
  // Backup audit logs
  await backupAuditLogs();
}
```

### Security Updates
- **Dependency Updates**: Automated weekly dependency security scans
- **Vulnerability Monitoring**: Continuous monitoring for new CVEs
- **Patch Management**: Regular application of security patches
- **Security Reviews**: Quarterly comprehensive security audits

## 📋 Security Checklist

### Pre-Production Checklist
- [ ] All environment variables secured
- [ ] RLS policies tested and verified
- [ ] SSL/TLS certificates configured
- [ ] Audit logging enabled
- [ ] Rate limiting implemented
- [ ] Input validation comprehensive
- [ ] File upload restrictions enforced
- [ ] User role permissions tested
- [ ] Emergency procedures documented
- [ ] Backup and recovery tested

### Post-Production Monitoring
- [ ] Daily audit log reviews
- [ ] Weekly security metrics analysis
- [ ] Monthly penetration testing
- [ ] Quarterly security policy updates
- [ ] Annual compliance audits

## 🆘 Emergency Contacts

### Security Incident Response Team
- **Technical Lead**: [Your Contact]
- **Legal Compliance**: [Legal Contact]
- **System Administrator**: [Admin Contact]
- **External Security Consultant**: [Consultant Contact]

### Escalation Procedures
1. **Low Risk**: Internal team notification
2. **Medium Risk**: Management and legal team notification
3. **High Risk**: All stakeholders + authorities notification
4. **Critical**: Emergency response protocol activation

## 📚 Additional Resources

### Legal References
- Western Australia Adult Entertainment Laws
- Australian Privacy Principles (APP)
- GDPR Compliance Guidelines
- Cybersecurity Act 2018 (Australia)

### Technical Documentation
- Supabase Security Documentation
- Next.js Security Best Practices
- OWASP Top 10 Guidelines
- React Security Checklist

### Training Materials
- Staff Security Awareness Training
- Admin Portal Security Guide
- Performer Safety Guidelines
- Client Privacy Information

---

**Last Updated**: January 2025
**Review Schedule**: Quarterly
**Next Review**: April 2025

**Classification**: Internal Use Only
**Distribution**: Technical Team, Management, Legal