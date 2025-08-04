const ComplianceNotice = () => {
  return (
    <div style={{ 
      background: 'linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '2rem',
      margin: '2rem 0'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
        <span style={{ fontSize: '2rem', marginRight: '1rem' }}>🛡️</span>
        <h3 style={{ color: 'var(--primary)', margin: 0 }}>Security & Compliance</h3>
      </div>
      
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1rem' }}>
            🔒 Data Protection & Privacy
          </h4>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', paddingLeft: '1.2rem' }}>
            <li>All personal data encrypted with industry-standard AES-256 encryption</li>
            <li>Strict GDPR and privacy law compliance</li>
            <li>No data sharing with third parties without explicit consent</li>
            <li>Secure payment processing via certified PCI DSS providers</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1rem' }}>
            ✅ Identity Verification Requirements
          </h4>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', paddingLeft: '1.2rem' }}>
            <li>Government-issued photo ID required for all bookings</li>
            <li>Age verification mandatory (18+ only)</li>
            <li>Background checks completed for enhanced safety</li>
            <li>Real-time identity validation system</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1rem' }}>
            🏛️ Legal Compliance
          </h4>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', paddingLeft: '1.2rem' }}>
            <li>Operating in full compliance with local and federal laws</li>
            <li>All entertainers are independent contractors (18+)</li>
            <li>Anti-money laundering (AML) procedures in place</li>
            <li>Regular compliance audits and legal reviews</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1rem' }}>
            🚨 Safety & Security Measures
          </h4>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', paddingLeft: '1.2rem' }}>
            <li>24/7 safety monitoring and emergency response</li>
            <li>Secure communication channels for all interactions</li>
            <li>Anonymous reporting system for safety concerns</li>
            <li>Zero tolerance policy for harassment or illegal activities</li>
          </ul>
        </div>
      </div>

      <div style={{
        background: 'rgba(249, 115, 22, 0.1)',
        border: '1px solid rgba(249, 115, 22, 0.3)',
        borderRadius: '8px',
        padding: '1rem',
        marginTop: '1.5rem'
      }}>
        <p style={{ 
          color: 'var(--text-secondary)', 
          fontSize: '0.9rem', 
          margin: 0,
          textAlign: 'center'
        }}>
          <strong style={{ color: 'var(--primary)' }}>Important:</strong> This platform facilitates legal adult entertainment services only. 
          All users must comply with applicable laws and our Terms of Service.
        </p>
      </div>
    </div>
  );
};

export default ComplianceNotice;