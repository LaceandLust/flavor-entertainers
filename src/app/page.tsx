
import PerformerCard from '@/components/PerformerCard';
import { supabase } from '@/lib/supabase';

async function getPerformers() {
  const { data, error } = await supabase.from('performers').select('*');
  if (error) {
    console.error('Error fetching performers:', error);
    return [];
  }
  return data;
}

const HomePage = async () => {
  const performers = await getPerformers();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center text-white mb-8">Available Performers</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {performers.map((performer) => (
          <PerformerCard key={performer.id} performer={performer} />
        ))}
      </div>
    </div>
  );
};

export default HomePage;
