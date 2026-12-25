export interface Property {
  id: string;
  title: string;
  address: string;
  postcode: string;
  rentPcm: number;
  deposit: number;
  bedrooms: number;
  bathrooms: number;
  propertyType: 'House' | 'Apartment' | 'Terraced' | 'Semi-Detached' | 'Detached' | 'Studio';
  furnishing: 'Furnished' | 'Unfurnished';
  availableFrom: string;
  status: 'Available' | 'Let Agreed' | 'Under Offer';
  description: string;
  features: string[];
  photos: string[];
  dateAdded: string;
}

export type PropertyFilter = {
  search: string;
  minBeds: string;
  maxRent: string;
  propertyType: string;
  furnishing: string;
  status: string;
  sortBy: 'newest' | 'price-asc' | 'price-desc';
};
