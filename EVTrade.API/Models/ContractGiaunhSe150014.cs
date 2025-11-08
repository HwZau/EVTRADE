using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class ContractGiaunhSe150014
{
    public int ContractId { get; set; }

    public int OrderId { get; set; }

    public DateTime ContractDate { get; set; }

    public string? TermsAndConditions { get; set; }

    public bool IsSignedSeller { get; set; }

    public bool IsSignedBuyer { get; set; }

    public string? ContractStatus { get; set; }

    public virtual OrderGiaunhSe150014 Order { get; set; } = null!;
}
