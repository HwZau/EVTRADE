using System;
using System.Collections.Generic;

namespace EVTrade.API.Models;

public partial class NotificationGiaunhSe150014
{
    public int NotificationId { get; set; }

    public int RecipientId { get; set; }

    public string NotificationType { get; set; } = null!;

    public string Message { get; set; } = null!;

    public bool IsRead { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual UserGiaunhSe150014 Recipient { get; set; } = null!;
}
