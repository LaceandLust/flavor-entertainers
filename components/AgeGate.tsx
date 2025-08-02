import React, { useState, useEffect } from 'react';
import { APP_CONFIG } from '../constants';

interface AgeGateProps {
  onVerified: () => void;
  onRejected: () => void;
}

const AgeGate: React.FC<AgeGateProps> = ({ onVerified, onRejected }) => {
  const [birthDate, setBirthDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showWarning, setShowWarning] = useState(false);

  // Calculate minimum birth date (18 years ago)
  const getMinBirthDate = () => {
    const today = new Date();
    const minDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    return minDate.toISOString().split('T')[0];
  };

  // Calculate maximum birth date (100 years ago)
  const getMaxBirthDate = () => {
    const today = new Date();
    const maxDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());
    return maxDate.toISOString().split('T')[0];
  };

  const validateAge = (date: string): boolean => {
    if (!date) return false;
    
    const birthDate = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1 >= 18;
    }
    
    return age >= 18;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    if (!birthDate) {
      setError('Please enter your birth date');
      setIsSubmitting(false);
      return;
    }

    if (!validateAge(birthDate)) {
      setError('You must be 18 or older to access this website');
      setShowWarning(true);
      setIsSubmitting(false);
      
      // Auto-redirect after showing warning
      setTimeout(() => {
        onRejected();
      }, 3000);
      return;
    }

    // Store verification in localStorage (expires in 24 hours)
    const verificationData = {
      verified: true,
      timestamp: Date.now(),
      expires: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    };
    localStorage.setItem('age_verification', JSON.stringify(verificationData));

    setIsSubmitting(false);
    onVerified();
  };

  const handleReject = () => {
    setShowWarning(true);
    setTimeout(() => {
      onRejected();
    }, 2000);
  };

  // Check for existing verification on mount
  useEffect(() => {
    const stored = localStorage.getItem('age_verification');
    if (stored) {
      try {
        const verification = JSON.parse(stored);
        if (verification.verified && verification.expires > Date.now()) {
          onVerified();
          return;
        }
      } catch (e) {
        // Invalid stored data, continue with age gate
      }
    }
  }, [onVerified]);

  if (showWarning) {
    return (
      <div className="min-h-screen bg-red-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">
            This website is restricted to adults 18 years and older. 
            You will be redirected to a more appropriate website.
          </p>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 flex items-center justify-center p-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-red-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative bg-white rounded-xl shadow-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <span className="text-3xl">🌟</span>
            <h1 className="text-2xl font-bold text-gray-800">{APP_CONFIG.name}</h1>
          </div>
          <div className="bg-red-100 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-red-800 text-sm font-medium">
              ⚠️ Adults Only (18+)
            </p>
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Age Verification Required</h2>
          <p className="text-gray-600 text-sm">
            This website contains adult content. You must be 18 years or older to continue.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-2">
              Enter your birth date:
            </label>
            <input
              type="date"
              id="birthDate"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              min={getMaxBirthDate()}
              max={getMinBirthDate()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              You must be born on or before {getMinBirthDate()} to access this site
            </p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Verifying...</span>
                </div>
              ) : (
                'I am 18 or older - Enter Site'
              )}
            </button>

            <button
              type="button"
              onClick={handleReject}
              className="w-full bg-gray-200 text-gray-800 py-3 px-6 rounded-lg hover:bg-gray-300 focus:ring-4 focus:ring-gray-300 transition-all font-medium"
            >
              I am under 18 - Leave Site
            </button>
          </div>
        </form>

        {/* Legal Notice */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center leading-relaxed">
            By entering this website, you confirm that you are of legal age in your jurisdiction
            to view adult content and that you wish to view such content. This site uses cookies
            to improve your experience and remember your age verification.
          </p>
        </div>

        {/* Security Badges */}
        <div className="mt-4 flex justify-center items-center space-x-4 text-xs text-gray-400">
          <div className="flex items-center space-x-1">
            <span>🔒</span>
            <span>SSL Secure</span>
          </div>
          <div className="flex items-center space-x-1">
            <span>🛡️</span>
            <span>Privacy Protected</span>
          </div>
          <div className="flex items-center space-x-1">
            <span>✅</span>
            <span>Age Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgeGate;