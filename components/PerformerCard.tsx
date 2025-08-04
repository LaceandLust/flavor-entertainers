
"use client";
import Link from 'next/link';
import { useState } from 'react';
import BookingForm from './BookingForm';
import PaymentInstructions from './PaymentInstructions';
import BookingSuccessNotification from './BookingSuccessNotification';

interface Performer {
  PerformerId?: string;
  id?: string;
  Name?: string;
  name?: string;
  Category?: string[];
  service?: string;
  category?: string[];
  Location?: string;
  location?: string;
  Status?: string;
  status?: string;
  availability_status?: string;
  ImageURL?: string; // Legacy support
  imageUrl?: string;
  image_url?: string;
  HourlyRate?: number;
  rate?: number;
  Rating?: number;
  rating?: number;
  bio?: string;
  available_now?: boolean;
}

const PerformerCard = ({ performer }: { performer: Performer }) => {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingData, setBookingData] = useState<any>(null);

  const id = performer.PerformerId || performer.id || '';
  const name = performer.Name || performer.name || 'Unknown Performer';
  const service = performer.Category?.[0] || performer.category?.[0] || performer.service || 'Entertainment';
  const location = performer.Location || performer.location || 'Location TBD';
  const status = performer.availability_status || performer.Status?.toLowerCase() || performer.status || 'available';
  const imageUrl = performer.image_url || performer.imageUrl || performer.ImageURL || 'https://via.placeholder.com/400x300/f97316/white?text=Performer';
  const rate = performer.HourlyRate || performer.rate || 0;
  const rating = performer.Rating || performer.rating || 5;
  const isAvailable = performer.available_now !== false && status.toLowerCase() === 'available';

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
        return 'status-available';
      case 'busy':
        return 'status-busy';
      case 'offline':
        return 'status-offline';
      default:
        return 'status-available';
    }
  };

  const handleBookNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAvailable) {
      alert('This performer is currently unavailable. Please try again later or contact support.');
      return;
    }

    setShowBookingModal(true);
  };

  const handleBookingSuccess = (bookingDetails: any) => {
    setBookingData(bookingDetails);
    setShowBookingModal(false);
    setShowPaymentModal(true);
  };

  const handlePaymentComplete = () => {
    setShowPaymentModal(false);
    setShowSuccessModal(true);
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    setBookingData(null);
  };

  return (
    <>
      <div className="performer-card" style={{ position: 'relative', overflow: 'visible' }}>
        <Link href={`/performers/${id}`} style={{ textDecoration: 'none' }}>
          <img 
            src={imageUrl} 
            alt={name}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300/f97316/white?text=Performer';
            }}
          />
          <div className="performer-card-content">
            <h3 className="performer-name">{name}</h3>
            <p className="performer-service">{service}</p>
            <p className="performer-location">📍 {location}</p>
            
            <div className="performer-stats">
              <div>
                <div className="performer-rate">${rate}/hr</div>
                <div className="performer-rating">
                  <span>⭐</span>
                  <span>{rating}</span>
                </div>
              </div>
              <div className={`performer-status ${getStatusClass(status)}`}>
                {isAvailable ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span style={{ 
                      width: '8px', 
                      height: '8px', 
                      backgroundColor: '#10b981', 
                      borderRadius: '50%',
                      display: 'inline-block'
                    }}></span>
                    Available
                  </span>
                ) : (
                  status
                )}
              </div>
            </div>
          </div>
        </Link>

        {/* Book Now Button - Outside the Link to prevent nested interactive elements */}
        <div style={{ 
          position: 'absolute', 
          bottom: '1rem', 
          left: '1rem', 
          right: '1rem',
          zIndex: 10
        }}>
          <button
            onClick={handleBookNow}
            disabled={!isAvailable}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              background: isAvailable 
                ? 'linear-gradient(135deg, #f97316, #ea580c)' 
                : 'rgba(107, 114, 128, 0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: '600',
              cursor: isAvailable ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s ease',
              boxShadow: isAvailable 
                ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' 
                : 'none',
              opacity: isAvailable ? 1 : 0.6,
              transform: 'translateY(0)',
            }}
            onMouseEnter={(e) => {
              if (isAvailable) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
              }
            }}
            onMouseLeave={(e) => {
              if (isAvailable) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
              }
            }}
          >
            {isAvailable ? (
              <>
                📅 Book Now
                <div style={{ fontSize: '0.75rem', opacity: 0.9, marginTop: '0.25rem' }}>
                  From ${rate}/hr
                </div>
              </>
            ) : (
              'Currently Unavailable'
            )}
          </button>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            maxWidth: '900px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'hidden',
            position: 'relative'
          }}>
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #f97316, #ea580c)',
              color: 'white',
              padding: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Book {name}</h2>
                <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
                  {service} • {location} • ${rate}/hr
                </p>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  color: 'white',
                  width: '2.5rem',
                  height: '2.5rem',
                  borderRadius: '50%',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div style={{ 
              overflowY: 'auto',
              maxHeight: 'calc(90vh - 100px)',
              padding: 0
            }}>
              <BookingForm
                performers={[{
                  id: id,
                  name: name,
                  service: service,
                  rate: rate,
                  location: location,
                  status: 'available'
                }]}
                preselectedPerformer={id}
                onSubmitSuccess={() => handleBookingSuccess({
                  performerId: id,
                  performerName: name,
                  serviceName: service,
                  serviceRate: rate
                })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && bookingData && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            maxWidth: '700px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'hidden',
            position: 'relative'
          }}>
            {/* Payment Header */}
            <div style={{
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              padding: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>💳 Payment Details</h2>
                <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
                  Complete payment to finalize your booking
                </p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  color: 'white',
                  width: '2.5rem',
                  height: '2.5rem',
                  borderRadius: '50%',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>

            {/* Payment Content */}
            <div style={{ 
              overflowY: 'auto',
              maxHeight: 'calc(90vh - 100px)',
              padding: 0
            }}>
              <PaymentInstructions
                serviceName={bookingData.serviceName}
                serviceRate={bookingData.serviceRate}
                eventDuration={2} // Default 2 hours, could be dynamic
                clientName="Valued Client"
                bookingReference={`FE-${Date.now().toString(36).toUpperCase()}`}
              />
              
              {/* Payment Complete Button */}
              <div style={{ 
                padding: '2rem',
                borderTop: '1px solid #e5e7eb',
                background: '#f9fafb'
              }}>
                <button
                  onClick={handlePaymentComplete}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  ✅ I've Completed Payment - Submit Booking
                </button>
                <p style={{ 
                  textAlign: 'center', 
                  fontSize: '0.8rem', 
                  color: '#6b7280',
                  marginTop: '1rem',
                  marginBottom: 0
                }}>
                  By clicking above, you confirm payment has been sent and agree to our terms.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {showSuccessModal && bookingData && (
        <BookingSuccessNotification
          bookingData={{
            performerName: bookingData.performerName,
            serviceName: bookingData.serviceName,
            eventDate: new Date().toISOString(), // Could be dynamic from form
            clientName: "Valued Client",
            bookingReference: `FE-${Date.now().toString(36).toUpperCase()}`
          }}
          onClose={handleSuccessClose}
        />
      )}
    </>
  );
};

export default PerformerCard;
