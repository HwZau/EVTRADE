using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class VehicleGiaunhSe150014
{
    public int VehicleId { get; set; }

    public int OwnerId { get; set; }

    public string VehiclePlate { get; set; } = null!;

    public string ModelName { get; set; } = null!;

    public string? BatteryType { get; set; }

    public bool IsActive { get; set; }
}
