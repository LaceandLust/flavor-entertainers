// App Configuration
export const APP_CONFIG = {
    name: 'Flavor Entertainers',
    version: '1.0.0',
    description: 'Premium entertainment booking platform',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    supportEmail: 'support@flavorentertainers.com',
    adminEmail: 'admin@flavorentertainers.com',
};

// Feature Flags
export const FEATURES = {
    demoMode: process.env.NEXT_PUBLIC_DEMO_MODE === 'true',
    realtimeUpdates: process.env.NEXT_PUBLIC_ENABLE_REALTIME !== 'false',
    emailNotifications: process.env.NEXT_PUBLIC_ENABLE_EMAIL_NOTIFICATIONS !== 'false',
    smsNotifications: process.env.NEXT_PUBLIC_ENABLE_SMS_NOTIFICATIONS !== 'false',
    payidPayments: process.env.NEXT_PUBLIC_PAYID_ENABLED !== 'false',
    ageVerification: true,
    performerVerification: true,
    clientVetting: true,
    multiLanguage: false,
    darkMode: true,
    mobileApp: false,
};

// PayID Configuration
export const PAYID_CONFIG = {
    enabled: process.env.NEXT_PUBLIC_PAYID_ENABLED === 'true',
    environment: process.env.NEXT_PUBLIC_PAYID_ENVIRONMENT || 'sandbox',
    merchantId: process.env.NEXT_PUBLIC_PAYID_MERCHANT_ID || 'flavor_entertainers',
    currency: 'AUD',
    country: 'AU',
    apiUrl: process.env.NEXT_PUBLIC_PAYID_ENVIRONMENT === 'production' 
        ? 'https://api.payid.com.au' 
        : 'https://api.sandbox.payid.com.au',
    webhookUrl: `${APP_CONFIG.url}/api/webhooks/payid`,
    supportedMethods: ['payid', 'credit_card', 'bank_transfer'],
    fees: {
        payid: 0.029, // 2.9%
        creditCard: 0.033, // 3.3%
        bankTransfer: 0.015, // 1.5%
    },
    limits: {
        min: 50, // Minimum $50 AUD
        max: 5000, // Maximum $5000 AUD per transaction
        daily: 10000, // Daily limit $10,000 AUD
    },
};

// Booking Configuration
export const BOOKING_CONFIG = {
    // Time settings
    advanceBookingDays: 1, // Minimum 1 day advance booking
    maxAdvanceBookingDays: 90, // Maximum 90 days advance booking
    cancellationHours: 24, // Must cancel 24 hours in advance
    
    // Pricing
    minimumBookingAmount: 150,
    platformFeePercentage: 0.15, // 15% platform fee
    processingFeeFlat: 5, // $5 processing fee
    
    // Booking stages
    stages: [
        {
            id: 'performer_selection',
            name: 'Select Performer',
            title: 'Choose Your Entertainer',
            description: 'Browse and select from our verified performers',
            estimatedTime: '2-5 minutes',
            isOptional: false,
        },
        {
            id: 'service_selection',
            name: 'Select Service',
            title: 'Choose Your Service',
            description: 'Pick the perfect entertainment package',
            estimatedTime: '1-2 minutes',
            isOptional: false,
        },
        {
            id: 'event_details',
            name: 'Event Details',
            title: 'Event Information',
            description: 'Tell us about your event',
            estimatedTime: '3-5 minutes',
            isOptional: false,
        },
        {
            id: 'client_verification',
            name: 'Verification',
            title: 'Identity Verification',
            description: 'Quick verification for safety',
            estimatedTime: '2-3 minutes',
            isOptional: false,
        },
        {
            id: 'review_confirm',
            name: 'Review & Confirm',
            title: 'Review Your Booking',
            description: 'Confirm all details are correct',
            estimatedTime: '1-2 minutes',
            isOptional: false,
        },
        {
            id: 'payment',
            name: 'Payment',
            title: 'Secure Payment',
            description: 'Complete your booking with payment',
            estimatedTime: '2-3 minutes',
            isOptional: false,
        },
    ],
    
    // Status workflow
    statusFlow: {
        'Pending': ['Vetted', 'Cancelled'],
        'Vetted': ['Approved', 'Cancelled'],
        'Approved': ['Paid', 'Cancelled'],
        'Paid': ['Confirmed', 'Cancelled'],
        'Confirmed': ['Completed', 'Cancelled'],
        'Completed': [],
        'Cancelled': [],
    },
    
    // Auto-transitions
    autoTransitions: {
        pendingToVettedHours: 24, // Auto-vet after 24 hours for returning clients
        approvedToExpiredHours: 48, // Cancel if not paid within 48 hours
        confirmedReminderHours: 24, // Send reminder 24 hours before event
    },
};

