export interface Service {
  id: string
  category: 'waitressing' | 'strip_show' | 'specialty'
  name: string
  description: string
  rate: number
  unit: 'hour' | 'flat'
  duration?: number
  minDuration?: number
  notes?: string
  isExplicit?: boolean
}

export interface ServiceCategory {
  category: string;
  services: Service[];
}

export const services: Service[] = [
  // Waitressing Services
  {
    id: 'lingerie_waitress',
    category: 'waitressing',
    name: 'Lingerie Waitress',
    description: 'Elegant and flirty. Serves drinks in sexy lingerie.',
    rate: 110,
    unit: 'hour',
    minDuration: 1,
    notes: 'Private events only'
  },
  {
    id: 'topless_waitress',
    category: 'waitressing',
    name: 'Topless Waitress',
    description: 'Topless service for fun and cheeky vibes.',
    rate: 160,
    unit: 'hour',
    minDuration: 1,
    notes: 'Private events only'
  },
  {
    id: 'nude_waitress',
    category: 'waitressing',
    name: 'Nude Waitress',
    description: 'Bold full nude service. Great for wild private parties.',
    rate: 260,
    unit: 'hour',
    minDuration: 1,
    notes: 'Private events only'
  },
  
  // Strip Show Services
  {
    id: 'hot_cream_show',
    category: 'strip_show',
    name: 'Hot Cream Show',
    description: 'Flirty strip ending with whipped cream play.',
    rate: 380,
    unit: 'flat',
    duration: 10,
    notes: 'Includes cream + strip'
  },
  {
    id: 'pearl_show',
    category: 'strip_show',
    name: 'Pearl Show',
    description: 'G-string strip with classic pearl finish.',
    rate: 500,
    unit: 'flat',
    duration: 15,
    notes: ''
  },
  {
    id: 'toy_show',
    category: 'strip_show',
    name: 'Toy Show',
    description: 'Full nude strip with toy performance.',
    rate: 550,
    unit: 'flat',
    duration: 15,
    notes: ''
  },
  {
    id: 'pearls_vibe_cream',
    category: 'strip_show',
    name: 'Pearls, Vibe + Cream',
    description: 'All-in-one show with cream, pearls, and toy play.',
    rate: 650,
    unit: 'flat',
    duration: 20,
    notes: ''
  },
  {
    id: 'works_fruit',
    category: 'strip_show',
    name: 'Works + Fruit',
    description: 'Full XXX combo show with fruit play.',
    rate: 700,
    unit: 'flat',
    duration: 20,
    notes: 'Includes fruit and toy use'
  },
  {
    id: 'greek_show',
    category: 'strip_show',
    name: 'Greek Show',
    description: 'Explicit 40-minute show including Greek (anal). High-intensity, premium performance.',
    rate: 900,
    unit: 'flat',
    duration: 40,
    notes: 'Performer consent required. Must be booked in advance.',
    isExplicit: true
  },

  // Specialty Services
  {
    id: 'dom_show',
    category: 'specialty',
    name: 'Dom Show',
    description: 'Dominatrix-style performance with verbal degradation.',
    rate: 600,
    unit: 'flat',
    duration: 15,
    notes: 'Props must be confirmed in advance',
    isExplicit: true
  },
  {
    id: 'bdsm_duo',
    category: 'specialty',
    name: 'BDSM Duo',
    description: 'Two-performer BDSM performance with themed gear.',
    rate: 800,
    unit: 'flat',
    duration: 20,
    notes: 'Subject to performer availability',
    isExplicit: true
  }
];

export const allServices: ServiceCategory[] = [
  {
    category: "Waitressing",
    services: services.filter(s => s.category === 'waitressing')
  },
  {
    category: "Strip Shows",
    services: services.filter(s => s.category === 'strip_show')
  },
  {
    category: "Specialty Services",
    services: services.filter(s => s.category === 'specialty')
  }
];

// Helper functions
export const getServicesByCategory = (category: 'waitressing' | 'strip_show' | 'specialty') => {
  return services.filter(service => service.category === category)
}

export function getAllServiceNames(): string[] {
  return services.map(service => service.name);
}

export function getServiceByName(serviceName: string): Service | undefined {
  return services.find(s => s.name === serviceName);
}

export function getServiceById(serviceId: string): Service | undefined {
  return services.find(s => s.id === serviceId);
}

export function formatServicePrice(service: Service): string {
  if (service.unit === "hour") {
    return `$${service.rate}/hour`;
  } else {
    return `$${service.rate}${service.duration ? ` (${service.duration} min)` : ''}`;
  }
}

export function getServiceCategories(): string[] {
  return allServices.map(cat => cat.category);
}

export const formatPrice = (price: number, unit: 'hour' | 'flat') => {
  return unit === 'hour' ? `$${price}/hr` : `$${price}`;
}
