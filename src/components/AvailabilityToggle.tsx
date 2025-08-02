
'use client';

import { supabase } from '@/lib/supabase';
import { Session, User } from '@supabase/supabase-js';
import { useEffect, useState, useTransition } from 'react';
import { updatePerformerStatus } from '@/app/actions/performerActions';

const AvailabilityToggle = ({ user }: { user: User }) => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchStatus = async () => {
      const { data, error } = await supabase
        .from('performers')
        .select('status')
        .eq('id', user.id)
        .single();

      if (error) {
        // This can happen if the performer's profile hasn't been created yet
        // in the performers table. We'll assume 'unavailable' by default.
        console.log('Could not fetch performer status, defaulting to unavailable.');
        setIsAvailable(false);
      } else {
        setIsAvailable(data.status === 'available');
      }
    };

    fetchStatus();
  }, [user.id]);

  const handleToggle = async () => {
    startTransition(async () => {
      const newStatus = !isAvailable ? 'available' : 'unavailable';
      await updatePerformerStatus(user.id, newStatus);
      setIsAvailable(!isAvailable);
    });
  };

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 flex items-center justify-between">
      <h2 className="text-2xl font-bold text-white">Your Availability</h2>
      <div className="flex items-center">
        <span className={`mr-4 font-semibold ${isAvailable ? 'text-green-500' : 'text-red-500'}`}>
          {isAvailable ? 'Available' : 'Unavailable'}
        </span>
        <button
          onClick={handleToggle}
          disabled={isPending}
          className="relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white disabled:opacity-50"
        >
          <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200 ease-in-out ${isAvailable ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
      </div>
    </div>
  );
};

export default AvailabilityToggle;
