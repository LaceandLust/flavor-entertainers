
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';

async function getAcceptedGigs(performerId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      id,
      event_date,
      status,
      clients (name, email, phone)
    `)
    .eq('performer_id', performerId)
    .eq('status', 'approved')
    .order('event_date', { ascending: true });

  if (error) {
    console.error('Error fetching accepted gigs:', error);
    return [];
  }
  return data;
}

const AcceptedGigs = async ({ user }: { user: User }) => {
  const gigs = await getAcceptedGigs(user.id);

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 mt-8">
      <h2 className="text-2xl font-bold text-white mb-4">Your Accepted Gigs</h2>
      {gigs.length === 0 ? (
        <p className="text-white">You have no upcoming gigs.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-white">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="p-3">Client</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Event Date</th>
              </tr>
            </thead>
            <tbody>
              {gigs.map((gig: any) => (
                <tr key={gig.id} className="border-b border-gray-700">
                  <td className="p-3">{gig.clients.name}</td>
                  <td className="p-3">{gig.clients.email} / {gig.clients.phone}</td>
                  <td className="p-3">{new Date(gig.event_date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AcceptedGigs;
