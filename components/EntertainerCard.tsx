import React, { useState } from 'react';
import { Performer, EntertainerCardProps } from '../types';

const EntertainerCard: React.FC<EntertainerCardProps> = ({
  performer,
  onSelect,
  onViewProfile,
  isSelected = false,
  showQuickBook = true,
  compact = false,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleQuickBook = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(performer);
  };

  const handleViewProfile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onViewProfile(performer);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'bg-green-100 text-green-800';
      case 'Unavailable':
        return 'bg-red-100 text-red-800';
      case 'On Break':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center space-x-1">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="text-yellow-400">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400">☆</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="text-gray-300">★</span>
        ))}
        <span className="text-sm text-gray-600 ml-1">({rating})</span>
      </div>
    );
  };

  const formatPrice = (price: number) => {
    return `$${price}/hr`;
  };

  if (compact) {
    return (
      <div 
        className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer ${
          isSelected ? 'ring-2 ring-purple-500' : ''
        }`}
        onClick={() => onViewProfile(performer)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex p-4 space-x-4">
          {/* Image */}
          <div className="relative w-16 h-16 flex-shrink-0">
            {!imageError ? (
              <img
                src={performer.image_url}
                alt={performer.Name}
                className={`w-full h-full object-cover rounded-full transition-opacity duration-300 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">
                  {performer.Name.charAt(0)}
                </span>
              </div>
            )}
            {!imageLoaded && !imageError && (
              <div className="absolute inset-0 bg-gray-200 rounded-full animate-pulse"></div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 truncate">{performer.Name}</h3>
                <p className="text-sm text-gray-600">{performer.Location}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex">
                    {getRatingStars(performer.Rating)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(performer.Status)}`}>
                  {performer.Status}
                </span>
                <p className="text-lg font-bold text-purple-600 mt-1">
                  {formatPrice(performer.HourlyRate)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden ${
        isSelected ? 'ring-2 ring-purple-500 transform scale-105' : ''
      } ${isHovered ? 'transform -translate-y-1' : ''}`}
      onClick={() => onViewProfile(performer)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative h-64 overflow-hidden">
        {!imageError ? (
          <img
            src={performer.image_url}
            alt={performer.Name}
            className={`w-full h-full object-cover transition-all duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            } ${isHovered ? 'scale-110' : 'scale-100'}`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
            <span className="text-white font-bold text-4xl">
              {performer.Name.charAt(0)}
            </span>
          </div>
        )}

        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${getStatusColor(performer.Status)}`}>
            {performer.Status}
          </span>
        </div>

        {/* Quick Actions */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 animate-fadeIn">
            <div className="flex space-x-3">
              <button
                onClick={handleViewProfile}
                className="bg-white/90 hover:bg-white text-gray-800 px-4 py-2 rounded-lg font-medium transition-all hover:scale-105"
              >
                View Profile
              </button>
              {showQuickBook && performer.Status === 'Available' && (
                <button
                  onClick={handleQuickBook}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-all hover:scale-105"
                >
                  Quick Book
                </button>
              )}
            </div>
          </div>
        )}

        {/* Verification Badge */}
        {performer.IsVerified && (
          <div className="absolute top-3 left-3">
            <div className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
              <span>✓</span>
              <span>Verified</span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-gray-900 truncate">{performer.Name}</h3>
            <p className="text-gray-600 flex items-center space-x-1">
              <span>📍</span>
              <span>{performer.Location}</span>
            </p>
          </div>
          <div className="text-right ml-4">
            <p className="text-2xl font-bold text-purple-600">
              {formatPrice(performer.HourlyRate)}
            </p>
            {performer.TotalBookings && (
              <p className="text-xs text-gray-500">
                {performer.TotalBookings} bookings
              </p>
            )}
          </div>
        </div>

        {/* Rating */}
        <div className="mb-3">
          {getRatingStars(performer.Rating)}
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-3">
          {performer.Category.slice(0, 3).map((category, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium"
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </span>
          ))}
          {performer.Category.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
              +{performer.Category.length - 3} more
            </span>
          )}
        </div>

        {/* Bio Preview */}
        <p className="text-gray-600 text-sm line-clamp-2 mb-4">
          {performer.Bio}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4 text-center">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-lg font-bold text-gray-900">{performer.Experience || 0}</p>
            <p className="text-xs text-gray-600">Years Experience</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-lg font-bold text-gray-900">{performer.ResponseTime || 'Quick'}</p>
            <p className="text-xs text-gray-600">Response Time</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={handleViewProfile}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-medium transition-colors"
          >
            View Profile
          </button>
          {showQuickBook && performer.Status === 'Available' && (
            <button
              onClick={handleQuickBook}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
            >
              Book Now
            </button>
          )}
        </div>

        {/* Availability Notice */}
        {performer.Status !== 'Available' && (
          <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-xs text-center">
              {performer.Status === 'On Break' 
                ? 'Currently on break - will return soon'
                : 'Currently unavailable for new bookings'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EntertainerCard;