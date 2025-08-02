import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  submessage?: string;
}

export default function LoadingSpinner({ message = "Loading...", submessage }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mb-4"></div>
      <h2 className="text-xl font-semibold text-white mb-2">{message}</h2>
      {submessage && (
        <p className="text-gray-300">{submessage}</p>
      )}
    </div>
  );
}