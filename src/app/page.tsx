
import PerformerCard from '@/components/PerformerCard';
import { supabase } from '@/lib/supabase';
import { getDemoPerformers } from '@/mockData';

async function getPerformers() {
  try {
    const { data, error } = await supabase.from('performers').select('*');
    if (error) {
      console.error('Error fetching performers, using demo data:', error);
      return getDemoPerformers();
    }
    return data && data.length > 0 ? data : getDemoPerformers();
  } catch (error) {
    console.error('Supabase connection failed, using demo data:', error);
    return getDemoPerformers();
  }
}

const HomePage = async () => {
  const performers = await getPerformers();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-800 to-red-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center text-white mb-8">Flavor Entertainers</h1>
        <p className="text-center text-white/80 mb-8">Premium Entertainment Booking Platform</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {performers.map((performer) => (
            <PerformerCard key={performer.PerformerId} performer={performer} />
          ))}
        </div>
        {performers.length === 0 && (
          <div className="text-center text-white mt-12">
            <p>No performers available at the moment.</p>
            <p className="text-sm opacity-75">Please check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
