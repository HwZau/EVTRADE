using EVTrade.API.DTOs;
using EVTrade.API.Models;
using System.Linq;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Services
{
    public class ListingService : IListingService
    {
        private readonly EVTradeDbContextGiaunhSE150014 _context;

        public ListingService(EVTradeDbContextGiaunhSE150014 context)
        {
            _context = context;
        }

        public async Task<ListingResultDto> CreateListingAsync(CreateListingDto listingDto)
        {
            var product = new ProductGiaunhSe150014
            {
                ProductName = listingDto.Title ?? string.Empty,
                Description = listingDto.Description ?? string.Empty,
                Price = listingDto.Price,
                CategoryId = 1, // default
                CreatedAt = DateTime.UtcNow,
                IsAvailable = true,
                Manufacturer = listingDto.Manufacturer,
                ModelYear = listingDto.Year,
                BatteryCapacityKwh = listingDto.BatteryCapacity,
                MileageKm = listingDto.Mileage
            };
            _context.ProductGiaunhSe150014s.Add(product);
            await _context.SaveChangesAsync();

            var data = new ListingDetailDto
            {
                Id = product.ProductId,
                Title = product.ProductName,
                Description = product.Description ?? string.Empty,
                Price = product.Price,
                Manufacturer = product.Manufacturer ?? string.Empty,
                ModelYear = product.ModelYear ?? DateTime.UtcNow.Year,
                MileageKm = product.MileageKm,
                BatteryCapacityKwh = product.BatteryCapacityKwh,
                IsAvailable = product.IsAvailable,
                CreatedAt = product.CreatedAt,
                Images = listingDto.Images ?? new List<string>(),
                CategoryName = "Default" // Will be updated when categories are implemented
            };

            return new ListingResultDto { Success = true, Message = "Created", Data = data };
        }

        public async Task<ListingResultDto> DeleteListingAsync(int id)
        {
            var product = await _context.ProductGiaunhSe150014s.FindAsync(id);
            if (product == null) return new ListingResultDto { Success = false, Message = "Not found" };
            _context.ProductGiaunhSe150014s.Remove(product);
            await _context.SaveChangesAsync();
            return new ListingResultDto { Success = true, Message = "Deleted" };
        }

        public async Task<ListingDetailDto?> GetListingByIdAsync(int id)
        {
            var product = await _context.ProductGiaunhSe150014s
                .Include(p => p.Seller)
                .Include(p => p.Category)
                .Include(p => p.ReviewGiaunhSe150014s)
                .Include(p => p.Battery)
                .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null) return null;

            // Calculate average rating and review count
            var reviews = product.ReviewGiaunhSe150014s.ToList();
            var averageRating = reviews.Any() ? reviews.Average(r => r.Rating ?? 0) : 0;
            var reviewCount = reviews.Count;

            return new ListingDetailDto
            {
                Id = product.ProductId,
                Title = product.ProductName,
                Description = product.Description ?? string.Empty,
                Price = product.Price,
                Manufacturer = product.Manufacturer ?? string.Empty,
                    Model = product.Model,
                ModelYear = product.ModelYear ?? DateTime.UtcNow.Year,
                MileageKm = product.MileageKm,
                BatteryCapacityKwh = product.BatteryCapacityKwh,
                BatteryId = product.BatteryId,
                    BatterySerialNumber = product.Battery?.SerialNumber,
                    BatteryHealth = product.Battery?.HealthStatus,
                    BatteryChargeLevel = product.Battery?.ChargeLevel,
                    BatteryStatus = product.Battery?.BatteryStatus,
                    Battery = product.Battery == null ? null : new BatteryDto
                    {
                        BatteryId = product.Battery.BatteryId,
                        SerialNumber = product.Battery.SerialNumber,
                        CapacityKwh = product.Battery.CapacityKwh,
                        HealthStatus = product.Battery.HealthStatus,
                        ChargeLevel = product.Battery.ChargeLevel,
                        CurrentLocationType = product.Battery.CurrentLocationType,
                        LocationId = product.Battery.LocationId,
                        BatteryStatus = product.Battery.BatteryStatus
                    },
                ConditionStatus = product.ConditionStatus,
                IsAvailable = product.IsAvailable,
                CreatedAt = product.CreatedAt,
                Images = new List<string>(), // TODO: Implement image storage
                CategoryName = product.Category?.CategoryName ?? string.Empty,
                AverageRating = (decimal?)averageRating,
                ReviewCount = reviewCount,
                Seller = product.Seller == null 
                    ? null 
                    : new SellerDto 
                    { 
                        Id = product.Seller.UserId,
                        Name = product.Seller.FullName ?? string.Empty,
                        Email = product.Seller.Email,
                        Phone = product.Seller.PhoneNumber
                    },
                // Attempt to attach vehicle info if product appears to be a vehicle
                Vehicle = await _context.VehicleGiaunhSe150014s
                            .Where(v => (product.ProductName != null && EF.Functions.Like(product.ProductName, "%" + v.ModelName + "%"))
                                        || (product.Model != null && EF.Functions.Like(product.Model, "%" + v.ModelName + "%"))
                            )
                            .Select(v => new VehicleDto
                            {
                                VehicleId = v.VehicleId,
                                VehiclePlate = v.VehiclePlate,
                                ModelName = v.ModelName,
                                BatteryType = v.BatteryType,
                                OwnerId = v.OwnerId
                            }).FirstOrDefaultAsync()
            };
        }

        public async Task<IEnumerable<ListingDetailDto>> GetListingsAsync(ListingQueryDto query)
        {
            var q = _context.ProductGiaunhSe150014s
                .Include(p => p.Seller)
                .Include(p => p.Category)
                .Include(p => p.ReviewGiaunhSe150014s)
                .Include(p => p.Battery)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(query.SearchTerm))
                q = q.Where(p => p.ProductName.Contains(query.SearchTerm) || 
                               (p.Description != null && p.Description.Contains(query.SearchTerm)));

            var list = await q.Skip((query.Page - 1) * query.PageSize).Take(query.PageSize).ToListAsync();
            
            return list.Select(p => {
                var reviews = p.ReviewGiaunhSe150014s.ToList();
                var averageRating = reviews.Any() ? reviews.Average(r => r.Rating ?? 0) : 0;
                var reviewCount = reviews.Count;

                return new ListingDetailDto
                {
                    Id = p.ProductId,
                    Title = p.ProductName,
                    Description = p.Description ?? string.Empty,
                    Price = p.Price,
                    Manufacturer = p.Manufacturer ?? string.Empty,
                    Model = p.Model,
                    ModelYear = p.ModelYear ?? DateTime.UtcNow.Year,
                    MileageKm = p.MileageKm,
                    BatteryCapacityKwh = p.BatteryCapacityKwh,
                    BatteryId = p.BatteryId,
                    BatterySerialNumber = p.Battery?.SerialNumber,
                    BatteryHealth = p.Battery?.HealthStatus,
                    BatteryChargeLevel = p.Battery?.ChargeLevel,
                    BatteryStatus = p.Battery?.BatteryStatus,
                    ConditionStatus = p.ConditionStatus,
                    IsAvailable = p.IsAvailable,
                    CreatedAt = p.CreatedAt,
                    Images = new List<string>(),
                    CategoryName = p.Category?.CategoryName ?? string.Empty,
                    AverageRating = (decimal?)averageRating,
                    ReviewCount = reviewCount,
                    Seller = p.Seller == null 
                        ? null 
                        : new SellerDto 
                        { 
                            Id = p.Seller.UserId,
                            Name = p.Seller.FullName ?? string.Empty,
                            Email = p.Seller.Email,
                            Phone = p.Seller.PhoneNumber
                        }
                };
            });
        }

        public async Task<ListingResultDto> UpdateListingAsync(int id, UpdateListingDto listingDto)
        {
            var product = await _context.ProductGiaunhSe150014s
                .Include(p => p.Seller)
                .Include(p => p.Category)
                .Include(p => p.ReviewGiaunhSe150014s)
                .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null) return new ListingResultDto { Success = false, Message = "Not found" };

            product.ProductName = listingDto.Title ?? product.ProductName;
            product.Description = listingDto.Description ?? product.Description;
            product.Price = listingDto.Price;
            product.Model = product.Model;  // Keep existing value since it's not in UpdateListingDto

            await _context.SaveChangesAsync();

            var reviews = product.ReviewGiaunhSe150014s.ToList();
            var averageRating = reviews.Any() ? reviews.Average(r => r.Rating ?? 0) : 0;
            var reviewCount = reviews.Count;

            return new ListingResultDto 
            { 
                Success = true, 
                Message = "Updated", 
                Data = new ListingDetailDto 
                { 
                    Id = product.ProductId,
                    Title = product.ProductName,
                    Description = product.Description ?? string.Empty,
                    Price = product.Price,
                    Manufacturer = product.Manufacturer ?? string.Empty,
                    Model = product.Model,
                    ModelYear = product.ModelYear ?? DateTime.UtcNow.Year,
                    MileageKm = product.MileageKm,
                    BatteryCapacityKwh = product.BatteryCapacityKwh,
                    ConditionStatus = product.ConditionStatus,
                    IsAvailable = product.IsAvailable,
                    CreatedAt = product.CreatedAt,
                    Images = listingDto.Images ?? new List<string>(),
                    CategoryName = product.Category?.CategoryName ?? string.Empty,
                    AverageRating = (decimal?)averageRating,
                    ReviewCount = reviewCount,
                    Seller = product.Seller == null 
                        ? null 
                        : new SellerDto 
                        { 
                            Id = product.Seller.UserId,
                            Name = product.Seller.FullName ?? string.Empty,
                            Email = product.Seller.Email,
                            Phone = product.Seller.PhoneNumber
                        }
                } 
            };
        }
    }
}