
'use server';

import { createServerActionClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function updatePerformerStatus(performerId: string, status: 'available' | 'unavailable') {
  const supabase = createServerActionClient({ cookies });
  const { error } = await supabase
    .from('performers')
    .update({ status })
    .eq('id', performerId);

  if (error) {
    console.error('Error updating performer status:', error);
    return { error: 'Failed to update status' };
  }

  revalidatePath('/dashboard');
  revalidatePath('/'); // Revalidate the homepage to show updated status
  return { success: true };
}
