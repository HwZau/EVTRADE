using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class SwapTransactionGiaunhSe150014
{
    public int SwapTransactionId { get; set; }

    public int CustomerId { get; set; }

    public int VehicleId { get; set; }

    public int StationId { get; set; }

    public DateTime TimeStart { get; set; }

    public DateTime? TimeEnd { get; set; }

    public int? BatteryOutId { get; set; }

    public int? BatteryInId { get; set; }

    public decimal SwapFee { get; set; }

    public string PaymentStatus { get; set; } = null!;

    public string TransactionStatus { get; set; } = null!;

    // Bidding properties
    public int? ListingId { get; set; }
    public int? BidderId { get; set; }
    public DateTime? BidTime { get; set; }
    public decimal? BidAmount { get; set; }
    public string? BidStatus { get; set; }

    // Navigation properties
    public virtual UserGiaunhSe150014 Customer { get; set; } = null!;
    public virtual VehicleGiaunhSe150014 Vehicle { get; set; } = null!;
    public virtual StationGiaunhSe150014 Station { get; set; } = null!;
    public virtual BatteryGiaunhSe150014? BatteryOut { get; set; }
    public virtual BatteryGiaunhSe150014? BatteryIn { get; set; }

    // Navigation property for Listing
    public virtual ProductGiaunhSe150014? Listing { get; set; }
    public virtual UserGiaunhSe150014? Bidder { get; set; }
}
