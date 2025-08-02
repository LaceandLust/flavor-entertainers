import React from 'react';
import { APP_CONFIG } from '../constants';

interface FooterProps {
  demoMode: boolean;
  onDemoModeToggle: () => void;
}

const Footer: React.FC<FooterProps> = ({ demoMode, onDemoModeToggle }) => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: 'Services',
      links: [
        { label: 'Browse Performers', href: '#' },
        { label: 'Private Events', href: '#' },
        { label: 'Group Bookings', href: '#' },
        { label: 'Special Packages', href: '#' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', href: '#' },
        { label: 'Contact Us', href: '#' },
        { label: 'Safety Guidelines', href: '#' },
        { label: 'Booking Process', href: '#' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Terms of Service', href: '#' },
        { label: 'Privacy Policy', href: '#' },
        { label: 'Cookie Policy', href: '#' },
        { label: 'Age Verification', href: '#' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '#' },
        { label: 'Careers', href: '#' },
        { label: 'Become a Performer', href: '#' },
        { label: 'Press Kit', href: '#' },
      ],
    },
  ];

  const socialLinks = [
    { icon: '📘', label: 'Facebook', href: '#', color: 'hover:text-blue-600' },
    { icon: '📷', label: 'Instagram', href: '#', color: 'hover:text-pink-600' },
    { icon: '🐦', label: 'Twitter', href: '#', color: 'hover:text-blue-400' },
    { icon: '💼', label: 'LinkedIn', href: '#', color: 'hover:text-blue-700' },
  ];

  return (
    <footer className="bg-gray-900 text-white">
      {/* Demo Mode Banner */}
      {demoMode && (
        <div className="bg-yellow-500 text-black py-2">
          <div className="container mx-auto px-4 flex items-center justify-center space-x-4">
            <span className="text-sm font-medium">
              🎭 You're viewing demo data. This is not a real booking platform.
            </span>
            <button
              onClick={onDemoModeToggle}
              className="text-sm bg-black text-yellow-500 px-3 py-1 rounded hover:bg-gray-800 transition-colors"
            >
              Switch to Live Mode
            </button>
          </div>
        </div>
      )}

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-2xl">🌟</span>
              <h3 className="text-xl font-bold text-white">{APP_CONFIG.name}</h3>
            </div>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Australia's premier platform for booking professional entertainment. 
              Safe, secure, and sophisticated experiences for discerning clients.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className={`text-gray-400 ${social.color} transition-colors text-xl hover:scale-110 transform`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          {footerLinks.map((section, index) => (
            <div key={index} className="lg:col-span-1">
              <h4 className="text-lg font-semibold text-white mb-4">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <a
                      href={link.href}
                      className="text-gray-400 hover:text-white transition-colors text-sm"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="max-w-md mx-auto text-center">
            <h4 className="text-lg font-semibold text-white mb-2">Stay Updated</h4>
            <p className="text-gray-400 text-sm mb-4">
              Get notified about new performers and exclusive offers
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-l-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-400"
              />
              <button className="px-6 py-2 bg-purple-600 text-white rounded-r-lg hover:bg-purple-700 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-center md:text-left">
              <p className="text-gray-400 text-sm">
                © {currentYear} {APP_CONFIG.name}. All rights reserved.
              </p>
              <p className="text-gray-500 text-xs mt-1">
                Professional entertainment services for adults 18+
              </p>
            </div>

            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">🔒</span>
                <span>SSL Secured</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-blue-500">🛡️</span>
                <span>Age Verified</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-purple-500">✅</span>
                <span>ID Checked</span>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Info (Development) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="border-t border-gray-800 pt-4 mt-4">
            <div className="text-center text-xs text-gray-500">
              <p>Development Mode | Version {APP_CONFIG.version}</p>
              {demoMode && <p>Demo Data Active | Supabase: Disconnected</p>}
              {!demoMode && <p>Live Data | Supabase: Connected</p>}
            </div>
          </div>
        )}
      </div>

      {/* Age Verification Notice */}
      <div className="bg-red-900 py-2">
        <div className="container mx-auto px-4 text-center">
          <p className="text-red-200 text-xs">
            ⚠️ ADULTS ONLY (18+) | This website contains adult content and is intended for mature audiences only.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;