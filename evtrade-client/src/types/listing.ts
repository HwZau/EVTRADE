export type Listing = {
  id: number;
  title: string;
  description: string;
  price: number;
  manufacturer?: string;
  model?: string;
  modelYear?: number;
  mileageKm?: number;
  batteryCapacityKwh?: number;
  batterySerialNumber?: string;
  batteryHealth?: number;
  batteryChargeLevel?: number;
  batteryStatus?: string;
  batteryId?: number;
  sellerId?: number;
  vehicleId?: number;
  conditionStatus?: string;
  // Normalized listing type (e.g., Sale, Auction) from various DTO shapes
  listingType?: string;
  // Normalized status (e.g., Available, Unavailable)
  status?: string;
  isAvailable: boolean;
  images: string[];
  createdAt: string;
  category?: string;
  seller?: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
  };
  averageRating?: number;
  reviewCount?: number;
};
