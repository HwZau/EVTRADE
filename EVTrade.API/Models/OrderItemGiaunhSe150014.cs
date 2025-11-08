using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class OrderItemGiaunhSe150014
{
    public int OrderItemId { get; set; }

    public int OrderId { get; set; }

    public int ProductId { get; set; }

    public int Quantity { get; set; }

    public decimal UnitPrice { get; set; }

    public virtual OrderGiaunhSe150014 Order { get; set; } = null!;

    public virtual ProductGiaunhSe150014 Product { get; set; } = null!;
}
