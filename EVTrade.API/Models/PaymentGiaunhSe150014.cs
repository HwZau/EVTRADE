using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class PaymentGiaunhSe150014
{
    public int PaymentId { get; set; }

    public int OrderId { get; set; }

    public DateTime PaymentDate { get; set; }

    public decimal Amount { get; set; }

    public string? PaymentMethod { get; set; }

    public string TransactionStatus { get; set; } = null!;

    public virtual OrderGiaunhSe150014 Order { get; set; } = null!;
}
