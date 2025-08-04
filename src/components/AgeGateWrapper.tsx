"use client";
import { useState } from 'react';
import AgeVerification from '../../components/AgeVerification';

interface AgeGateWrapperProps {
  children: React.ReactNode;
}

const AgeGateWrapper = ({ children }: AgeGateWrapperProps) => {
  const [isVerified, setIsVerified] = useState(false);

  const handleVerified = () => {
    setIsVerified(true);
  };

  return (
    <>
      {!isVerified && <AgeVerification onVerified={handleVerified} />}
      <div style={{ opacity: isVerified ? 1 : 0.3, pointerEvents: isVerified ? 'auto' : 'none' }}>
        {children}
      </div>
    </>
  );
};

export default AgeGateWrapper;