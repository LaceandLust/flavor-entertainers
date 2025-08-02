export interface Service {
  id: string
  category: 'waitressing' | 'strip_show'
  name: string
  description: string
  rate: number
  unit: 'per_hour' | 'flat_rate'
  minDuration: string
  bookingNotes?: string
  isExplicit?: boolean
}

export const services: Service[] = [
  // Waitressing Services
  {
    id: 'lingerie_waitress',
    category: 'waitressing',
    name: 'Lingerie Waitress',
    description: 'Elegant and flirty. Serves drinks in sexy lingerie.',
    rate: 11000, // $110 in cents
    unit: 'per_hour',
    minDuration: '1 hr',
    bookingNotes: 'Private events only'
  },
  {
    id: 'topless_waitress',
    category: 'waitressing',
    name: 'Topless Waitress',
    description: 'Topless service for fun and cheeky vibes.',
    rate: 16000, // $160 in cents
    unit: 'per_hour',
    minDuration: '1 hr',
    bookingNotes: 'Private events only'
  },
  {
    id: 'nude_waitress',
    category: 'waitressing',
    name: 'Nude Waitress',
    description: 'Bold full nude service. Great for wild private parties.',
    rate: 26000, // $260 in cents
    unit: 'per_hour',
    minDuration: '1 hr',
    bookingNotes: 'Private events only'
  },
  
  // Strip Show Services
  {
    id: 'hot_cream_show',
    category: 'strip_show',
    name: 'Hot Cream Show',
    description: 'Flirty strip ending with whipped cream play.',
    rate: 38000, // $380 in cents
    unit: 'flat_rate',
    minDuration: '~10 mins',
    bookingNotes: 'Includes cream + strip'
  },
  {
    id: 'pearl_show',
    category: 'strip_show',
    name: 'Pearl Show',
    description: 'G-string strip with classic pearl finish.',
    rate: 50000, // $500 in cents
    unit: 'flat_rate',
    minDuration: '~15 mins'
  },
  {
    id: 'toy_show',
    category: 'strip_show',
    name: 'Toy Show',
    description: 'Full nude strip with toy performance.',
    rate: 55000, // $550 in cents
    unit: 'flat_rate',
    minDuration: '~15 mins'
  },
  {
    id: 'pearls_vibe_cream',
    category: 'strip_show',
    name: 'Pearls, Vibe + Cream',
    description: 'All-in-one show with cream, pearls, and toy play.',
    rate: 65000, // $650 in cents
    unit: 'flat_rate',
    minDuration: '~20 mins'
  },
  {
    id: 'works_fruit',
    category: 'strip_show',
    name: 'Works + Fruit',
    description: 'Full deluxe show including cream, fruit, pearls, and toys.',
    rate: 65000, // $650 in cents
    unit: 'flat_rate',
    minDuration: '~20 mins'
  },
  {
    id: 'deluxe_works',
    category: 'strip_show',
    name: 'Deluxe Works Show',
    description: 'Full strip with squirting, toys, and body play.',
    rate: 70000, // $700 in cents
    unit: 'flat_rate',
    minDuration: '~20 mins'
  },
  {
    id: 'fisting_squirting',
    category: 'strip_show',
    name: 'Fisting Squirting',
    description: 'Extreme adult show including fisting and squirting.',
    rate: 75000, // $750 in cents
    unit: 'flat_rate',
    minDuration: '~20 mins',
    bookingNotes: 'Adults-only, explicit',
    isExplicit: true
  },
  {
    id: 'works_greek',
    category: 'strip_show',
    name: 'Works + Greek Show',
    description: 'Deluxe show plus full "Greek" toy play.',
    rate: 85000, // $850 in cents
    unit: 'flat_rate',
    minDuration: '~20 mins',
    bookingNotes: 'Adults-only, explicit',
    isExplicit: true
  },
  {
    id: 'absolute_works',
    category: 'strip_show',
    name: 'The Absolute Works',
    description: 'Everything included: toys, cream, pearls, squirting, and Greek.',
    rate: 100000, // $1000 in cents
    unit: 'flat_rate',
    minDuration: '~25 mins',
    bookingNotes: 'Premium XXX show',
    isExplicit: true
  }
]

export const getServicesByCategory = (category: 'waitressing' | 'strip_show') => {
  return services.filter(service => service.category === category)
}

export const formatPrice = (priceInCents: number, unit: 'per_hour' | 'flat_rate') => {
  const price = (priceInCents / 100).toFixed(0)
  return unit === 'per_hour' ? `$${price}/hr` : `$${price}`
}
