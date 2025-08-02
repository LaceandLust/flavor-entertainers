// Core Enums
export enum PerformerStatus {
    AVAILABLE = 'Available',
    UNAVAILABLE = 'Unavailable',
    ON_BREAK = 'On Break',
}

export enum BookingStatus {
    PENDING = 'Pending',
    VETTED = 'Vetted',
    APPROVED = 'Approved',
    PAID = 'Paid',
    CONFIRMED = 'Confirmed',
    CANCELLED = 'Cancelled',
    COMPLETED = 'Completed',
}

export enum ApprovalStatus {
    YES = 'Yes',
    NO = 'No',
    PENDING = 'Pending',
}

export enum VettingStatus {
    PENDING = 'Pending',
    PASSED = 'Passed',
    FAILED = 'Failed',
}

export enum UserRole {
    USER = 'user',
    PERFORMER = 'performer',
    ADMIN = 'admin',
}

export enum PaymentStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    COMPLETED = 'completed',
    FAILED = 'failed',
    REFUNDED = 'refunded',
}

// Core Interfaces
export interface Service {
    id: string;
    name: string;
    description: string;
    price: number;
    icon: React.ComponentType<any> | string;
    category?: string;
    duration?: number; // in minutes
    isPopular?: boolean;
}

export interface StripPackage {
    id: string;
    code: string;
    name: string;
    price: number;
    description: string;
    duration: number;
    features: string[];
}

export interface Performer {
    PerformerId: string;
    Name: string;
    Category: string[];
    Availability: string;
    Location: string;
    HourlyRate: number;
    WhatsApp: string;
    Status: PerformerStatus;
    ImageURL: string;
    Rating: number;
    Bio: string;
    LastUpdated: string;
    // Extended fields
    Age?: number;
    Height?: string;
    Measurements?: string;
    Languages?: string[];
    Experience?: number; // years
    Specialties?: string[];
    SocialMedia?: {
        instagram?: string;
        twitter?: string;
        onlyfans?: string;
    };
    Reviews?: PerformerReview[];
    IsVerified?: boolean;
    JoinDate?: string;
    TotalBookings?: number;
    ResponseTime?: string; // e.g., "Usually responds within 1 hour"
}

export interface PerformerReview {
    id: string;
    performerId: string;
    clientName: string;
    rating: number;
    comment: string;
    date: string;
    bookingId?: string;
    isVerified: boolean;
}

export interface Booking {
    BookingId: string;
    PerformerId: string;
    PerformerName: string;
    ClientName: string;
    Email: string;
    Mobile: string;
    EventDate: string;
    Time: string;
    Address: string;
    BookingType: 'Hourly' | 'Package';
    ServiceSelection: string;
    ServicePrice: number;
    Status: BookingStatus;
    Notes: string;
    PerformerApproved: ApprovalStatus;
    AdminApproved: ApprovalStatus;
    Paid: ApprovalStatus;
    Timestamp: string;
    // Extended fields
    Duration?: number; // in hours
    SpecialRequests?: string;
    OutfitPreferences?: string;
    MusicPreferences?: string;
    ClientAge?: number;
    NumberOfGuests?: number;
    VenueType?: string;
    ParkingAvailable?: boolean;
    PaymentMethod?: string;
    PaymentReference?: string;
    RefundAmount?: number;
    RefundReason?: string;
    CancellationReason?: string;
    CompletionNotes?: string;
    ClientRating?: number; // Performer's rating of the client
    PerformerRating?: number; // Client's rating of the performer
}

