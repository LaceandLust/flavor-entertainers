import { useState, useEffect, useCallback } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { User } from '@supabase/supabase-js';

// Simplified interfaces for the current project
interface SupabaseIntegrationState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isConnected: boolean;
  error: string | null;
  performers: any[];
  bookings: any[];
  services: any[];
}

export function useSupabaseIntegration() {
  const [state, setState] = useState<SupabaseIntegrationState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    isConnected: false,
    error: null,
    performers: [],
    bookings: [],
    services: [],
  });

  const supabase = createClientComponentClient();

  const updateState = useCallback((updates: Partial<SupabaseIntegrationState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const handleError = useCallback((error: any, context: string) => {
    console.error(`Supabase error in ${context}:`, error);
    updateState({ 
      error: error.message || `Error in ${context}`,
      isLoading: false 
    });
  }, [updateState]);

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (error) {
          throw error;
        }

        if (mounted) {
          updateState({
            user,
            isAuthenticated: !!user,
            isLoading: false,
            isConnected: true,
            error: null,
          });
        }
      } catch (error) {
        if (mounted) {
          handleError(error, 'auth initialization');
        }
      }
    };

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (mounted) {
          updateState({
            user: session?.user || null,
            isAuthenticated: !!session?.user,
            isLoading: false,
          });
        }
      }
    );

    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, updateState, handleError]);

  // Stub methods to match the expected interface
  const createBooking = useCallback(async (bookingData: any) => {
    try {
      // For now, return a mock booking object
      // In a real implementation, this would call supabase
      const mockBooking = {
        BookingId: `booking_${Date.now()}`,
        ...bookingData,
        Status: 'PENDING',
        Timestamp: new Date().toISOString(),
      };
      
      updateState({
        bookings: [mockBooking, ...state.bookings]
      });
      
      return mockBooking;
    } catch (error) {
      handleError(error, 'create booking');
      throw error;
    }
  }, [state.bookings, updateState, handleError]);

  const updateBookingStatus = useCallback(async (bookingId: string, status: string) => {
    try {
      // Mock implementation
      updateState({
        bookings: state.bookings.map(b => 
          b.BookingId === bookingId ? { ...b, Status: status } : b
        )
      });
    } catch (error) {
      handleError(error, 'update booking status');
      throw error;
    }
  }, [state.bookings, updateState, handleError]);

  const updatePerformerStatus = useCallback(async (performerId: string, status: string) => {
    try {
      // Mock implementation
      updateState({
        performers: state.performers.map(p => 
          p.PerformerId === performerId ? { ...p, Status: status } : p
        )
      });
    } catch (error) {
      handleError(error, 'update performer status');
      throw error;
    }
  }, [state.performers, updateState, handleError]);

  return {
    ...state,
    createBooking,
    updateBookingStatus,
    updatePerformerStatus,
  };
}