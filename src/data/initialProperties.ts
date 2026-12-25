import { Property } from '../types';

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'prop-1',
    title: 'Contemporary 3-Bed Semi-Detached Family Home',
    address: 'Emm Lane, Heaton, Bradford',
    postcode: 'BD9 4JN',
    rentPcm: 1200,
    deposit: 1380,
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'Semi-Detached',
    furnishing: 'Unfurnished',
    availableFrom: 'Available Now',
    status: 'Available',
    description: 'A beautifully presented three-bedroom semi-detached residence located in the leafy, sought-after suburb of Heaton. Boasting a spacious contemporary kitchen-diner, private landscaped rear garden, and off-street driveway parking. Walking distance to Lister Park and local schools.',
    features: [
      'Private enclosed garden',
      'Driveway parking for 2 cars',
      'Modern open-plan kitchen/diner',
      'Gas central heating & double glazing',
      'Master bedroom with en-suite'
    ],
    photos: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
    dateAdded: '2026-08-15'
  },
  {
    id: 'prop-2',
    title: 'Luxury 2-Bedroom Riverside Mill Apartment',
    address: 'Victoria Road, Saltaire, Shipley',
    postcode: 'BD18 3LA',
    rentPcm: 895,
    deposit: 1030,
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'Apartment',
    furnishing: 'Furnished',
    availableFrom: 'Available from 1st Oct',
    status: 'Available',
    description: 'Immaculately presented two-bedroom apartment situated within a prestigious heritage mill conversion in UNESCO World Heritage Saltaire. Features exposed architectural brickwork, high ceilings, integrated appliances, and secure fob-entry intercom.',
    features: [
      'Original exposed brick features',
      'Integrated Bosch appliances',
      '2 minutes walk to Saltaire Train Station',
      'Allocated secure parking space',
      'High-speed broadband ready'
    ],
    photos: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80'],
    dateAdded: '2026-08-28'
  },
  {
    id: 'prop-3',
    title: 'Spacious 4-Bedroom Executive Detached Residence',
    address: 'Stoney Ridge Avenue, Allerton, Bradford',
    postcode: 'BD15 7AD',
    rentPcm: 1650,
    deposit: 1900,
    bedrooms: 4,
    bathrooms: 3,
    propertyType: 'Detached',
    furnishing: 'Unfurnished',
    availableFrom: 'Available Now',
    status: 'Available',
    description: 'Exceptional executive detached family home providing extensive living accommodation. Offers two versatile reception rooms, a premium quartz-counter kitchen, utility room, four double bedrooms, and double garage. Perfect for discerning professional families.',
    features: [
      'Four double bedrooms',
      'Double garage & multi-car drive',
      'Two en-suite shower rooms',
      'Generous south-facing lawned garden'
    ],
    photos: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'],
    dateAdded: '2026-09-01'
  },
  {
    id: 'prop-4',
    title: 'Characterful 2-Bedroom Yorkshire Stone Cottage',
    address: 'Main Street, Bingley',
    postcode: 'BD16 2HZ',
    rentPcm: 950,
    deposit: 1095,
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'Terraced',
    furnishing: 'Furnished',
    availableFrom: 'Let Agreed',
    status: 'Let Agreed',
    description: 'A charming period stone cottage blending traditional character with modern comforts. Cosy lounge with feature fireplace, shaker-style kitchen, sunny paved courtyard, and short stroll to Bingley canal walks and transport links.',
    features: [
      'Traditional Yorkshire stone build',
      'Low maintenance paved patio courtyard',
      'Gas central heating with smart thermostat',
      'Close to local amenities and rail links'
    ],
    photos: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80'],
    dateAdded: '2026-07-20'
  }
];

export const STORAGE_KEY = 'shergul_available_properties';

function normalizeProperty(raw: any): Property {
  const photos: string[] = Array.isArray(raw.photos)
    ? raw.photos.filter((p: unknown): p is string => typeof p === 'string' && p.length > 0)
    : typeof raw.imageUrl === 'string' && raw.imageUrl.length > 0
    ? [raw.imageUrl]
    : [];

  return {
    id: String(raw.id || `prop-${Date.now()}`),
    title: String(raw.title || ''),
    address: String(raw.address || ''),
    postcode: String(raw.postcode || ''),
    rentPcm: Number(raw.rentPcm) || 0,
    deposit: Number(raw.deposit) || 0,
    bedrooms: Number(raw.bedrooms) || 1,
    bathrooms: Number(raw.bathrooms) || 1,
    propertyType: raw.propertyType || 'House',
    furnishing: raw.furnishing === 'Furnished' ? 'Furnished' : 'Unfurnished',
    availableFrom: String(raw.availableFrom || 'Available Now'),
    status: raw.status === 'Let Agreed' || raw.status === 'Under Offer' ? raw.status : 'Available',
    description: String(raw.description || ''),
    features: Array.isArray(raw.features) ? raw.features.map(String) : [],
    photos,
    dateAdded: String(raw.dateAdded || new Date().toISOString().split('T')[0]),
  };
}

export function getStoredProperties(): Property[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PROPERTIES));
      return INITIAL_PROPERTIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PROPERTIES));
      return INITIAL_PROPERTIES;
    }
    return parsed.map(normalizeProperty);
  } catch {
    return INITIAL_PROPERTIES;
  }
}

export function saveStoredProperties(properties: Property[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
    return true;
  } catch (err) {
    console.error('Failed to save properties to localStorage', err);
    return false;
  }
}
