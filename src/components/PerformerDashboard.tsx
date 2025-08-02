
import { User } from '@supabase/supabase-js';
import AcceptedGigs from './AcceptedGigs';
import AvailabilityToggle from './AvailabilityToggle';

const PerformerDashboard = ({ user }: { user: User }) => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-center text-white mb-8">Performer Dashboard</h1>
      <AvailabilityToggle user={user} />
      <AcceptedGigs user={user} />
    </div>
  );
};

export default PerformerDashboard;
