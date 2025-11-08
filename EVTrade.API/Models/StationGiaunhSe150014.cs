using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class StationGiaunhSe150014
{
    public int StationId { get; set; }

    public string StationName { get; set; } = null!;

    public string Address { get; set; } = null!;

    public decimal? Latitude { get; set; }

    public decimal? Longitude { get; set; }

    public int TotalSlots { get; set; }

    public int AvailableSlots { get; set; }
}
