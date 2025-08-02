
'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function approveBooking(bookingId: string) {
  const supabase = createServerActionClient({ cookies });
  const { error } = await supabase
    .from('bookings')
    .update({ status: 'approved' })
    .eq('id', bookingId);

  if (error) {
    console.error('Error approving booking:', error);
    return { error: 'Failed to approve booking' };
  }

  revalidatePath('/dashboard');
  return { success: true };
}

export async function declineBooking(bookingId: string) {
  const supabase = createServerActionClient({ cookies });
  const { error } = await supabase
    .from('bookings')
    .update({ status: 'declined' })
    .eq('id', bookingId);

  if (error) {
    console.error('Error declining booking:', error);
    return { error: 'Failed to decline booking' };
  }

  revalidatePath('/dashboard');
  return { success: true };
}
