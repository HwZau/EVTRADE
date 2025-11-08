using EVTrade.API.Models;
using EVTrade.API.DTOs;

namespace EVTrade.API.Services;

public interface INotificationService
{
    Task<IEnumerable<NotificationGiaunhSe150014>> GetUserNotifications(long userId);
    Task MarkAsRead(long notificationId, long userId);
    Task MarkAllRead(long userId);
    Task SendNotificationAsync(long userId, string subject, string message);
}
