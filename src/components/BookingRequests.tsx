
"use client";

import { approveBooking, declineBooking } from '@/app/actions/bookingActions';
import { supabase } from '@/lib/supabase';
import { useEffect, useState, useTransition } from 'react';

const BookingRequests = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchBookings = async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          status,
          event_date,
          clients (name, email),
          performers (name)
        `)
        .order('event_date', { ascending: true });

      if (error) {
        console.error('Error fetching booking requests:', error);
      } else {
        setBookings(data);
      }
    };

    fetchBookings();
  }, []);

  const handleApprove = (id: string) => {
    startTransition(async () => {
      await approveBooking(id);
    });
  };

  const handleDecline = (id: string) => {
    startTransition(async () => {
      await declineBooking(id);
    });
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-4">New Booking Requests</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-white">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="p-3">Client</th>
              <th className="p-3">Performer</th>
              <th className="p-3">Event Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking: any) => (
              <tr key={booking.id} className="border-b border-gray-700">
                <td className="p-3">{booking.clients.name} ({booking.clients.email})</td>
                <td className="p-3">{booking.performers.name}</td>
                <td className="p-3">{new Date(booking.event_date).toLocaleString()}</td>
                <td className="p-3">{booking.status}</td>
                <td className="p-3">
                  <button
                    onClick={() => handleApprove(booking.id)}
                    disabled={isPending}
                    className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg mr-2 disabled:opacity-50"
                  >
                    {isPending ? 'Approving...' : 'Approve'}
                  </button>
                  <button
                    onClick={() => handleDecline(booking.id)}
                    disabled={isPending}
                    className="bg-red-500 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50"
                  >
                    {isPending ? 'Declining...' : 'Decline'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingRequests;
