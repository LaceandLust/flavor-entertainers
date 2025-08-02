import React, { useState, useEffect } from 'react';
import { Performer, Service, Review, EntertainerProfileProps } from '../types';
import { APP_CONFIG } from '../constants';

const EntertainerProfile: React.FC<EntertainerProfileProps> = ({
  performer,
  onClose,
  onBook,
  onMessage,
  services = [],
  reviews = [],
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'reviews' | 'gallery'>('overview');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showFullBio, setShowFullBio] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'ℹ️' },
    { id: 'services', label: 'Services', icon: '💎' },
    { id: 'reviews', label: 'Reviews', icon: '⭐' },
    { id: 'gallery', label: 'Gallery', icon: '🖼️' },
  ];

  const performerServices = services.filter(service => 
    service.PerformerId === performer.PerformerId
  );

  const performerReviews = reviews.filter(review => 
    review.PerformerId === performer.PerformerId
  );

  const galleryImages = [
    performer.ImageURL,
    ...(performer.GalleryImages || [])
  ].filter(Boolean);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Unavailable':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'On Break':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="flex items-center space-x-1">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="text-yellow-400 text-lg">★</span>
        ))}
        {hasHalfStar && <span className="text-yellow-400 text-lg">☆</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="text-gray-300 text-lg">★</span>
        ))}
        <span className="text-sm text-gray-600 ml-2">({rating})</span>
      </div>
    );
  };

  const formatPrice = (price: number) => {
    return `$${price}/hr`;
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // In a real app, this would save to user preferences
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with close button */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onClose}
              className="flex items-center space-x-2 text-gray-600 hover:text-purple-600 transition-colors"
            >
              <span className="text-xl">←</span>
              <span>Back to Browse</span>
            </button>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleBookmark}
                className={`p-2 rounded-full transition-colors ${
                  isBookmarked 
                    ? 'bg-purple-100 text-purple-600' 
                    : 'bg-gray-100 text-gray-600 hover:bg-purple-100 hover:text-purple-600'
                }`}
              >
                <span className="text-xl">{isBookmarked ? '❤️' : '🤍'}</span>
              </button>
              <button
                onClick={() => onMessage(performer)}
                className="flex items-center space-x-2 px-4 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
              >
                <span>💬</span>
                <span>Message</span>
              </button>
              <button
                onClick={() => onBook(performer)}
                className="flex items-center space-x-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                disabled={performer.Status !== 'Available'}
              >
                <span>📅</span>
                <span>{performer.Status === 'Available' ? 'Book Now' : 'Unavailable'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Main Image */}
              <div className="relative h-80">
                <img
                  src={galleryImages[selectedImageIndex]}
                  alt={performer.Name}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  onLoad={() => setImageLoaded(true)}
                />
                {!imageLoaded && (
                  <div className="absolute inset-0 bg-gray-200 animate-pulse"></div>
                )}
                
                {/* Status Badge */}
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border backdrop-blur-sm ${getStatusColor(performer.Status)}`}>
                    {performer.Status}
                  </span>
                </div>

                {/* Verification Badge */}
                {performer.IsVerified && (
                  <div className="absolute top-4 left-4">
                    <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1 backdrop-blur-sm">
                      <span>✓</span>
                      <span>Verified</span>
                    </div>
                  </div>
                )}

                {/* Gallery Navigation */}
                {galleryImages.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                    <div className="flex space-x-2">
                      {galleryImages.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImageIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all ${
                            index === selectedImageIndex
                              ? 'bg-white scale-125'
                              : 'bg-white/50 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Details */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{performer.Name}</h1>
                    <p className="text-gray-600 flex items-center space-x-1">
                      <span>📍</span>
                      <span>{performer.Location}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-purple-600">
                      {formatPrice(performer.HourlyRate)}
                    </p>
                    {performer.TotalBookings && (
                      <p className="text-sm text-gray-500">
                        {performer.TotalBookings} bookings
                      </p>
                    )}
                  </div>
                </div>

                {/* Rating */}
                <div className="mb-4">
                  {getRatingStars(performer.Rating)}
                  {performerReviews.length > 0 && (
                    <p className="text-sm text-gray-500 mt-1">
                      Based on {performerReviews.length} reviews
                    </p>
                  )}
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {performer.Category.map((category, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                    >
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </span>
                  ))}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-gray-900">{performer.Experience || 0}</p>
                    <p className="text-xs text-gray-600">Years Experience</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-gray-900">{performer.ResponseTime || 'Quick'}</p>
                    <p className="text-xs text-gray-600">Response Time</p>
                  </div>
                </div>

                {/* Contact Actions */}
                <div className="space-y-3">
                  <button
                    onClick={() => onBook(performer)}
                    className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    disabled={performer.Status !== 'Available'}
                  >
                    {performer.Status === 'Available' ? 'Book Now' : 'Currently Unavailable'}
                  </button>
                  <button
                    onClick={() => onMessage(performer)}
                    className="w-full border border-purple-600 text-purple-600 py-3 px-4 rounded-lg hover:bg-purple-50 transition-colors font-medium"
                  >
                    Send Message
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Info */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Info</h3>
              <div className="space-y-3 text-sm">
                {performer.Age && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Age:</span>
                    <span className="font-medium">{performer.Age}</span>
                  </div>
                )}
                {performer.Height && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Height:</span>
                    <span className="font-medium">{performer.Height}</span>
                  </div>
                )}
                {performer.Languages && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Languages:</span>
                    <span className="font-medium">{performer.Languages.join(', ')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Member Since:</span>
                  <span className="font-medium">
                    {new Date(performer.CreatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Online:</span>
                  <span className="font-medium">
                    {new Date(performer.LastUpdated).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Detailed Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tab Navigation */}
            <div className="bg-white rounded-xl shadow-lg">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                        activeTab === tab.id
                          ? 'border-purple-500 text-purple-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <span className="mr-2">{tab.icon}</span>
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-3">About {performer.Name}</h3>
                      <div className="text-gray-600 leading-relaxed">
                        {showFullBio || performer.Bio.length <= 300 ? (
                          <p>{performer.Bio}</p>
                        ) : (
                          <>
                            <p>{performer.Bio.substring(0, 300)}...</p>
                            <button
                              onClick={() => setShowFullBio(true)}
                              className="text-purple-600 hover:text-purple-700 font-medium mt-2"
                            >
                              Read More
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {performer.Specialties && performer.Specialties.length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">Specialties</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {performer.Specialties.map((specialty, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <span className="text-purple-600">✓</span>
                              <span className="text-gray-700">{specialty}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {performer.WorkingHours && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">Availability</h4>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-gray-700">{performer.WorkingHours}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Services Tab */}
                {activeTab === 'services' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-800">Available Services</h3>
                    {performerServices.length > 0 ? (
                      <div className="grid gap-4">
                        {performerServices.map((service) => (
                          <div key={service.ServiceId} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="text-lg font-semibold text-gray-800">{service.ServiceName}</h4>
                              <span className="text-xl font-bold text-purple-600">${service.Price}</span>
                            </div>
                            <p className="text-gray-600 mb-3">{service.Description}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">
                                Duration: {service.Duration} minutes
                              </span>
                              <button
                                onClick={() => onBook(performer)}
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                              >
                                Book This Service
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="text-gray-400 text-4xl mb-4">💎</div>
                        <p className="text-gray-500">No specific services listed. Contact for custom arrangements.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold text-gray-800">Reviews & Ratings</h3>
                      <div className="text-right">
                        {getRatingStars(performer.Rating)}
                        <p className="text-sm text-gray-500 mt-1">
                          {performerReviews.length} reviews
                        </p>
                      </div>
                    </div>

                    {performerReviews.length > 0 ? (
                      <div className="space-y-4">
                        {performerReviews.map((review) => (
                          <div key={review.ReviewId} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h4 className="font-semibold text-gray-800">{review.ClientName}</h4>
                                {getRatingStars(review.Rating)}
                              </div>
                              <span className="text-sm text-gray-500">
                                {new Date(review.CreatedAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-gray-600">{review.Comment}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="text-gray-400 text-4xl mb-4">⭐</div>
                        <p className="text-gray-500">No reviews yet. Be the first to leave a review!</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Gallery Tab */}
                {activeTab === 'gallery' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-semibold text-gray-800">Photo Gallery</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {galleryImages.map((image, index) => (
                        <div
                          key={index}
                          className="aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer hover:opacity-75 transition-opacity"
                          onClick={() => setSelectedImageIndex(index)}
                        >
                          <img
                            src={image}
                            alt={`${performer.Name} gallery ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    {galleryImages.length === 1 && (
                      <div className="text-center py-8">
                        <div className="text-gray-400 text-4xl mb-4">🖼️</div>
                        <p className="text-gray-500">More photos coming soon!</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntertainerProfile;