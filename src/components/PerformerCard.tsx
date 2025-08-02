
import Link from 'next/link';

interface Performer {
  id: string;
  name: string;
  service: string;
  location: string;
  status: 'available' | 'unavailable';
  imageUrl: string;
  rate: number;
}

const PerformerCard = ({ performer }: { performer: Performer }) => {
  return (
    <Link href={`/performers/${performer.id}`}>
      <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <img src={performer.imageUrl} alt={performer.name} className="w-full h-64 object-cover" />
        <div className="p-4">
          <h3 className="text-xl font-bold text-white">{performer.name}</h3>
          <p className="text-gray-400">{performer.service}</p>
          <div className="flex justify-between items-center mt-4">
            <p className="text-lg font-semibold text-white">${performer.rate}/hr</p>
            <span className={`px-3 py-1 text-sm rounded-full ${performer.status === 'available' ? 'bg-green-500' : 'bg-red-500'}`}>
              {performer.status}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PerformerCard;
