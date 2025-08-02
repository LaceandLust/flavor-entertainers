
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/AdminDashboard';
import PerformerDashboard from '@/components/PerformerDashboard';

async function getUserRole(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc('get_user_role', { user_id: userId });
  if (error) {
    console.error('Error fetching user role:', error);
    return null;
  }
  return data;
}

export default async function DashboardPage() {
  const supabase = createServerComponentClient({ cookies });

  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  const role = await getUserRole(supabase, session.user.id);

  return (
    <div className="container mx-auto px-4 py-8">
      {role === 'admin' ? (
        <AdminDashboard 
          user={session.user}
          bookings={[]}
          performers={[]}
          vettingApplications={[]}
          onUpdateBooking={() => {}}
          onUpdatePerformer={() => {}}
        />
      ) : (
        <PerformerDashboard 
          user={session.user}
          bookings={[]}
          onUpdateBooking={() => {}}
          onUpdateStatus={() => {}}
        />
      )}
    </div>
  );
}
