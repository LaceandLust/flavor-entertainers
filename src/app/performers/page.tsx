'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function PerformersPage() {
  const [allPerformers] = useState([
    { 
      id: 1, 
      name: 'Sophia Martinez', 
      specialties: ['Fine Dining', 'Business Events'],
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=400&fit=crop&crop=face',
      bio: 'Sophisticated companion for fine dining and cultural events',
      isAvailable: true
    },
    { 
      id: 2, 
      name: 'Isabella Chen', 
      specialties: ['Art Events', 'Wine Tasting'],
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=400&fit=crop&crop=face',
      bio: 'Creative companion who loves art galleries and wine',
      isAvailable: false
    },
    { 
      id: 3, 
      name: 'Aria Thompson', 
      specialties: ['Business Networking', 'Corporate Events'],
      image: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=300&h=400&fit=crop&crop=face',
      bio: 'Professional companion for business networking',
      isAvailable: true
    }
  ])

  // Only show available performers
  const availablePerformers = allPerformers.filter(performer => performer.isAvailable)

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #ff9a8b 0%, #fecfef 100%)',
      fontFamily: 'system-ui'
    }}>
      {/* Header */}
      <header style={{
        background: '#1a1a1a',
        padding: '20px 40px',
        borderBottom: '4px solid #ff9a8b',
        marginBottom: '40px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#ffb69a',
            textDecoration: 'none'
          }}>
            FLAV🍑R entertainers
          </Link>
          <nav style={{ display: 'flex', gap: '15px' }}>
            <Link href="/performer-dashboard" style={{
              color: '#ffb69a',
              textDecoration: 'none',
              padding: '10px 20px',
              borderRadius: '20px',
              background: 'rgba(255, 182, 154, 0.2)'
            }}>
              🎛️ Performer Dashboard
            </Link>
            <Link href="/" style={{
              color: '#ffb69a',
              textDecoration: 'none',
              padding: '10px 20px',
              borderRadius: '20px',
              background: 'rgba(255, 182, 154, 0.2)'
            }}>
              ← Home
            </Link>
          </nav>
        </div>
      </header>

      <main style={{ padding: '0 40px 40px' }}>
        {/* Live Status Banner */}
        <div style={{
          background: 'linear-gradient(45deg, #10b981, #34d399)',
          color: 'white',
          padding: '20px',
          borderRadius: '15px',
          marginBottom: '30px',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)'
        }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>
            🟢 LIVE AVAILABILITY STATUS
          </div>
          <div style={{ fontSize: '16px' }}>
            {availablePerformers.length} performer{availablePerformers.length !== 1 ? 's' : ''} available right now • Updated in real-time
          </div>
        </div>

        <h1 style={{ 
          color: '#1a1a1a', 
          fontSize: '36px', 
          marginBottom: '30px',
          textAlign: 'center',
          textShadow: '1px 1px 2px rgba(255,255,255,0.5)'
        }}>
          🍑 Available Now ({availablePerformers.length})
        </h1>

        {availablePerformers.length === 0 ? (
          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '40px',
            borderRadius: '20px',
            textAlign: 'center',
            boxShadow: '0 15px 35px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>😴</div>
            <h2 style={{ color: '#1a1a1a', marginBottom: '15px' }}>No Performers Available</h2>
            <p style={{ color: '#666', fontSize: '18px', marginBottom: '20px' }}>
              All our performers are currently unavailable. Please check back later or contact us to schedule an appointment.
            </p>
            <div style={{
              background: 'linear-gradient(45deg, #ff6b6b, #ff8e53)',
              color: 'white',
              padding: '15px 30px',
              borderRadius: '25px',
              display: 'inline-block',
              fontWeight: 'bold'
            }}>
              📱 Call us: +61 8 XXXX XXXX
            </div>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '30px',
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            {availablePerformers.map(performer => (
              <div key={performer.id} style={{ 
                background: 'rgba(255, 255, 255, 0.95)',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
                transition: 'transform 0.3s ease',
                border: '3px solid #10b981',
                position: 'relative'
              }}>
                {/* Live Available Badge */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  background: '#10b981',
                  color: 'white',
                  padding: '8px 15px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  zIndex: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <span style={{
                    width: '8px',
                    height: '8px',
                    background: 'white',
                    borderRadius: '50%',
                    animation: 'pulse 2s infinite'
                  }} />
                  AVAILABLE
                </div>

                {/* Performer Image */}
                <div style={{
                  width: '100%',
                  height: '300px',
                  background: `linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.3)), url(${performer.image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  position: 'relative'
                }}>
                  <div style={{
                    position: 'absolute',
                    bottom: '15px',
                    left: '20px',
                    color: 'white',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.7)'
                  }}>
                    <h3 style={{ 
                      fontSize: '24px', 
                      margin: '0',
                      fontWeight: 'bold'
                    }}>
                      {performer.name}
                    </h3>
                  </div>
                </div>

                {/* Performer Info */}
                <div style={{ padding: '25px' }}>
                  <p style={{ 
                    color: '#666', 
                    margin: '0 0 20px 0',
                    lineHeight: '1.6',
                    fontSize: '16px'
                  }}>
                    {performer.bio}
                  </p>

                  <div style={{ 
                    display: 'flex', 
                    gap: '10px', 
                    marginBottom: '25px',
                    flexWrap: 'wrap'
                  }}>
                    {performer.specialties.map(specialty => (
                      <span key={specialty} style={{
                        background: 'linear-gradient(45deg, #ffb69a, #fecfef)',
                        color: '#1a1a1a',
                        padding: '8px 15px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        border: '1px solid rgba(255, 107, 107, 0.3)'
                      }}>
                        {specialty}
                      </span>
                    ))}
                  </div>

                  <button style={{
                    background: 'linear-gradient(45deg, #10b981, #34d399)',
                    color: 'white',
                    padding: '15px 30px',
                    border: 'none',
                    borderRadius: '25px',
                    width: '100%',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 5px 15px rgba(16, 185, 129, 0.3)'
                  }}>
                    🍑 Book Now - Available
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
