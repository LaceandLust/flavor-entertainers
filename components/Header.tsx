import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { APP_CONFIG, USER_ROLES } from '../constants';

interface HeaderProps {
  user: UserProfile | null;
  currentView: string;
  onViewChange: (view: string, data?: any) => void;
  onSearch: (query: string) => void;
  onDemoModeToggle: () => void;
  onRoleSwitch: (role: UserRole) => void;
  demoMode: boolean;
  currentRole: UserRole;
  unreadCount: number;
}

const Header: React.FC<HeaderProps> = ({
  user,
  currentView,
  onViewChange,
  onSearch,
  onDemoModeToggle,
  onRoleSwitch,
  demoMode,
  currentRole,
  unreadCount,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    onViewChange('home');
  };

  const navigationItems = [
    { id: 'home', label: 'Browse', icon: '🎭' },
    { id: 'services', label: 'Services', icon: '💎' },
    { id: 'about', label: 'About', icon: 'ℹ️' },
    { id: 'contact', label: 'Contact', icon: '📞' },
  ];

  const userNavigationItems = user ? [
    { id: 'my_bookings', label: 'My Bookings', icon: '📅' },
    { id: 'messages', label: 'Messages', icon: '💬', badge: unreadCount },
    { id: 'profile', label: 'Profile', icon: '👤' },
    ...(user.role === UserRole.PERFORMER ? [
      { id: 'performer_dashboard', label: 'Dashboard', icon: '📊' },
    ] : []),
    ...(user.role === UserRole.ADMIN ? [
      { id: 'admin_dashboard', label: 'Admin Panel', icon: '⚙️' },
    ] : []),
  ] : [
    { id: 'login', label: 'Login', icon: '🔑' },
    { id: 'register', label: 'Sign Up', icon: '✨' },
  ];

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => onViewChange('home')}
              className="flex items-center space-x-2 text-xl font-bold text-purple-600 hover:text-purple-700 transition-colors"
            >
              <span className="text-2xl">🌟</span>
              <span className="hidden md:block">{APP_CONFIG.name}</span>
            </button>

            {/* Demo Mode Indicator */}
            {demoMode && (
              <div className="hidden md:flex items-center space-x-2">
                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                  🎭 Demo Mode
                </span>
                <button
                  onClick={onDemoModeToggle}
                  className="text-xs text-blue-600 hover:text-blue-700 underline"
                >
                  Switch to Live
                </button>
              </div>
            )}
          </div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="w-full">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search performers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-full focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-400">🔍</span>
                </div>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <span className="text-gray-400 hover:text-gray-600">✕</span>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex items-center space-x-6">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentView === item.id
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User Menu - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                >
                  <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-24 truncate">{user.fullName || user.email}</span>
                  <span className="text-xs text-gray-400">({USER_ROLES[user.role?.toUpperCase() as keyof typeof USER_ROLES]?.name || 'User'})</span>
                  <span className={isProfileMenuOpen ? 'rotate-180' : ''}>⌄</span>
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <p className="font-medium text-gray-800">{user.fullName || user.email}</p>
                      <p className="text-sm text-gray-500">{USER_ROLES[user.role?.toUpperCase() as keyof typeof USER_ROLES]?.name || 'User'}</p>
                      {demoMode && (
                        <div className="mt-2 space-y-1">
                          <p className="text-xs text-gray-400">Demo Role Switching:</p>
                          <div className="flex space-x-1">
                            {Object.entries(UserRole).map(([key, role]) => (
                              <button
                                key={role}
                                onClick={() => {
                                  onRoleSwitch(role);
                                  setIsProfileMenuOpen(false);
                                }}
                                className={`px-2 py-1 text-xs rounded ${
                                  currentRole === role
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                {USER_ROLES[role.toUpperCase() as keyof typeof USER_ROLES]?.name || role}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="py-2">
                      {userNavigationItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            onViewChange(item.id);
                            setIsProfileMenuOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600"
                        >
                          <div className="flex items-center space-x-2">
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                          </div>
                          {item.badge && item.badge > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      ))}
                      
                      <div className="border-t border-gray-200 mt-2 pt-2">
                        <button
                          onClick={() => {
                            // Handle logout
                            setIsProfileMenuOpen(false);
                          }}
                          className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <span>🚪</span>
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onViewChange('login')}
                  className="px-4 py-2 text-purple-600 hover:text-purple-700 font-medium"
                >
                  Login
                </button>
                <button
                  onClick={() => onViewChange('register')}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-purple-600 hover:bg-purple-50"
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center">
              <span className={`bg-current block transition-all duration-300 ease-out h-0.5 w-6 rounded-sm ${
                isMenuOpen ? 'rotate-45 translate-y-1' : '-translate-y-0.5'
              }`}></span>
              <span className={`bg-current block transition-all duration-300 ease-out h-0.5 w-6 rounded-sm my-0.5 ${
                isMenuOpen ? 'opacity-0' : 'opacity-100'
              }`}></span>
              <span className={`bg-current block transition-all duration-300 ease-out h-0.5 w-6 rounded-sm ${
                isMenuOpen ? '-rotate-45 -translate-y-1' : 'translate-y-0.5'
              }`}></span>
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search performers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-400">🔍</span>
                </div>
              </div>
            </form>

            {/* Mobile Navigation */}
            <nav className="space-y-2 mb-4">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onViewChange(item.id);
                    setIsMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left font-medium transition-colors ${
                    currentView === item.id
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Mobile User Menu */}
            {user && (
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center space-x-3 px-4 py-2 mb-2">
                  <div className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{user.fullName || user.email}</p>
                    <p className="text-sm text-gray-500">{USER_ROLES[user.role?.toUpperCase() as keyof typeof USER_ROLES]?.name || 'User'}</p>
                  </div>
                </div>

                <nav className="space-y-1">
                  {userNavigationItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onViewChange(item.id);
                        setIsMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 text-gray-600 hover:text-purple-600 hover:bg-purple-50"
                    >
                      <div className="flex items-center space-x-3">
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                      {item.badge && item.badge > 0 && (
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </nav>
              </div>
            )}

            {/* Demo Mode Toggle - Mobile */}
            {demoMode && (
              <div className="border-t border-gray-200 pt-4 mt-4">
                <button
                  onClick={onDemoModeToggle}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-yellow-100 text-yellow-800 rounded-lg"
                >
                  <span>🎭</span>
                  <span>Switch to Live Mode</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;