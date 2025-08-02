
import { User } from '@supabase/supabase-js';
import AcceptedGigs from './AcceptedGigs';
import AvailabilityToggle from './AvailabilityToggle';

interface PerformerDashboardProps {
  user: any;
  bookings: any[];
  onUpdateBooking: (id: string, status: any) => void;
  onUpdateStatus: (status: any) => void;
}

const PerformerDashboard = ({ user, bookings, onUpdateBooking, onUpdateStatus }: PerformerDashboardProps) => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-center text-white mb-8">Performer Dashboard</h1>
      <AvailabilityToggle user={user} />
      <AcceptedGigs user={user} />
    </div>
  );
};

export default PerformerDashboard;