export interface VettingApplication {
    ApplicationId: string;
    BookingId: string;
    FullName: string;
    Email: string;
    Mobile: string;
    EventDate: string;
    EventAddress: string;
    EventType: string;
    Status: VettingStatus;
    Reason?: string;
    SubmissionTime: string;
    DecisionTime?: string;
    DecisionBy?: string;
    IdValid?: boolean;
    FileId?: string;
    Discrepancies?: string;
    IpAddress: string;
    Notes?: string;
    LastUpdated: string;
    ExpiryDate: string;
    CreatedBy: string;
    // Extended fields
    IdType?: string; // 'passport' | 'drivers_license' | 'government_id'
    IdNumber?: string;
    IdExpiryDate?: string;
    DateOfBirth?: string;
    VerificationLevel?: 'basic' | 'enhanced' | 'premium';
    RiskScore?: number;
    PreviousApplications?: number;
    LocationVerified?: boolean;
    PhoneVerified?: boolean;
    EmailVerified?: boolean;
}

export interface Communication {
    id: string;
    bookingId?: string;
    senderId?: string;
    recipientId?: string;
    senderName: string;
    recipientName: string;
    message: string;
    messageType: 'general' | 'booking_update' | 'payment' | 'admin' | 'system';
    isRead: boolean;
    createdAt: string;
    attachments?: string[];
    priority?: 'low' | 'normal' | 'high' | 'urgent';
}

export interface UserProfile {
    id: string;
    email: string;
    role: UserRole;
    fullName: string;
    phone?: string;
    createdAt: string;
    updatedAt: string;
    // Extended fields
    avatar?: string;
    preferences?: {
        notifications: boolean;
        emailUpdates: boolean;
        smsUpdates: boolean;
        marketingCommunications: boolean;
    };
    verificationStatus?: {
        email: boolean;
        phone: boolean;
        identity: boolean;
    };
    lastLoginAt?: string;
    isActive: boolean;
    blockedUntil?: string;
    totalBookings?: number;
    totalSpent?: number;
    memberSince?: string;
}

export interface DoNotServe {
    id: string;
    clientName?: string;
    email?: string;
    mobile?: string;
    reason: string;
    incidentDate?: string;
    reportedBy: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    // Extended fields
    severity: 'low' | 'medium' | 'high' | 'critical';
    category: 'payment' | 'behavior' | 'safety' | 'fraud' | 'other';
    evidenceFiles?: string[];
    witnessAccounts?: string[];
    resolutionNotes?: string;
    appealSubmitted?: boolean;
    appealDate?: string;
    appealStatus?: 'pending' | 'approved' | 'denied';
}

// UI State Interfaces
export interface BookingFormData {
    performerId: string;
    performerName: string;
    serviceId: string;
    serviceName: string;
    servicePrice: number;
    bookingType: 'Hourly' | 'Package';
    // Client Information
    clientName: string;
    email: string;
    mobile: string;
    age: number;
    // Event Details
    eventDate: string;
    eventTime: string;
    duration: number;
    address: string;
    venueType: string;
    numberOfGuests: number;
    parkingAvailable: boolean;
    // Preferences
    outfitPreferences: string;
    musicPreferences: string;
    specialRequests: string;
    notes: string;
    // Terms
    agreeToTerms: boolean;
    agreeToPhotos: boolean;
    over18Confirmed: boolean;
}

export interface FilterOptions {
    categories: string[];
    locations: string[];
    minRating: number;
    maxPrice: number;
    availability: string;
    status: PerformerStatus[];
    sortBy: 'rating' | 'price' | 'name' | 'newest' | 'popular';
    sortOrder: 'asc' | 'desc';
}

export interface SearchState {
    query: string;
    filters: FilterOptions;
    results: Performer[];
    totalResults: number;
    isLoading: boolean;
    hasMore: boolean;
    page: number;
}

export interface BookingStage {
    id: string;
    name: string;
    title: string;
    description: string;
    isCompleted: boolean;
    isActive: boolean;
    isOptional?: boolean;
    estimatedTime?: string; // e.g., "2-3 minutes"
}

export interface PaymentDetails {
    amount: number;
    currency: string;
    method: 'payid' | 'credit_card' | 'bank_transfer' | 'cash';
    reference?: string;
    status: PaymentStatus;
    transactionId?: string;
    paidAt?: string;
    refundedAt?: string;
    failureReason?: string;
    fees?: {
        platform: number;
        payment: number;
        total: number;
    };
}

