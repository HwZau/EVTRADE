using EVTrade.API.DTOs;
using EVTrade.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Services;

public class SearchService : ISearchService
{
    private readonly EVTradeDbContextGiaunhSE150014 _context;

    public SearchService(EVTradeDbContextGiaunhSE150014 context)
    {
        _context = context;
    }

    public async Task<(IEnumerable<ListingDetailDto> Items, int Total, int TotalPages)> SearchAsync(ListingQueryDto query)
    {
        var q = _context.ProductGiaunhSe150014s
            .AsNoTracking()
            .Include(p => p.Seller)
            .Include(p => p.Category)  // Explicitly include Category
            .Where(p => p.IsAvailable) // Only get available products
            .AsQueryable();

        // keyword search - use actual DB fields (Manufacturer, Category)
        if (!string.IsNullOrWhiteSpace(query.SearchTerm))
        {
            var term = query.SearchTerm.Trim().ToLower();
            q = q.Where(p => EF.Functions.Like(p.ProductName ?? "", $"%{term}%")
                         || EF.Functions.Like(p.Description ?? "", $"%{term}%")
                         || EF.Functions.Like(p.Manufacturer ?? "", $"%{term}%")
                         || (p.Category != null && EF.Functions.Like(p.Category.CategoryName ?? "", $"%{term}%")));
        }

        // Apply filters only if they have values
        if (query.MinPrice.HasValue && query.MinPrice.Value > 0)
            q = q.Where(p => p.Price >= query.MinPrice.Value);
            
        if (query.MaxPrice.HasValue && query.MaxPrice.Value > 0)
            q = q.Where(p => p.Price <= query.MaxPrice.Value);
            
        if (query.MinYear.HasValue && query.MinYear.Value > 0)
            q = q.Where(p => p.ModelYear != null && p.ModelYear >= query.MinYear.Value);
            
        if (query.MaxYear.HasValue && query.MaxYear.Value > 0)
            q = q.Where(p => p.ModelYear != null && p.ModelYear <= query.MaxYear.Value);
            
        if (!string.IsNullOrWhiteSpace(query.Brand))
            q = q.Where(p => p.Manufacturer != null && 
                EF.Functions.Like(p.Manufacturer, $"%{query.Brand.Trim()}%"));

        // Category/listing type filter
        if (!string.IsNullOrWhiteSpace(query.ListingType))
        {
            var type = query.ListingType.Trim().ToLower();
            q = q.Where(p => p.Category != null && 
                EF.Functions.Like(p.Category.CategoryName ?? "", $"%{type}%"));
        }

        // Apply default sorting if not specified
        if (string.IsNullOrWhiteSpace(query.SortBy))
        {
            q = q.OrderByDescending(p => p.CreatedAt);
        }
        else
        {
            // Apply requested sorting
            q = query.SortBy.ToLower() switch
            {
                "price" => query.SortAscending 
                    ? q.OrderBy(p => p.Price) 
                    : q.OrderByDescending(p => p.Price),
                "createdat" => query.SortAscending 
                    ? q.OrderBy(p => p.CreatedAt) 
                    : q.OrderByDescending(p => p.CreatedAt),
                _ => q.OrderByDescending(p => p.CreatedAt) // Default sort
            };
        }

        // Get total count for pagination
        var total = await q.CountAsync();
        var pageSize = Math.Max(1, query.PageSize);
        var totalPages = (int)Math.Ceiling(total / (double)pageSize);
        
        // pagination
        var skip = (Math.Max(1, query.Page) - 1) * pageSize;
        // Project only the needed fields so EF doesn't attempt to SELECT the mapped battery_id column
        var pageItems = await q.Skip(skip).Take(pageSize)
            .Select(p => new
            {
                p.ProductId,
                p.ProductName,
                p.Description,
                p.Price,
                p.Manufacturer,
                p.Model,
                p.ModelYear,
                p.MileageKm,
                p.BatteryCapacityKwh,
                p.BatteryId,
                p.ConditionStatus,
                p.IsAvailable,
                p.CreatedAt,
                CategoryName = p.Category != null ? p.Category.CategoryName : null,
                Seller = p.Seller != null ? new { p.Seller.UserId, p.Seller.FullName, p.Seller.Email, p.Seller.PhoneNumber } : null,
                Reviews = p.ReviewGiaunhSe150014s
            })
            .ToListAsync();

        var resultItems = pageItems.Select(p => {
            var reviews = (p.Reviews ?? new List<ReviewGiaunhSe150014>()).ToList();
            var averageRating = reviews.Any() ? reviews.Average(r => r.Rating ?? 0) : 0;
            var reviewCount = reviews.Count;

            {
                // Build the basic DTO
                var dto = new ListingDetailDto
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
                    ConditionStatus = p.ConditionStatus,
                    IsAvailable = p.IsAvailable,
                    CreatedAt = p.CreatedAt,
                    Images = new List<string>(),
                    CategoryName = p.CategoryName ?? string.Empty,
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

                // If product has a BatteryId, try to load battery summary
                if (p.BatteryId.HasValue)
                {
                    var b = _context.BatteryGiaunhSe150014s.AsNoTracking().FirstOrDefault(bx => bx.BatteryId == p.BatteryId.Value);
                    if (b != null)
                    {
                        dto.BatteryId = b.BatteryId;
                        dto.BatterySerialNumber = b.SerialNumber;
                        dto.BatteryHealth = b.HealthStatus;
                        dto.BatteryChargeLevel = b.ChargeLevel;
                        dto.BatteryStatus = b.BatteryStatus;
                        dto.Battery = new BatteryDto
                        {
                            BatteryId = b.BatteryId,
                            SerialNumber = b.SerialNumber,
                            CapacityKwh = b.CapacityKwh,
                            HealthStatus = b.HealthStatus,
                            ChargeLevel = b.ChargeLevel,
                            CurrentLocationType = b.CurrentLocationType,
                            LocationId = b.LocationId,
                            BatteryStatus = b.BatteryStatus
                        };
                    }
                }

                // If category name suggests a vehicle, try to attach vehicle summary (best-effort match by model name)
                if (!string.IsNullOrWhiteSpace(p.CategoryName) && p.CategoryName.ToLower().Contains("xe"))
                {
                    var v = _context.VehicleGiaunhSe150014s.AsNoTracking()
                                .FirstOrDefault(vx => (p.ProductName != null && EF.Functions.Like(p.ProductName, "%" + vx.ModelName + "%"))
                                                       || (p.Model != null && EF.Functions.Like(p.Model, "%" + vx.ModelName + "%")) );
                    if (v != null)
                    {
                        dto.VehicleId = v.VehicleId;
                        dto.Vehicle = new VehicleDto
                        {
                            VehicleId = v.VehicleId,
                            VehiclePlate = v.VehiclePlate,
                            ModelName = v.ModelName,
                            BatteryType = v.BatteryType,
                            OwnerId = v.OwnerId
                        };
                    }
                }

                return dto;
            }
        });

        return (
            Items: resultItems,
            Total: total,
            TotalPages: totalPages);
    }
}
