import { allServices, formatServicePrice } from '../../data/services';
import ComplianceNotice from '../../../components/ComplianceNotice';

const ServicesPage = () => {
  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <div className="header">
        <h1 className="logo">🍑 Flavor Entertainers</h1>
        <p className="subtitle">Our Complete Service Menu</p>
        <nav className="nav">
          <a href="/" className="nav-btn">Browse Entertainers</a>
          <a href="/services" className="nav-btn active">Services</a>
          <a href="/login" className="nav-btn">Client Login</a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="container">
        <div className="fade-in-up">
          <h2 style={{ textAlign: 'center', marginBottom: '3rem', color: 'var(--primary)' }}>
            Professional Entertainment Services
          </h2>
          
          {allServices.map((category, categoryIndex) => (
            <div key={categoryIndex} style={{ marginBottom: '4rem' }}>
              <h3 style={{ color: 'var(--primary)', marginBottom: '2rem', fontSize: '1.5rem' }}>
                {category.category}
              </h3>
              
              <div className="grid">
                {category.services.map((service, serviceIndex) => (
                  <div key={serviceIndex} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <h4 className="card-title" style={{ margin: 0 }}>
                        {service.name}
                      </h4>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '1.1rem' }}>
                          {formatServicePrice(service)}
                        </div>
                        {service.duration && (
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                            {service.duration} minutes
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <p className="card-description">
                      {service.description}
                    </p>
                    
                    {service.notes && (
                      <div style={{ 
                        background: 'rgba(249, 115, 22, 0.1)', 
                        border: '1px solid rgba(249, 115, 22, 0.3)',
                        borderRadius: '8px',
                        padding: '0.75rem',
                        marginTop: '1rem',
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)'
                      }}>
                        <strong style={{ color: 'var(--primary)' }}>Note:</strong> {service.notes}
                      </div>
                    )}
                    
                    {service.isExplicit && (
                      <div className="status-badge status-warning" style={{ marginTop: '1rem', display: 'inline-block' }}>
                        18+ Only
                      </div>
                    )}
                    
                    <button className="btn" style={{ marginTop: '1.5rem', width: '100%' }}>
                      Book This Service
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Booking Information */}
        <div className="card" style={{ 
          marginTop: '4rem', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)'
        }}>
          <span className="card-icon">📋</span>
          <h3 className="card-title">Ready to Book?</h3>
          <p className="card-description">
            Contact us to discuss your event requirements and performer availability. 
            All services are provided by independent professional entertainers.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn">Contact Us</button>
            <button className="btn btn-secondary">Browse Performers</button>
          </div>
        </div>

        {/* Important Notes */}
        <div style={{ marginTop: '3rem', padding: '2rem', background: 'rgba(249, 115, 22, 0.05)', borderRadius: '12px', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
          <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Important Booking Information</h4>
          <ul style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            <li>All services are provided by independent professional entertainers (18+)</li>
            <li>Private events only - no public venue bookings accepted</li>
            <li>Advance booking required for all specialty services</li>
            <li>Government-issued ID verification required for all bookings</li>
            <li>Professional, respectful conduct required from all clients</li>
            <li>Zero tolerance policy for harassment or illegal activities</li>
            <li>Full payment required to confirm booking</li>
          </ul>
        </div>

        {/* Compliance Notice */}
        <ComplianceNotice />
      </div>
    </div>
  );
};

export default ServicesPage;