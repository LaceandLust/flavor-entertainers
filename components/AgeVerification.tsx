"use client";
import { useState, useEffect } from 'react';

interface AgeVerificationProps {
  onVerified: () => void;
}

const AgeVerification = ({ onVerified }: AgeVerificationProps) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Check if user has already been verified in this session
    const verified = sessionStorage.getItem('age_verified');
    if (verified === 'true') {
      setIsVisible(false);
      onVerified();
    }
  }, [onVerified]);

  const handleVerify = (isAdult: boolean) => {
    if (isAdult) {
      sessionStorage.setItem('age_verified', 'true');
      setIsVisible(false);
      onVerified();
    } else {
      // Redirect to a different site or show an error
      window.location.href = 'https://www.google.com';
    }
  };

  if (!isVisible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.95)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '3rem',
        maxWidth: '500px',
        textAlign: 'center',
        margin: '1rem'
      }}>
        {/* Warning Icon */}
        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🔞</div>
        
        <h2 style={{ 
          color: 'var(--primary)', 
          marginBottom: '1.5rem',
          fontSize: '1.5rem',
          fontWeight: '700'
        }}>
          Age Verification Required
        </h2>
        
        <p style={{ 
          color: 'var(--text-secondary)', 
          marginBottom: '2rem',
          lineHeight: '1.6'
        }}>
          This website contains adult content and services intended for adults only. 
          You must be 18 years or older to access this site.
        </p>
        
        <div style={{
          background: 'rgba(249, 115, 22, 0.1)',
          border: '1px solid rgba(249, 115, 22, 0.3)',
          borderRadius: '8px',
          padding: '1rem',
          marginBottom: '2rem',
          fontSize: '0.9rem',
          color: 'var(--text-secondary)'
        }}>
          <strong style={{ color: 'var(--primary)' }}>Legal Notice:</strong> By entering this site, you agree that you are of legal age in your jurisdiction and that you accept responsibility for your own actions.
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button
            onClick={() => handleVerify(true)}
            className="btn"
            style={{ 
              padding: '1rem 2rem',
              fontSize: '1rem',
              fontWeight: '600'
            }}
          >
            ✓ I am 18 or older
          </button>
          
          <button
            onClick={() => handleVerify(false)}
            className="btn btn-secondary"
            style={{ 
              padding: '1rem 2rem',
              fontSize: '1rem',
              fontWeight: '600'
            }}
          >
            ✗ I am under 18
          </button>
        </div>
        
        <p style={{ 
          fontSize: '0.8rem', 
          color: 'var(--text-muted)', 
          marginTop: '1.5rem' 
        }}>
          This verification is required by law to protect minors from adult content.
        </p>
      </div>
    </div>
  );
};

export default AgeVerification;