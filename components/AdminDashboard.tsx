
import BookingRequests from './BookingRequests';

interface AdminDashboardProps {
  user: any;
  bookings: any[];
  performers: any[];
  vettingApplications: any[];
  onUpdateBooking: (id: string, status: any) => void;
  onUpdatePerformer: (id: string, status: any) => void;
}

const AdminDashboard = ({ user, bookings, performers, vettingApplications, onUpdateBooking, onUpdatePerformer }: AdminDashboardProps) => {
  return (
    <div>
      <h1 className="text-4xl font-bold text-center text-white mb-8">Admin Dashboard</h1>
      <BookingRequests />
    </div>
  );
};

export default AdminDashboard;
