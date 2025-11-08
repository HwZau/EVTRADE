using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class ReviewGiaunhSe150014
{
    public int ReviewId { get; set; }

    public int ProductId { get; set; }

    public int UserId { get; set; }

    public int? Rating { get; set; }

    public string? Comment { get; set; }

    public DateTime? ReviewDate { get; set; }

    public virtual ProductGiaunhSe150014 Product { get; set; } = null!;

    public virtual UserGiaunhSe150014 User { get; set; } = null!;
}
