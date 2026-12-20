export const properties = [
  {
    id: '1',
    slug: 'grand-residence-karen',
    title: 'The Grand Residence',
    category: 'Residential',
    propertyType: 'Luxury Villa',
    listingType: 'Sale',
    location: 'Karen, Nairobi',
    county: 'Nairobi',
    price: 85000000,
    currency: 'KES',
    bedrooms: 5,
    bathrooms: 6,
    area: 520,
    description:
      'An exceptional luxury residence combining contemporary architecture, elegant interiors and beautifully landscaped outdoor spaces.',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: '2',
    slug: 'azure-heights-westlands',
    title: 'Azure Heights',
    category: 'Residential',
    propertyType: 'Luxury Apartment',
    listingType: 'Sale',
    location: 'Westlands, Nairobi',
    county: 'Nairobi',
    price: 32500000,
    currency: 'KES',
    bedrooms: 3,
    bathrooms: 3,
    area: 210,
    description:
      'A sophisticated apartment offering elegant interiors, excellent amenities and convenient access to Nairobi business districts.',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: '3',
    slug: 'modern-sanctuary-runda',
    title: 'The Modern Sanctuary',
    category: 'Residential',
    propertyType: 'Contemporary Home',
    listingType: 'Sale',
    location: 'Runda, Nairobi',
    county: 'Nairobi',
    price: 65000000,
    currency: 'KES',
    bedrooms: 4,
    bathrooms: 5,
    area: 430,
    description:
      'A contemporary family home with generous living spaces, refined finishes and a peaceful setting.',
    image:
      'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=85',
    featured: true,
  },
  {
    id: '4',
    slug: 'prime-commercial-space-kilimani',
    title: 'Prime Commercial Space',
    category: 'Commercial',
    propertyType: 'Office Space',
    listingType: 'Lease',
    location: 'Kilimani, Nairobi',
    county: 'Nairobi',
    price: 450000,
    currency: 'KES',
    bedrooms: null,
    bathrooms: 4,
    area: 350,
    description:
      'Modern commercial office accommodation in a strategic business location.',
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85',
    featured: false,
  },
  {
    id: '5',
    slug: 'development-land-kitengela',
    title: 'Development Land',
    category: 'Land',
    propertyType: 'Residential Land',
    listingType: 'Sale',
    location: 'Kitengela, Kajiado',
    county: 'Kajiado',
    price: 8500000,
    currency: 'KES',
    bedrooms: null,
    bathrooms: null,
    area: 1000,
    description:
      'A development opportunity in a growing location with access to essential infrastructure.',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85',
    featured: false,
  },
  {
    id: '6',
    slug: 'industrial-warehouse-athiriver',
    title: 'Industrial Warehouse',
    category: 'Industrial',
    propertyType: 'Warehouse',
    listingType: 'Lease',
    location: 'Athi River, Machakos',
    county: 'Machakos',
    price: 650000,
    currency: 'KES',
    bedrooms: null,
    bathrooms: 2,
    area: 1200,
    description:
      'A strategically located industrial warehouse suitable for logistics, storage and distribution.',
    image:
      'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=85',
    featured: false,
  },
]

export function formatPrice(price, listingType) {
  const formatted = new Intl.NumberFormat('en-KE', {
    maximumFractionDigits: 0,
  }).format(price)

  if (listingType === 'Lease') {
    return `KES ${formatted} / month`
  }

  return `KES ${formatted}`
}