export interface Analytics {
    bookings: {
        total: number;
        pending: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        revenue: number;
        averageBookingValue: number;
        monthlyGrowth: number;
    };
    performers: {
        total: number;
        active: number;
        topRated: Performer[];
        mostBooked: Performer[];
    };
    clients: {
        total: number;
        returning: number;
        averageAge: number;
        topLocations: string[];
    };
    revenue: {
        total: number;
        thisMonth: number;
        lastMonth: number;
        growth: number;
        byService: { [key: string]: number };
        byLocation: { [key: string]: number };
    };
}

// App State Interfaces
export interface AppState {
    // Auth
    user: UserProfile | null;
    isAuthenticated: boolean;
    authLoading: boolean;
    
    // Data
    performers: Performer[];
    bookings: Booking[];
    services: Service[];
    stripPackages: StripPackage[];
    communications: Communication[];
    vettingApplications: VettingApplication[];
    
    // UI State
    currentView: string;
    isLoading: boolean;
    error: string | null;
    selectedPerformer: Performer | null;
    bookingFormData: Partial<BookingFormData>;
    searchState: SearchState;
    
    // Settings
    demoMode: boolean;
    realtimeEnabled: boolean;
    currentUserRole: UserRole;
}

// Component Props Interfaces
export interface EntertainerCardProps {
    performer: Performer;
    onSelect: (performer: Performer) => void;
    onViewProfile: (performer: Performer) => void;
    isSelected?: boolean;
    showQuickBook?: boolean;
    compact?: boolean;
}

export interface EntertainerProfileProps {
    performer: Performer | null;
    onClose: () => void;
    onBook: (performer: Performer) => void;
    onMessage: (performer: Performer) => void;
}

export interface BookingProcessProps {
    performer: Performer | null;
    onComplete: (booking: Booking) => void;
    onCancel: () => void;
    initialData?: Partial<BookingFormData>;
}

export interface DashboardProps {
    user: UserProfile;
    bookings: Booking[];
    performers?: Performer[];
    analytics?: Analytics;
    onUpdateBooking: (bookingId: string, updates: Partial<Booking>) => void;
    onUpdatePerformer?: (performerId: string, updates: Partial<Performer>) => void;
}

// API Response Types
export interface ApiResponse<T> {
    data: T;
    success: boolean;
    message?: string;
    error?: string;
    meta?: {
        total?: number;
        page?: number;
        limit?: number;
        hasMore?: boolean;
    };
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}

// Notification Types
export interface Notification {
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    title: string;
    message: string;
    timestamp: string;
    isRead: boolean;
    actionUrl?: string;
    actionText?: string;
    autoHide?: boolean;
    duration?: number; // milliseconds
}

// Real-time Event Types
export interface RealtimeEvent {
    type: 'booking_update' | 'performer_update' | 'new_message' | 'payment_update';
    data: any;
    timestamp: string;
    userId?: string;
    bookingId?: string;
    performerId?: string;
}

// Export all types for easy importing
export type {
    ApiResponse,
    PaginatedResponse,
    Notification,
    RealtimeEvent,
    BookingFormData,
    FilterOptions,
    SearchState,
    BookingStage,
    PaymentDetails,
    Analytics,
    AppState,
    EntertainerCardProps,
    EntertainerProfileProps,
    BookingProcessProps,
    DashboardProps,
};

// Utility type helpers
export type BookingWithPerformer = Booking & {
    performer: Performer;
};

export type PerformerWithStats = Performer & {
    totalBookings: number;
    completedBookings: number;
    averageRating: number;
    responseRate: number;
    earnings: number;
};

export type BookingCalendarEvent = {
    id: string;
    title: string;
    start: Date;
    end: Date;
    booking: Booking;
    performer: Performer;
    status: BookingStatus;
    color?: string;
};