using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class BatteryGiaunhSe150014
{
    public int BatteryId { get; set; }

    public string SerialNumber { get; set; } = null!;

    public decimal CapacityKwh { get; set; }

    public decimal HealthStatus { get; set; }

    public decimal ChargeLevel { get; set; }

    public string CurrentLocationType { get; set; } = null!;

    public int? LocationId { get; set; }

    public string BatteryStatus { get; set; } = null!;
}
