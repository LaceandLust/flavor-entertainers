import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

// Types and Constants
import { 
  Performer, 
  Booking, 
  Service, 
  UserProfile, 
  UserRole, 
  BookingStatus,
  PerformerStatus,
  FilterOptions,
  BookingFormData,
  Notification,
  AppState
} from './types';
import { FEATURES, APP_CONFIG, BOOKING_CONFIG, USER_ROLES } from './constants';

// Data and Services
import { 
  mockData, 
  isDemo, 
  setDemoMode, 
  getDemoUser,
  getDemoPerformers,
  getDemoBookings,
  getDemoServices
} from './mockData';

// Supabase Integration
import { useSupabaseIntegration } from './hooks/useSupabaseIntegration';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import AgeGate from './components/AgeGate';
import EntertainerCard from './components/EntertainerCard';
import EntertainerProfile from './components/EntertainerProfile';
import BookingProcess from './components/BookingProcess';
import PerformerDashboard from './components/PerformerDashboard';
import AdminDashboard from './components/AdminDashboard';
import NotificationSystem from './components/NotificationSystem';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';

// Hooks
import { useLocalStorage } from './hooks/useLocalStorage';
import { useNotifications } from './hooks/useNotifications';

function App() {
  // Core App State
  const [appState, setAppState] = useState<AppState>({
    user: null,
    isAuthenticated: false,
    authLoading: true,
    performers: [],
    bookings: [],
    services: [],
    stripPackages: [],
    communications: [],
    vettingApplications: [],
    currentView: 'home',
    isLoading: true,
    error: null,
    selectedPerformer: null,
    bookingFormData: {},
    searchState: {
      query: '',
      filters: {
        categories: [],
        locations: [],
        minRating: 0,
        maxPrice: 1000,
        availability: '',
        status: [PerformerStatus.AVAILABLE],
        sortBy: 'rating',
        sortOrder: 'desc',
      },
      results: [],
      totalResults: 0,
      isLoading: false,
      hasMore: false,
      page: 1,
    },
    demoMode: isDemo(),
    realtimeEnabled: FEATURES.realtimeUpdates,
    currentUserRole: UserRole.USER,
  });

  // Local Storage Hooks
  const [ageVerified, setAgeVerified] = useLocalStorage('age_verified', false);
  const [userPreferences, setUserPreferences] = useLocalStorage<any>('user_preferences', {});
  const [viewHistory, setViewHistory] = useLocalStorage<any[]>('view_history', []);

  // Notification System
  const { notifications, addNotification, removeNotification, clearAllNotifications } = useNotifications();

  // Supabase Integration Hook
  const supabaseIntegration = useSupabaseIntegration();

  // Initialize app based on demo mode or Supabase
  useEffect(() => {
    const initializeApp = async () => {
      try {
        setAppState(prev => ({ ...prev, isLoading: true, error: null }));

        if (appState.demoMode) {
          // Demo Mode - use mock data
          console.log('🎭 Running in Demo Mode');
          
          const demoUser = getDemoUser(UserRole.USER);
          const performers = getDemoPerformers();
          const bookings = getDemoBookings();
          const services = getDemoServices();

          setAppState(prev => ({
            ...prev,
            user: demoUser,
            isAuthenticated: true,
            authLoading: false,
            performers,
            bookings,
            services,
            stripPackages: mockData.stripPackages,
            communications: mockData.communications,
            vettingApplications: mockData.vettingApplications,
            searchState: {
              ...prev.searchState,
              results: performers,
              totalResults: performers.length,
            },
            isLoading: false,
          }));

          addNotification({
            type: 'info',
            title: 'Demo Mode Active',
            message: 'You\'re viewing demo data. Switch to live mode to access real performers.',
            autoHide: false,
          });

        } else {
          // Production Mode - use Supabase
          console.log('🚀 Running in Production Mode with Supabase');
          
          // Wait for Supabase integration to initialize
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          setAppState(prev => ({
            ...prev,
            user: supabaseIntegration.user ? {
              id: supabaseIntegration.user.id,
              email: supabaseIntegration.user.email || '',
              role: UserRole.USER,
              fullName: supabaseIntegration.user.user_metadata?.full_name || '',
              phone: supabaseIntegration.user.phone || '',
              createdAt: supabaseIntegration.user.created_at,
              updatedAt: new Date().toISOString(),
              isActive: true,
            } : null,
            isAuthenticated: supabaseIntegration.isAuthenticated,
            authLoading: false,
            performers: supabaseIntegration.performers,
            bookings: supabaseIntegration.bookings,
            services: supabaseIntegration.services,
            searchState: {
              ...prev.searchState,
              results: supabaseIntegration.performers,
              totalResults: supabaseIntegration.performers.length,
            },
            isLoading: supabaseIntegration.isLoading,
            error: supabaseIntegration.error,
          }));

          if (supabaseIntegration.error) {
            addNotification({
              type: 'error',
              title: 'Connection Error',
              message: supabaseIntegration.error,
              autoHide: false,
            });
          }
        }

      } catch (error) {
        console.error('App initialization error:', error);
        setAppState(prev => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Failed to initialize app',
        }));

        addNotification({
          type: 'error',
          title: 'Initialization Error',
          message: 'Failed to load application. Please refresh the page.',
          autoHide: false,
        });
      }
    };

    initializeApp();
  }, [appState.demoMode, supabaseIntegration.isConnected]);

  // Handle view changes
  const handleViewChange = useCallback((view: string, data?: any) => {
    setAppState(prev => ({
      ...prev,
      currentView: view,
      selectedPerformer: data?.performer || null,
      bookingFormData: data?.bookingData || {},
    }));

    // Track view history
    setViewHistory(prev => [
      { view, timestamp: new Date().toISOString(), data },
      ...prev.slice(0, 9) // Keep last 10 views
    ]);
  }, [setViewHistory]);

  // Handle performer selection
  const handlePerformerSelect = useCallback((performer: Performer) => {
    setAppState(prev => ({
      ...prev,
      selectedPerformer: performer,
      currentView: 'performer_profile',
    }));
  }, []);

  // Handle booking creation
  const handleBookingCreate = useCallback(async (bookingData: Partial<BookingFormData>) => {
    try {
      setAppState(prev => ({ ...prev, isLoading: true, error: null }));

      let newBooking: Booking;

      if (appState.demoMode) {
        // Demo mode - simulate booking creation
        newBooking = {
          BookingId: `book_demo_${Date.now()}`,
          PerformerId: bookingData.performerId!,
          PerformerName: bookingData.performerName!,
          ClientName: bookingData.clientName!,
          Email: bookingData.email!,
          Mobile: bookingData.mobile!,
          EventDate: bookingData.eventDate!,
          Time: bookingData.eventTime!,
          Address: bookingData.address!,
          BookingType: bookingData.bookingType!,
          ServiceSelection: bookingData.serviceName!,
          ServicePrice: bookingData.servicePrice!,
          Status: BookingStatus.PENDING,
          Notes: bookingData.notes || '',
          PerformerApproved: 'Pending' as any,
          AdminApproved: 'Pending' as any,
          Paid: 'Pending' as any,
          Timestamp: new Date().toISOString(),
          Duration: bookingData.duration,
          SpecialRequests: bookingData.specialRequests,
          OutfitPreferences: bookingData.outfitPreferences,
          MusicPreferences: bookingData.musicPreferences,
          ClientAge: bookingData.age,
          NumberOfGuests: bookingData.numberOfGuests,
          VenueType: bookingData.venueType,
          ParkingAvailable: bookingData.parkingAvailable,
        };

        // Add to demo bookings
        setAppState(prev => ({
          ...prev,
          bookings: [newBooking, ...prev.bookings],
          isLoading: false,
        }));

        addNotification({
          type: 'success',
          title: 'Demo Booking Created',
          message: `Your booking with ${bookingData.performerName} has been created in demo mode.`,
        });

      } else {
        // Production mode - use Supabase
        newBooking = await supabaseIntegration.createBooking(bookingData);

        addNotification({
          type: 'success',
          title: 'Booking Created',
          message: `Your booking with ${bookingData.performerName} has been submitted for review.`,
        });
      }

      // Navigate to booking confirmation
      handleViewChange('booking_confirmation', { booking: newBooking });

      return newBooking;

    } catch (error) {
      console.error('Booking creation error:', error);
      
      setAppState(prev => ({ ...prev, isLoading: false }));
      
      addNotification({
        type: 'error',
        title: 'Booking Failed',
        message: error instanceof Error ? error.message : 'Failed to create booking. Please try again.',
      });
      
      throw error;
    }
  }, [appState.demoMode, supabaseIntegration, addNotification, handleViewChange]);

  // Handle booking status updates
  const handleBookingStatusUpdate = useCallback(async (bookingId: string, newStatus: BookingStatus) => {
    try {
      if (appState.demoMode) {
        // Demo mode - update local state
        setAppState(prev => ({
          ...prev,
          bookings: prev.bookings.map(booking =>
            booking.BookingId === bookingId
              ? { ...booking, Status: newStatus }
              : booking
          ),
        }));

        addNotification({
          type: 'info',
          title: 'Demo Status Update',
          message: `Booking status updated to ${newStatus} in demo mode.`,
        });

      } else {
        // Production mode - use Supabase
        await supabaseIntegration.updateBookingStatus(bookingId, newStatus);

        addNotification({
          type: 'success',
          title: 'Status Updated',
          message: `Booking status updated to ${newStatus}.`,
        });
      }

    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update booking status. Please try again.',
      });
    }
  }, [appState.demoMode, supabaseIntegration, addNotification]);

  // Handle performer status updates
  const handlePerformerStatusUpdate = useCallback(async (performerId: string, newStatus: PerformerStatus) => {
    try {
      if (appState.demoMode) {
        // Demo mode - update local state
        setAppState(prev => ({
          ...prev,
          performers: prev.performers.map(performer =>
            performer.PerformerId === performerId
              ? { ...performer, Status: newStatus, LastUpdated: new Date().toISOString() }
              : performer
          ),
        }));

      } else {
        // Production mode - use Supabase
        await supabaseIntegration.updatePerformerStatus(performerId, newStatus);
      }

      addNotification({
        type: 'success',
        title: 'Status Updated',
        message: `Performer status updated to ${newStatus}.`,
      });

    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update performer status. Please try again.',
      });
    }
  }, [appState.demoMode, supabaseIntegration, addNotification]);

  // Handle search and filtering
  const handleSearch = useCallback((query: string, filters?: Partial<FilterOptions>) => {
    const searchFilters = filters ? { ...appState.searchState.filters, ...filters } : appState.searchState.filters;
    
    let results = appState.performers;

    // Apply text search
    if (query.trim()) {
      const searchTerm = query.toLowerCase();
      results = results.filter(performer =>
        performer.Name.toLowerCase().includes(searchTerm) ||
        performer.Bio.toLowerCase().includes(searchTerm) ||
        performer.Location.toLowerCase().includes(searchTerm) ||
        performer.Category.some(cat => cat.toLowerCase().includes(searchTerm))
      );
    }

    // Apply category filter
    if (searchFilters.categories.length > 0) {
      results = results.filter(performer =>
        performer.Category.some(cat => searchFilters.categories.includes(cat))
      );
    }

    // Apply location filter
    if (searchFilters.locations.length > 0) {
      results = results.filter(performer =>
        searchFilters.locations.some(loc => performer.Location.includes(loc))
      );
    }

    // Apply rating filter
    if (searchFilters.minRating > 0) {
      results = results.filter(performer => performer.Rating >= searchFilters.minRating);
    }

    // Apply price filter
    if (searchFilters.maxPrice < 1000) {
      results = results.filter(performer => performer.HourlyRate <= searchFilters.maxPrice);
    }

    // Apply status filter
    if (searchFilters.status.length > 0) {
      results = results.filter(performer => searchFilters.status.includes(performer.Status));
    }

    // Apply sorting
    results.sort((a, b) => {
      let comparison = 0;
      
      switch (searchFilters.sortBy) {
        case 'rating':
          comparison = b.Rating - a.Rating;
          break;
        case 'price':
          comparison = a.HourlyRate - b.HourlyRate;
          break;
        case 'name':
          comparison = a.Name.localeCompare(b.Name);
          break;
        case 'newest':
          comparison = new Date(b.LastUpdated).getTime() - new Date(a.LastUpdated).getTime();
          break;
        default:
          comparison = b.Rating - a.Rating;
      }

      return searchFilters.sortOrder === 'desc' ? comparison : -comparison;
    });

    setAppState(prev => ({
      ...prev,
      searchState: {
        ...prev.searchState,
        query,
        filters: searchFilters,
        results,
        totalResults: results.length,
        isLoading: false,
      },
    }));
  }, [appState.performers, appState.searchState.filters]);

  // Handle demo mode toggle
  const handleDemoModeToggle = useCallback(() => {
    const newDemoMode = !appState.demoMode;
    setDemoMode(newDemoMode);
    setAppState(prev => ({ ...prev, demoMode: newDemoMode, isLoading: true }));
    
    addNotification({
      type: 'info',
      title: `${newDemoMode ? 'Demo' : 'Live'} Mode Activated`,
      message: `Switched to ${newDemoMode ? 'demo data' : 'live Supabase data'}. Reloading...`,
    });

    // Reload the page to reinitialize with new mode
    setTimeout(() => window.location.reload(), 1000);
  }, [appState.demoMode, addNotification]);

  // Handle role switching (for demo/admin purposes)
  const handleRoleSwitch = useCallback((newRole: UserRole) => {
    if (appState.demoMode) {
      const newUser = getDemoUser(newRole);
      setAppState(prev => ({
        ...prev,
        user: newUser,
        currentUserRole: newRole,
      }));

      addNotification({
        type: 'info',
        title: 'Role Switched',
        message: `Now viewing as: ${USER_ROLES[newRole.toUpperCase() as keyof typeof USER_ROLES].name}`,
      });
    }
  }, [appState.demoMode, addNotification]);

  // Age gate check
  if (!ageVerified) {
    return (
      <ErrorBoundary>
        <AgeGate
          onVerified={() => setAgeVerified(true)}
          onRejected={() => window.location.href = 'https://google.com'}
        />
      </ErrorBoundary>
    );
  }

  // Loading state
  if (appState.isLoading || appState.authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-800 to-red-900">
        <LoadingSpinner 
          message={`Loading ${APP_CONFIG.name}...`}
          submessage={appState.demoMode ? 'Demo Mode' : 'Connecting to Supabase'}
        />
      </div>
    );
  }

  // Error state
  if (appState.error && !appState.demoMode) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Connection Error</h2>
          <p className="text-gray-600 mb-6">{appState.error}</p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Retry Connection
            </button>
            <button
              onClick={handleDemoModeToggle}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Switch to Demo Mode
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Main App Render
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <Header
          user={appState.user}
          currentView={appState.currentView}
          onViewChange={handleViewChange}
          onSearch={handleSearch}
          onDemoModeToggle={handleDemoModeToggle}
          onRoleSwitch={handleRoleSwitch}
          demoMode={appState.demoMode}
          currentRole={appState.currentUserRole}
          unreadCount={notifications.filter(n => !n.isRead).length}
        />

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-4 py-8">
          {/* Home View - Performer Gallery */}
          {appState.currentView === 'home' && (
            <div className="space-y-8">
              {/* Hero Section */}
              <div className="text-center py-12 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">
                  {APP_CONFIG.name}
                </h1>
                <p className="text-xl md:text-2xl mb-8 opacity-90">
                  Premium Entertainment Booking Platform
                </p>
                {appState.demoMode && (
                  <div className="inline-block bg-yellow-500 text-black px-4 py-2 rounded-full text-sm font-medium">
                    🎭 Demo Mode Active
                  </div>
                )}
              </div>

              {/* Search and Filters */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Search performers by name, location, or specialty..."
                      value={appState.searchState.query}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={() => handleViewChange('advanced_search')}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Advanced Filters
                  </button>
                </div>

                {/* Quick Filters */}
                <div className="flex flex-wrap gap-2">
                  {['dancer', 'entertainer', 'model'].map(category => (
                    <button
                      key={category}
                      onClick={() => handleSearch(appState.searchState.query, {
                        categories: appState.searchState.filters.categories.includes(category)
                          ? appState.searchState.filters.categories.filter(c => c !== category)
                          : [...appState.searchState.filters.categories, category]
                      })}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        appState.searchState.filters.categories.includes(category)
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Results Summary */}
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">
                  Available Performers ({appState.searchState.totalResults})
                </h2>
                <select
                  value={`${appState.searchState.filters.sortBy}_${appState.searchState.filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split('_');
                    handleSearch(appState.searchState.query, { sortBy: sortBy as any, sortOrder: sortOrder as any });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="rating_desc">Highest Rated</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="newest_desc">Newest First</option>
                </select>
              </div>

              {/* Performer Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {appState.searchState.results.map(performer => (
                  <EntertainerCard
                    key={performer.PerformerId}
                    performer={performer}
                    onSelect={handlePerformerSelect}
                    onViewProfile={handlePerformerSelect}
                    showQuickBook={true}
                  />
                ))}
              </div>

              {/* Empty State */}
              {appState.searchState.results.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">No performers found</h3>
                  <p className="text-gray-500 mb-4">Try adjusting your search criteria or filters</p>
                  <button
                    onClick={() => handleSearch('', {
                      categories: [],
                      locations: [],
                      minRating: 0,
                      maxPrice: 1000,
                      status: [PerformerStatus.AVAILABLE],
                    })}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Show All Performers
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Performer Profile View */}
          {appState.currentView === 'performer_profile' && appState.selectedPerformer && (
            <EntertainerProfile
              performer={appState.selectedPerformer}
              onClose={() => handleViewChange('home')}
              onBook={(performer) => handleViewChange('booking_process', { performer })}
              onMessage={(performer) => handleViewChange('messaging', { performer })}
            />
          )}

          {/* Booking Process View */}
          {appState.currentView === 'booking_process' && appState.selectedPerformer && (
            <BookingProcess
              performer={appState.selectedPerformer}
              services={appState.services}
              onComplete={handleBookingCreate}
              onCancel={() => handleViewChange('home')}
              initialData={appState.bookingFormData}
            />
          )}

          {/* Performer Dashboard */}
          {appState.currentView === 'performer_dashboard' && appState.user?.role === UserRole.PERFORMER && (
            <PerformerDashboard
              user={appState.user}
              bookings={appState.bookings.filter(b => b.PerformerId === appState.user?.id)}
              onUpdateBooking={handleBookingStatusUpdate}
              onUpdateStatus={(status) => handlePerformerStatusUpdate(appState.user?.id || '', status as PerformerStatus)}
            />
          )}

          {/* Admin Dashboard */}
          {appState.currentView === 'admin_dashboard' && appState.user?.role === UserRole.ADMIN && (
            <AdminDashboard
              user={appState.user}
              bookings={appState.bookings}
              performers={appState.performers}
              vettingApplications={appState.vettingApplications}
              onUpdateBooking={handleBookingStatusUpdate}
              onUpdatePerformer={handlePerformerStatusUpdate}
            />
          )}

          {/* Booking Confirmation View */}
          {appState.currentView === 'booking_confirmation' && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                <div className="text-green-500 text-6xl mb-6">✅</div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Booking Submitted!</h2>
                <p className="text-gray-600 mb-8">
                  Your booking request has been submitted and is now being reviewed. 
                  You'll receive updates via email and SMS.
                </p>
                <div className="space-y-4">
                  <button
                    onClick={() => handleViewChange('my_bookings')}
                    className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    View My Bookings
                  </button>
                  <button
                    onClick={() => handleViewChange('home')}
                    className="w-full bg-gray-200 text-gray-800 py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Browse More Performers
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* My Bookings View */}
          {appState.currentView === 'my_bookings' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-gray-800">My Bookings</h2>
              <div className="grid gap-6">
                {appState.bookings
                  .filter(booking => 
                    !appState.user?.id || 
                    booking.Email === appState.user?.email ||
                    (appState.demoMode && appState.user?.role === UserRole.USER)
                  )
                  .map(booking => (
                    <div key={booking.BookingId} className="bg-white rounded-lg shadow-md p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-800">
                            {booking.PerformerName}
                          </h3>
                          <p className="text-gray-600">{booking.ServiceSelection}</p>
                          <p className="text-sm text-gray-500">
                            {booking.EventDate} at {booking.Time}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            booking.Status === BookingStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                            booking.Status === BookingStatus.CONFIRMED ? 'bg-blue-100 text-blue-800' :
                            booking.Status === BookingStatus.CANCELLED ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {booking.Status}
                          </span>
                          <p className="text-lg font-bold text-gray-800 mt-2">
                            ${booking.ServicePrice}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end space-x-3">
                        <button className="px-4 py-2 text-purple-600 border border-purple-600 rounded-lg hover:bg-purple-50 transition-colors">
                          View Details
                        </button>
                        {booking.Status === BookingStatus.PENDING && (
                          <button 
                            onClick={() => handleBookingStatusUpdate(booking.BookingId, BookingStatus.CANCELLED)}
                            className="px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <Footer 
          demoMode={appState.demoMode}
          onDemoModeToggle={handleDemoModeToggle}
        />

        {/* Notification System */}
        <NotificationSystem
          notifications={notifications}
          onRemove={removeNotification}
          onClearAll={clearAllNotifications}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;