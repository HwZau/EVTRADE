using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class CategoryGiaunhSe150014
{
    public int CategoryId { get; set; }

    public string CategoryName { get; set; } = null!;

    public virtual ICollection<ProductGiaunhSe150014> ProductGiaunhSe150014s { get; set; } = new List<ProductGiaunhSe150014>();
}