// User Roles and Permissions
export const USER_ROLES = {
    USER: {
        name: 'Client',
        permissions: [
            'view_performers',
            'create_booking',
            'view_own_bookings',
            'update_own_profile',
            'cancel_own_bookings',
            'rate_performers',
            'send_messages',
        ],
    },
    PERFORMER: {
        name: 'Performer',
        permissions: [
            'view_own_bookings',
            'approve_bookings',
            'reject_bookings',
            'update_own_profile',
            'update_availability',
            'view_earnings',
            'send_messages',
            'upload_photos',
        ],
    },
    ADMIN: {
        name: 'Administrator',
        permissions: [
            'view_all_data',
            'manage_users',
            'manage_performers',
            'manage_bookings',
            'process_vetting',
            'manage_payments',
            'view_analytics',
            'send_notifications',
            'manage_system_settings',
            'access_admin_panel',
        ],
    },
};

// Performer Categories
export const PERFORMER_CATEGORIES = [
    {
        id: 'dancer',
        name: 'Dancer',
        description: 'Professional dancers specializing in various dance styles',
        icon: '💃',
        color: '#FF6B9D',
    },
    {
        id: 'entertainer',
        name: 'Entertainer',
        description: 'General entertainers for parties and events',
        icon: '🎭',
        color: '#4ECDC4',
    },
    {
        id: 'model',
        name: 'Model',
        description: 'Professional models with entertainment experience',
        icon: '📸',
        color: '#45B7D1',
    },
    {
        id: 'actress',
        name: 'Actress',
        description: 'Trained actresses offering themed performances',
        icon: '🎬',
        color: '#96CEB4',
    },
    {
        id: 'singer',
        name: 'Singer',
        description: 'Vocalists who combine singing with entertainment',
        icon: '🎤',
        color: '#FECA57',
    },
    {
        id: 'fetish',
        name: 'Specialty',
        description: 'Specialized performers for specific requests',
        icon: '🌟',
        color: '#FF9FF3',
    },
];

// Location Settings
export const LOCATIONS = {
    primary: [
        'Sydney, NSW',
        'Melbourne, VIC',
        'Brisbane, QLD',
        'Perth, WA',
        'Adelaide, SA',
        'Canberra, ACT',
        'Gold Coast, QLD',
        'Newcastle, NSW',
    ],
    states: [
        { code: 'NSW', name: 'New South Wales' },
        { code: 'VIC', name: 'Victoria' },
        { code: 'QLD', name: 'Queensland' },
        { code: 'WA', name: 'Western Australia' },
        { code: 'SA', name: 'South Australia' },
        { code: 'TAS', name: 'Tasmania' },
        { code: 'ACT', name: 'Australian Capital Territory' },
        { code: 'NT', name: 'Northern Territory' },
    ],
    timezone: 'Australia/Sydney',
};

// Validation Rules
export const VALIDATION = {
    performer: {
        nameMinLength: 2,
        nameMaxLength: 50,
        bioMaxLength: 1000,
        minHourlyRate: 100,
        maxHourlyRate: 1000,
        minAge: 18,
        maxAge: 65,
        requiredFields: ['name', 'category', 'location', 'hourlyRate'],
    },
    booking: {
        nameMinLength: 2,
        nameMaxLength: 50,
        emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phoneRegex: /^\+?61[0-9]{9}$/,
        minAge: 18,
        maxAge: 99,
        addressMaxLength: 200,
        notesMaxLength: 500,
        minDuration: 0.5, // 30 minutes
        maxDuration: 8, // 8 hours
        requiredFields: ['clientName', 'email', 'mobile', 'eventDate', 'eventTime', 'address'],
    },
    file: {
        maxSize: 5 * 1024 * 1024, // 5MB
        allowedTypes: [
            'image/jpeg',
            'image/png',
            'image/gif',
            'application/pdf',
        ],
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.pdf'],
    },
};

// UI Constants
export const UI = {
    // Breakpoints (Tailwind CSS compatible)
    breakpoints: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
    },
    
    // Animation durations
    animations: {
        fast: '150ms',
        normal: '300ms',
        slow: '500ms',
    },
    
    // Colors (Tailwind CSS compatible)
    colors: {
        primary: {
            50: '#fdf2f8',
            100: '#fce7f3',
            500: '#ec4899',
            600: '#db2777',
            700: '#be185d',
            900: '#831843',
        },
        secondary: {
            50: '#f0f9ff',
            100: '#e0f2fe',
            500: '#06b6d4',
            600: '#0891b2',
            700: '#0e7490',
            900: '#164e63',
        },
    },
    
    // Grid and spacing
    grid: {
        maxWidth: '1280px',
        gutter: '1.5rem',
        columns: 12,
    },
    
    // Component sizes
    components: {
        header: {
            height: '4rem',
        },
        footer: {
            height: '6rem',
        },
        sidebar: {
            width: '16rem',
            collapsedWidth: '4rem',
        },
        card: {
            borderRadius: '0.75rem',
            shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        },
    },
};

