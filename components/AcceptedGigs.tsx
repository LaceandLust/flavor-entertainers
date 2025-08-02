import React from 'react';

interface AcceptedGigsProps {
  user: any;
}

const AcceptedGigs = ({ user }: AcceptedGigsProps) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Accepted Gigs</h2>
      <p className="text-gray-600">
        Your accepted gigs will appear here. This feature is coming soon!
      </p>
    </div>
  );
};

export default AcceptedGigs;