
import PerformerCard from '@/components/PerformerCard';
import { supabase } from '@/lib/supabase';
import { getDemoPerformers } from '@/mockData';
import ComplianceNotice from '../../components/ComplianceNotice';

async function getPerformers() {
  try {
    const { data, error } = await supabase.from('performers').select('*');
    if (error) {
      console.error('Error fetching performers, using demo data:', error);
      return getDemoPerformers();
    }
    return data && data.length > 0 ? data : getDemoPerformers();
  } catch (error) {
    console.error('Supabase connection failed, using demo data:', error);
    return getDemoPerformers();
  }
}

const HomePage = async () => {
  const performers = await getPerformers();

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <div className="header">
        <h1 className="logo">🍑 Flavor Entertainers</h1>
        <p className="subtitle">Professional Adult Entertainment Booking Platform</p>
        <nav className="nav">
          <a href="/" className="nav-btn active">Browse Entertainers</a>
          <a href="/services" className="nav-btn">Services & Pricing</a>
          <a href="/login" className="nav-btn">Client Login</a>
          <a href="/performer-dashboard" className="nav-btn">Performer Portal</a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="container">
        <div className="fade-in-up">
          <h2 style={{ textAlign: 'center', marginBottom: '3rem', color: 'var(--primary)' }}>
            Featured Entertainers
          </h2>
          
          <div className="grid">
            {performers.map((performer) => (
              <PerformerCard key={performer.PerformerId || performer.id} performer={performer} />
            ))}
          </div>
          
          {performers.length === 0 && (
            <div className="card" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
              <span className="card-icon">🎭</span>
              <h3 className="card-title">No Entertainers Available</h3>
              <p className="card-description">
                We're currently updating our entertainer listings. Please check back later or contact us directly.
              </p>
              <button className="btn">Contact Support</button>
            </div>
          )}
        </div>

        {/* Features Section */}
        <div style={{ marginTop: '4rem' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '3rem', color: 'var(--primary)' }}>
            Why Choose Flavor Entertainers?
          </h2>
          
          <div className="grid grid-small">
            <div className="card fade-in-up">
              <span className="card-icon">🛡️</span>
              <h3 className="card-title">Verified Professionals</h3>
              <p className="card-description">
                All entertainers are thoroughly vetted and verified for your safety and peace of mind.
              </p>
            </div>
            
            <div className="card fade-in-up">
              <span className="card-icon">🔒</span>
              <h3 className="card-title">Secure & Discreet</h3>
              <p className="card-description">
                Your privacy is our priority. All transactions and communications are completely confidential.
              </p>
            </div>
            
            <div className="card fade-in-up">
              <span className="card-icon">⭐</span>
              <h3 className="card-title">Premium Quality</h3>
              <p className="card-description">
                Only the highest quality entertainers who maintain professional standards and excellent reviews.
              </p>
            </div>
            
            <div className="card fade-in-up">
              <span className="card-icon">📱</span>
              <h3 className="card-title">Easy Booking</h3>
              <p className="card-description">
                Simple, streamlined booking process with instant confirmation and 24/7 customer support.
              </p>
            </div>
          </div>
        </div>

        {/* Compliance Notice */}
        <ComplianceNotice />
      </div>
    </div>
  );
};

export default HomePage;
