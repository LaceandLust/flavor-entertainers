"use client";
import React, { useState } from 'react';

interface AvailabilityToggleProps {
  user: any;
}

const AvailabilityToggle = ({ user }: AvailabilityToggleProps) => {
  const [isAvailable, setIsAvailable] = useState(true);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Availability Status</h2>
      <div className="flex items-center justify-between">
        <span className="text-gray-700">Available for bookings</span>
        <button
          onClick={() => setIsAvailable(!isAvailable)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            isAvailable ? 'bg-green-500' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isAvailable ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      <p className="text-sm text-gray-500 mt-2">
        Status: {isAvailable ? 'Available' : 'Unavailable'}
      </p>
    </div>
  );
};

export default AvailabilityToggle;