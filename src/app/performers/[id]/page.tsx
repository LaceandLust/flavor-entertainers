
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';

async function getPerformer(id: string) {
  const { data, error } = await supabase
    .from('performers')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching performer:', error);
    return null;
  }

  return data;
}

const PerformerPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const performer = await getPerformer(id);

  if (!performer) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <img src={performer.imageUrl} alt={performer.name} className="w-full h-auto rounded-lg shadow-lg" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            {performer.photos.map((photo: string, index: number) => (
              <img key={index} src={photo} alt={`${performer.name} photo ${index + 1}`} className="w-full h-auto rounded-lg shadow-lg" />
            ))}
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-bold text-white">{performer.name}</h1>
          <p className="text-2xl text-gray-400">{performer.service}</p>
          <p className="text-lg text-gray-300 mt-4">{performer.bio}</p>
          <div className="mt-8">
            <p className="text-2xl font-semibold text-white">Rate: ${performer.rate}/hr</p>
            <button className="bg-secondary text-white font-bold py-3 px-6 rounded-lg mt-4 hover:bg-orange-700 transition-colors">
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformerPage;
