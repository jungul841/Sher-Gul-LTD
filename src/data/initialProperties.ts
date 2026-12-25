import { Property } from '../types';

export const INITIAL_PROPERTIES: Property[] = [];

const LEGACY_SAMPLE_IDS = new Set(['prop-1', 'prop-2', 'prop-3', 'prop-4']);

export const STORAGE_KEY = 'shergul_properties_v2';
export const PROPERTIES_UPDATED_EVENT = 'shergul_properties_updated';

export function normalizeProperty(raw: any): Property {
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
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const cleaned = parsed
      .map(normalizeProperty)
      .filter((p) => !LEGACY_SAMPLE_IDS.has(p.id));
    if (cleaned.length !== parsed.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
}

export function saveStoredProperties(properties: Property[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(properties));
    window.dispatchEvent(new Event(PROPERTIES_UPDATED_EVENT));
    return true;
  } catch (err) {
    console.error('Failed to save properties to localStorage', err);
    return false;
  }
}
