using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class UserGiaunhSe150014
{
    public int UserId { get; set; }

    public string Username { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public string? FullName { get; set; }

    public string? PhoneNumber { get; set; }

    public int RoleId { get; set; }

    public virtual ICollection<NotificationGiaunhSe150014> NotificationGiaunhSe150014s { get; set; } = new List<NotificationGiaunhSe150014>();

    public virtual ICollection<OrderGiaunhSe150014> OrderGiaunhSe150014s { get; set; } = new List<OrderGiaunhSe150014>();

    public virtual ICollection<ProductGiaunhSe150014> ProductGiaunhSe150014s { get; set; } = new List<ProductGiaunhSe150014>();

    public virtual ICollection<ReviewGiaunhSe150014> ReviewGiaunhSe150014s { get; set; } = new List<ReviewGiaunhSe150014>();

    public virtual ICollection<SwapTransactionGiaunhSe150014> SwapTransactions { get; set; } = new List<SwapTransactionGiaunhSe150014>();

    public virtual RoleGiaunhSe150014 Role { get; set; } = null!;
}
