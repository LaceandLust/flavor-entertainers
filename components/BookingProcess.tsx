import React from 'react';

interface BookingProcessProps {
  performer: any;
  services: any[];
  onComplete: (bookingData: any) => Promise<any>;
  onCancel: () => void;
  initialData?: any;
}

export default function BookingProcess({ 
  performer, 
  services, 
  onComplete, 
  onCancel, 
  initialData 
}: BookingProcessProps) {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold mb-6">Book {performer?.Name}</h2>
      <p className="text-gray-600 mb-4">
        Booking process component - Coming soon!
      </p>
      <div className="flex space-x-4">
        <button
          onClick={onCancel}
          className="px-6 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Cancel
        </button>
        <button
          onClick={() => onComplete({})}
          className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          Complete Booking
        </button>
      </div>
    </div>
  );
}