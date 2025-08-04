import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Payment from '@/components/Payment';

async function getBookingDetails(supabase: any, bookingId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      status,
      performers (rate)
    `)
    .eq('id', bookingId)
    .single();

  if (error) {
    console.error('Error fetching booking details:', error);
    return null;
  }
  return data;
}

export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createServerComponentClient({ cookies });
  const booking = await getBookingDetails(supabase, id);

  if (!booking) {
    notFound();
  }

  // Optional: Add a check to ensure only approved bookings can be paid for
  // if (booking.status !== 'approved') {
  //   return <p>This booking has not been approved for payment.</p>;
  // }

  return (
    <div className="container mx-auto px-4 py-8">
      <Payment bookingId={booking.id} rate={booking.performers.rate} />
    </div>
  );
}