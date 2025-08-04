"use client";
import { useState } from 'react';
import PerformerCard from '../../../components/PerformerCard';

// Sample performer data for testing
const samplePerformers = [
  {
    id: 'perf-001',
    name: 'Sarah',
    service: 'Lingerie Waitress',
    location: 'Perth CBD',
    status: 'available',
    available_now: true,
    image_url: 'https://via.placeholder.com/400x300/f97316/white?text=Sarah',
    rate: 250,
    rating: 4.9,
    bio: 'Professional entertainment specialist with 5+ years experience'
  },
  {
    id: 'perf-002', 
    name: 'Emma',
    service: 'Strip Show',
    location: 'Fremantle',
    status: 'available',
    available_now: true,
    image_url: 'https://via.placeholder.com/400x300/10b981/white?text=Emma',
    rate: 300,
    rating: 4.8,
    bio: 'Award-winning performer specializing in elegant entertainment'
  },
  {
    id: 'perf-003',
    name: 'Jessica',
    service: 'Pearl Show',
    location: 'Subiaco',
    status: 'busy',
    available_now: false,
    image_url: 'https://via.placeholder.com/400x300/6b7280/white?text=Jessica',
    rate: 400,
    rating: 5.0,
    bio: 'Premium entertainer for exclusive events'
  },
  {
    id: 'perf-004',
    name: 'Mia',
    service: 'Topless Waitress',
    location: 'Northbridge',
    status: 'available',
    available_now: true,
    image_url: 'https://via.placeholder.com/400x300/8b5cf6/white?text=Mia',
    rate: 200,
    rating: 4.7,
    bio: 'Friendly and professional service with a smile'
  }
];

export default function TestBookingPage() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredPerformers = samplePerformers.filter(performer => {
    if (selectedFilter === 'available') {
      return performer.available_now;
    }
    if (selectedFilter === 'premium') {
      return performer.rate >= 300;
    }
    return true;
  });

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1f2937, #374151)',
      padding: '2rem 1rem'
    }}>
      {/* Page Header */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '3rem',
        color: 'white'
      }}>
        <h1 style={{ 
          fontSize: '3rem', 
          fontWeight: '700',
          background: 'linear-gradient(135deg, #f97316, #ea580c)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '1rem'
        }}>
          🎭 Flavor Entertainers
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          opacity: 0.9,
          maxWidth: '600px',
          margin: '0 auto 2rem auto',
          lineHeight: '1.6'
        }}>
          Test the complete booking flow with vetting, payment integration, and SMS notifications
        </p>

        {/* Demo Notice */}
        <div style={{
          background: 'rgba(249, 115, 22, 0.1)',
          border: '1px solid rgba(249, 115, 22, 0.3)',
          borderRadius: '12px',
          padding: '1.5rem',
          maxWidth: '800px',
          margin: '0 auto',
          textAlign: 'left'
        }}>
          <h3 style={{ color: '#f97316', margin: '0 0 1rem 0' }}>
            🧪 Testing Features
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>✅ Book Now Button</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Click any available performer</div>
            </div>
            <div>
              <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>📝 5-Step Vetting Form</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Complete booking workflow</div>
            </div>
            <div>
              <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>💳 PayID Integration</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Your bank details configured</div>
            </div>
            <div>
              <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>📱 SMS Notifications</div>
              <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>Twilio integration ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '1rem',
        marginBottom: '3rem',
        flexWrap: 'wrap'
      }}>
        {[
          { key: 'all', label: 'All Performers', count: samplePerformers.length },
          { key: 'available', label: 'Available Now', count: samplePerformers.filter(p => p.available_now).length },
          { key: 'premium', label: 'Premium ($300+)', count: samplePerformers.filter(p => p.rate >= 300).length }
        ].map(filter => (
          <button
            key={filter.key}
            onClick={() => setSelectedFilter(filter.key)}
            style={{
              padding: '0.75rem 1.5rem',
              background: selectedFilter === filter.key 
                ? 'linear-gradient(135deg, #f97316, #ea580c)' 
                : 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: selectedFilter === filter.key 
                ? 'none' 
                : '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '25px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)'
            }}
          >
            {filter.label}
            <span style={{
              background: selectedFilter === filter.key 
                ? 'rgba(255, 255, 255, 0.2)' 
                : 'rgba(249, 115, 22, 0.2)',
              padding: '0.2rem 0.5rem',
              borderRadius: '12px',
              fontSize: '0.75rem',
              marginLeft: '0.5rem'
            }}>
              {filter.count}
            </span>
          </button>
        ))}
      </div>

      {/* Performer Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem',
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 1rem'
      }}>
        {filteredPerformers.map(performer => (
          <div key={performer.id} style={{ position: 'relative' }}>
            <PerformerCard performer={performer} />
            
            {/* Availability Indicator */}
            {performer.available_now && (
              <div style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: '600',
                zIndex: 5,
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  background: '#ffffff',
                  borderRadius: '50%',
                  animation: 'pulse 2s infinite'
                }}></span>
                Available Now
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Feature Information */}
      <div style={{
        maxWidth: '1200px',
        margin: '4rem auto 2rem auto',
        padding: '0 1rem'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '2rem',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 style={{ 
            color: 'white', 
            textAlign: 'center',
            marginBottom: '2rem',
            fontSize: '1.5rem'
          }}>
            🚀 Complete Booking System Features
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '2rem',
            color: 'white'
          }}>
            <div>
              <h4 style={{ color: '#f97316', marginBottom: '1rem' }}>📋 Vetting System</h4>
              <ul style={{ listStyle: 'none', padding: 0, lineHeight: '1.8' }}>
                <li>✅ 5-step application process</li>
                <li>✅ ID document upload & verification</li>
                <li>✅ Real-time blacklist checking</li>
                <li>✅ Age verification (18+ required)</li>
                <li>✅ Payment confirmation</li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: '#10b981', marginBottom: '1rem' }}>💳 Payment Integration</h4>
              <ul style={{ listStyle: 'none', padding: 0, lineHeight: '1.8' }}>
                <li>✅ PayID: annaivky@gmail.com</li>
                <li>✅ Bank Transfer: BSB 06 2692</li>
                <li>✅ Account: 47062803</li>
                <li>✅ Copy-to-clipboard functionality</li>
                <li>✅ Receipt upload system</li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: '#3b82f6', marginBottom: '1rem' }}>📱 Notifications</h4>
              <ul style={{ listStyle: 'none', padding: 0, lineHeight: '1.8' }}>
                <li>✅ Twilio SMS integration</li>
                <li>✅ WhatsApp via CallMeBot</li>
                <li>✅ Professional email templates</li>
                <li>✅ Admin & performer alerts</li>
                <li>✅ Multi-channel delivery</li>
              </ul>
            </div>

            <div>
              <h4 style={{ color: '#8b5cf6', marginBottom: '1rem' }}>🛡️ Security & Compliance</h4>
              <ul style={{ listStyle: 'none', padding: 0, lineHeight: '1.8' }}>
                <li>✅ Western Australia law compliant</li>
                <li>✅ Encrypted document storage</li>
                <li>✅ Comprehensive audit logging</li>
                <li>✅ DNS (Do Not Serve) system</li>
                <li>✅ Admin approval workflow</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}