// API Configuration
export const API = {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || '/api',
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000, // 1 second
    
    endpoints: {
        auth: {
            login: '/auth/login',
            logout: '/auth/logout',
            register: '/auth/register',
            profile: '/auth/profile',
            refresh: '/auth/refresh',
        },
        performers: {
            list: '/performers',
            detail: '/performers/:id',
            create: '/performers',
            update: '/performers/:id',
            delete: '/performers/:id',
            search: '/performers/search',
            availability: '/performers/:id/availability',
        },
        bookings: {
            list: '/bookings',
            detail: '/bookings/:id',
            create: '/bookings',
            update: '/bookings/:id',
            cancel: '/bookings/:id/cancel',
            status: '/bookings/:id/status',
        },
        payments: {
            create: '/payments',
            webhook: '/payments/webhook',
            refund: '/payments/:id/refund',
        },
        vetting: {
            submit: '/vetting',
            status: '/vetting/:id',
            approve: '/vetting/:id/approve',
            reject: '/vetting/:id/reject',
        },
        communications: {
            list: '/communications',
            send: '/communications',
            markRead: '/communications/:id/read',
        },
        analytics: {
            overview: '/analytics/overview',
            bookings: '/analytics/bookings',
            revenue: '/analytics/revenue',
            performers: '/analytics/performers',
        },
    },
};

// Error Messages
export const ERROR_MESSAGES = {
    generic: 'Something went wrong. Please try again.',
    network: 'Network error. Please check your connection.',
    unauthorized: 'You are not authorized to perform this action.',
    forbidden: 'Access denied.',
    notFound: 'The requested resource was not found.',
    validation: 'Please check your input and try again.',
    payment: 'Payment processing failed. Please try again.',
    booking: 'Booking could not be processed. Please try again.',
    upload: 'File upload failed. Please try again.',
    connection: 'Unable to connect to the server.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
    bookingCreated: 'Booking created successfully!',
    paymentCompleted: 'Payment completed successfully!',
    profileUpdated: 'Profile updated successfully!',
    statusUpdated: 'Status updated successfully!',
    messagesSent: 'Message sent successfully!',
    fileUploaded: 'File uploaded successfully!',
    vettingSubmitted: 'Verification submitted successfully!',
};

// Date and Time Formats
export const DATE_FORMATS = {
    display: 'DD/MM/YYYY',
    displayWithTime: 'DD/MM/YYYY HH:mm',
    api: 'YYYY-MM-DD',
    apiWithTime: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
    time: 'HH:mm',
    readable: 'dddd, MMMM D, YYYY',
    readableWithTime: 'dddd, MMMM D, YYYY [at] h:mm A',
};

// Notification Settings
export const NOTIFICATIONS = {
    defaultDuration: 5000, // 5 seconds
    types: {
        info: {
            color: '#3B82F6',
            icon: 'ℹ️',
        },
        success: {
            color: '#10B981',
            icon: '✅',
        },
        warning: {
            color: '#F59E0B',
            icon: '⚠️',
        },
        error: {
            color: '#EF4444',
            icon: '❌',
        },
    },
    positions: [
        'top-right',
        'top-left',
        'bottom-right',
        'bottom-left',
        'top-center',
        'bottom-center',
    ],
};

// Storage Keys (for localStorage/sessionStorage)
export const STORAGE_KEYS = {
    user: 'flavor_user',
    auth: 'flavor_auth',
    theme: 'flavor_theme',
    language: 'flavor_language',
    preferences: 'flavor_preferences',
    demoMode: 'flavor_demo_mode',
    bookingDraft: 'flavor_booking_draft',
    searchFilters: 'flavor_search_filters',
};

// Export all constants as a single object for easy importing
export const CONSTANTS = {
    APP_CONFIG,
    FEATURES,
    PAYID_CONFIG,
    BOOKING_CONFIG,
    USER_ROLES,
    PERFORMER_CATEGORIES,
    LOCATIONS,
    VALIDATION,
    UI,
    API,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    DATE_FORMATS,
    NOTIFICATIONS,
    STORAGE_KEYS,
};

export default CONSTANTS;