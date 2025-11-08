namespace EVTrade.API.DTOs
{
    public class ListingQueryDto
    {
        public string? SearchTerm { get; set; }
        public string? Brand { get; set; }
        public int? MinYear { get; set; }
        public int? MaxYear { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public int? MinBatteryCapacity { get; set; }
        public int? MaxBatteryCapacity { get; set; }
    public string? ListingType { get; set; } // "EV" or "Battery"
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    public string? SortBy { get; set; }
        public bool SortAscending { get; set; } = true;
    }

    public class CreateListingDto
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public string? Manufacturer { get; set; }
        public string? Model { get; set; }
        public int? Year { get; set; }
        public int? Mileage { get; set; }
        public decimal? BatteryCapacity { get; set; }
        public string? ConditionStatus { get; set; }
        public int CategoryId { get; set; }
        public List<string> Images { get; set; } = new();
    }

    public class UpdateListingDto
    {
        public string? Title { get; set; }
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public string? Manufacturer { get; set; }
        public string? Model { get; set; }
        public int? ModelYear { get; set; }
        public int? MileageKm { get; set; }
        public decimal? BatteryCapacityKwh { get; set; }
        public string? ConditionStatus { get; set; }
        public List<string> Images { get; set; } = new();
        public bool? IsAvailable { get; set; }
    }

    public class ListingDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Manufacturer { get; set; } = string.Empty;
        public string? Model { get; set; }
        public int ModelYear { get; set; }
        public int? MileageKm { get; set; }
        public decimal? BatteryCapacityKwh { get; set; }

        // Battery fields (nullable when product is a vehicle)
        public int? BatteryId { get; set; }
        public string? BatterySerialNumber { get; set; }
        public decimal? BatteryHealth { get; set; }
        public decimal? BatteryChargeLevel { get; set; }
        public string? BatteryStatus { get; set; }

        // Nested battery object for richer responses
        public BatteryDto? Battery { get; set; }

        // Vehicle fields (nullable when product is a battery)
        public int? VehicleId { get; set; }

        // Nested vehicle object
        public VehicleDto? Vehicle { get; set; }

        public string? ConditionStatus { get; set; }
        public List<string> Images { get; set; } = new();
        public bool IsAvailable { get; set; }
        public DateTime? CreatedAt { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public SellerDto? Seller { get; set; }
        public decimal? AverageRating { get; set; }
        public int ReviewCount { get; set; }
    }

    public class BatteryDto
    {
        public int BatteryId { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public decimal CapacityKwh { get; set; }
        public decimal HealthStatus { get; set; }
        public decimal ChargeLevel { get; set; }
        public string CurrentLocationType { get; set; } = string.Empty;
        public int? LocationId { get; set; }
        public string BatteryStatus { get; set; } = string.Empty;
    }

    public class VehicleDto
    {
        public int VehicleId { get; set; }
        public string VehiclePlate { get; set; } = string.Empty;
        public string? ModelName { get; set; }
        public string? BatteryType { get; set; }
        public int? OwnerId { get; set; }
    }

    public class SellerDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
    }

    public class ListingResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public ListingDetailDto? Data { get; set; }
    }
}