
import Link from 'next/link';

interface Performer {
  PerformerId?: string;
  id?: string;
  Name?: string;
  name?: string;
  Category?: string[];
  service?: string;
  Location?: string;
  location?: string;
  Status?: string;
  status?: string;
  ImageURL?: string;
  imageUrl?: string;
  HourlyRate?: number;
  rate?: number;
  Rating?: number;
}

const PerformerCard = ({ performer }: { performer: Performer }) => {
  const id = performer.PerformerId || performer.id || '';
  const name = performer.Name || performer.name || 'Unknown Performer';
  const service = performer.Category?.[0] || performer.service || 'Entertainment';
  const location = performer.Location || performer.location || 'Location TBD';
  const status = performer.Status?.toLowerCase() || performer.status || 'available';
  const imageUrl = performer.ImageURL || performer.imageUrl || '/placeholder.jpg';
  const rate = performer.HourlyRate || performer.rate || 0;
  const rating = performer.Rating || 5;

  return (
    <Link href={`/performers/${id}`}>
      <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer">
        <img 
          src={imageUrl} 
          alt={name} 
          className="w-full h-64 object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300/purple/white?text=Performer';
          }}
        />
        <div className="p-4">
          <h3 className="text-xl font-bold text-white">{name}</h3>
          <p className="text-gray-400">{service}</p>
          <p className="text-gray-500 text-sm">{location}</p>
          <div className="flex justify-between items-center mt-4">
            <div>
              <p className="text-lg font-semibold text-white">${rate}/hr</p>
              <div className="flex items-center">
                <span className="text-yellow-400">★</span>
                <span className="text-gray-300 text-sm ml-1">{rating}</span>
              </div>
            </div>
            <span className={`px-3 py-1 text-sm rounded-full text-white ${
              status === 'available' ? 'bg-green-500' : 'bg-red-500'
            }`}>
              {status}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PerformerCard;
