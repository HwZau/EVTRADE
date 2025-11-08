using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class ProductGiaunhSe150014
{
    public int ProductId { get; set; }

    public int CategoryId { get; set; }

    public int SellerId { get; set; }

        public string ProductName { get; set; } = null!;

    public decimal Price { get; set; }

    public string? Description { get; set; }

    public string? Manufacturer { get; set; }

    public string? Model { get; set; } // Added for vehicle model name

    public int? ModelYear { get; set; }

    public decimal? BatteryCapacityKwh { get; set; }
    public int? BatteryId { get; set; }

    public string? ConditionStatus { get; set; }

    public int? MileageKm { get; set; }

    public bool IsAvailable { get; set; }    public DateTime? CreatedAt { get; set; }

    public virtual CategoryGiaunhSe150014 Category { get; set; } = null!;
    public virtual BatteryGiaunhSe150014? Battery { get; set; }

    public virtual ICollection<OrderItemGiaunhSe150014> OrderItemGiaunhSe150014s { get; set; } = new List<OrderItemGiaunhSe150014>();

    public virtual ICollection<ReviewGiaunhSe150014> ReviewGiaunhSe150014s { get; set; } = new List<ReviewGiaunhSe150014>();

    public virtual UserGiaunhSe150014 Seller { get; set; } = null!;

    public virtual ICollection<SwapTransactionGiaunhSe150014> SwapTransactions { get; set; } = new List<SwapTransactionGiaunhSe150014>();
}
