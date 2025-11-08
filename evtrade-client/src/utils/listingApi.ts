import { get, post, put, del } from './api';
import type { Listing } from '../types/listing';

// Chuyển đổi từ DTO sang Listing frontend
export function mapListingDtoToListing(dto: any): Listing {
  return {
    id: dto.Id ?? dto.id,
    title: dto.Title ?? dto.title,
    description: dto.Description ?? dto.description,
    price: Number(dto.Price ?? dto.price),
    manufacturer: dto.Manufacturer ?? dto.manufacturer,
    model: dto.Model ?? dto.model,
    modelYear: dto.ModelYear ?? dto.modelYear,
    mileageKm: dto.MileageKm ?? dto.mileageKm,
    batteryCapacityKwh: dto.BatteryCapacityKwh ?? dto.batteryCapacityKwh,
  batterySerialNumber: dto.BatterySerialNumber ?? dto.batterySerialNumber,
  batteryHealth: dto.BatteryHealth ?? dto.batteryHealth,
  batteryChargeLevel: dto.BatteryChargeLevel ?? dto.batteryChargeLevel,
  batteryStatus: dto.BatteryStatus ?? dto.batteryStatus,
  batteryId: dto.BatteryId ?? dto.batteryId,
  sellerId: dto.Seller?.Id ?? dto.SellerId ?? dto.sellerId,
  vehicleId: dto.VehicleId ?? dto.vehicleId,
    conditionStatus: dto.ConditionStatus ?? dto.conditionStatus,
    isAvailable: dto.IsAvailable ?? dto.isAvailable,
    // Normalize listing type and status from various DTO shapes
    listingType: dto.ListingType ?? dto.ListingTypeName ?? dto.Type ?? dto.type ?? dto.listing_type ?? dto.listingTypeName ?? dto.listingType ?? dto.listing_type_name ?? undefined,
    status: dto.Status ?? dto.StatusName ?? dto.ListingStatus ?? dto.listingStatus ?? dto.State ?? dto.state ?? dto.ConditionStatus ?? (dto.IsAvailable === false ? 'Unavailable' : dto.IsAvailable === true ? 'Available' : undefined),
    images: dto.Images ?? dto.images ?? [],
    createdAt: (dto.CreatedAt ?? dto.createdAt ?? '').toString(),
  // Server may serialize property names differently (PascalCase or camelCase).
  category: dto.CategoryName ?? dto.categoryName ?? dto.category,
    seller: dto.seller || dto.Seller ? {
      id: dto.seller?.id ?? dto.Seller?.Id ?? dto.Seller?.id,
      name: dto.seller?.name ?? dto.Seller?.Name ?? dto.Seller?.name ?? 'Unknown Seller',
      email: dto.seller?.email ?? dto.Seller?.Email ?? dto.Seller?.email,
      phone: dto.seller?.phone ?? dto.Seller?.Phone ?? dto.Seller?.phone
    } : undefined,
    averageRating: dto.AverageRating ?? dto.averageRating,
    reviewCount: dto.ReviewCount ?? dto.reviewCount
  };
}

export type ListingQuery = {
  SearchTerm?: string;
  Brand?: string;
  MinYear?: number;
  MaxYear?: number;
  MinPrice?: number;
  MaxPrice?: number;
  MinBatteryCapacity?: number;
  MaxBatteryCapacity?: number;
  ListingType?: string;
  Page?: number;
  PageSize?: number;
  SortBy?: string;
  SortAscending?: boolean;
};

export async function getListings(query?: ListingQuery) {
  // build query string
  const qs = query
    ? '?' +
      Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null && String(v) !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  const result = await get<any>(`/Listing${qs}`);
  // Map từng item sang Listing chuẩn
  return {
    ...result,
    items: Array.isArray(result.items) ? result.items.map(mapListingDtoToListing) : []
  };
}

export async function getListing(id: number | string) {
  const dto = await get<any>(`/Listing/${id}`);
  return mapListingDtoToListing(dto);
}

export async function createListing(payload: Partial<Listing> & { price: number }) {
  return post<any>('/Listing', payload);
}

export async function updateListing(id: number | string, payload: Partial<Listing>) {
  return put<any>(`/Listing/${id}`, payload);
}

export async function deleteListing(id: number | string) {
  return del<any>(`/Listing/${id}`);
}

export default { getListings, getListing, createListing, updateListing, deleteListing };
