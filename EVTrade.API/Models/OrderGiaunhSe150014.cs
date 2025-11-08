using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class OrderGiaunhSe150014
{
    public int OrderId { get; set; }

    public int BuyerId { get; set; }

    public DateTime OrderDate { get; set; }

    public decimal TotalAmount { get; set; }

    public string? ShippingAddress { get; set; }

    public string OrderStatus { get; set; } = null!;

    public virtual UserGiaunhSe150014 Buyer { get; set; } = null!;

    public virtual ContractGiaunhSe150014? ContractGiaunhSe150014 { get; set; }

    public virtual ICollection<OrderItemGiaunhSe150014> OrderItemGiaunhSe150014s { get; set; } = new List<OrderItemGiaunhSe150014>();

    public virtual ICollection<PaymentGiaunhSe150014> PaymentGiaunhSe150014s { get; set; } = new List<PaymentGiaunhSe150014>();
}
