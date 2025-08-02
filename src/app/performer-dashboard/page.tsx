'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function PerformerDashboard() {
  const [performers, setPerformers] = useState([
    { 
      id: 1, 
      name: 'Sophia Martinez', 
      specialties: ['Fine Dining', 'Business Events'],
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=400&fit=crop&crop=face',
      bio: 'Sophisticated companion for fine dining and cultural events',
      isAvailable: true,
      lastToggle: new Date().toLocaleTimeString()
    },
    { 
      id: 2, 
      name: 'Isabella Chen', 
      specialties: ['Art Events', 'Wine Tasting'],
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=400&fit=crop&crop=face',
      bio: 'Creative companion who loves art galleries and wine',
      isAvailable: false,
      lastToggle: new Date().toLocaleTimeString()
    },
    { 
      id: 3, 
      name: 'Aria Thompson', 
      specialties: ['Business Networking', 'Corporate Events'],
      image: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=300&h=400&fit=crop&crop=face',
      bio: 'Professional companion for business networking',
      isAvailable: true,
      lastToggle: new Date().toLocaleTimeString()
    }
  ])

  const toggleAvailability = (performerId: number) => {
    setPerformers(prev => prev.map(performer => 
      performer.id === performerId 
        ? { 
            ...performer, 
            isAvailable: !performer.isAvailable,
            lastToggle: new Date().toLocaleTimeString()
          }
        : performer
    ))
  }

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
          <div style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#ffb69a'
          }}>
            🍑 Performer Dashboard
          </div>
          <nav style={{ display: 'flex', gap: '15px' }}>
            <Link href="/performers" style={{
              color: '#ffb69a',
              textDecoration: 'none',
              padding: '10px 20px',
              borderRadius: '20px',
              background: 'rgba(255, 182, 154, 0.2)'
            }}>
              View Public Page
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
        <div style={{
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '25px',
          borderRadius: '20px',
          marginBottom: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ margin: '0 0 15px 0', color: '#1a1a1a' }}>📊 Availability Status</h2>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ 
              background: 'linear-gradient(45deg, #10b981, #34d399)',
              color: 'white',
              padding: '15px 25px',
              borderRadius: '15px',
              fontWeight: 'bold'
            }}>
              🟢 Available: {performers.filter(p => p.isAvailable).length}
            </div>
            <div style={{ 
              background: 'linear-gradient(45deg, #ef4444, #f87171)',
              color: 'white',
              padding: '15px 25px',
              borderRadius: '15px',
              fontWeight: 'bold'
            }}>
              🔴 Unavailable: {performers.filter(p => !p.isAvailable).length}
            </div>
          </div>
        </div>

        <h1 style={{ 
          color: '#1a1a1a', 
          fontSize: '28px', 
          marginBottom: '30px',
          textShadow: '1px 1px 2px rgba(255,255,255,0.5)'
        }}>
          🎛️ Manage Your Availability
        </h1>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '25px'
        }}>
          {performers.map(performer => (
            <div key={performer.id} style={{ 
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '20px',
              padding: '25px',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
              border: `3px solid ${performer.isAvailable ? '#10b981' : '#ef4444'}`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
                <img 
                  src={performer.image} 
                  alt={performer.name}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid #ffb69a'
                  }}
                />
                <div>
                  <h3 style={{ 
                    fontSize: '22px', 
                    margin: '0 0 5px 0',
                    color: '#1a1a1a'
                  }}>
                    {performer.name}
                  </h3>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <span style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: performer.isAvailable ? '#10b981' : '#ef4444',
                      display: 'inline-block'
                    }} />
                    <span style={{ 
                      fontWeight: 'bold',
                      color: performer.isAvailable ? '#10b981' : '#ef4444'
                    }}>
                      {performer.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
                    </span>
                  </div>
                  <p style={{ 
                    fontSize: '12px', 
                    color: '#666', 
                    margin: '5px 0 0 0' 
                  }}>
                    Last updated: {performer.lastToggle}
                  </p>
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '8px', 
                marginBottom: '20px',
                flexWrap: 'wrap'
              }}>
                {performer.specialties.map(specialty => (
                  <span key={specialty} style={{
                    background: '#f0f9ff',
                    color: '#0369a1',
                    padding: '6px 12px',
                    borderRadius: '15px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {specialty}
                  </span>
                ))}
              </div>

              <button
                onClick={() => toggleAvailability(performer.id)}
                style={{
                  background: performer.isAvailable 
                    ? 'linear-gradient(45deg, #ef4444, #f87171)' 
                    : 'linear-gradient(45deg, #10b981, #34d399)',
                  color: 'white',
                  padding: '15px 25px',
                  border: 'none',
                  borderRadius: '25px',
                  width: '100%',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
                }}
              >
                {performer.isAvailable ? '🔴 Go Unavailable' : '🟢 Go Available'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
