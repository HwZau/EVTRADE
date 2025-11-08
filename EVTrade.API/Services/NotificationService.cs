using EVTrade.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Services;

public class NotificationService : INotificationService
{
    private readonly EVTradeDbContextGiaunhSE150014 _context;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(EVTradeDbContextGiaunhSE150014 context, ILogger<NotificationService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<IEnumerable<NotificationGiaunhSe150014>> GetUserNotifications(long userId)
    {
        return await _context.NotificationGiaunhSe150014s
            .Where(n => n.RecipientId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
    }

    public async Task MarkAsRead(long notificationId, long userId)
    {
        var notification = await _context.NotificationGiaunhSe150014s
            .FirstOrDefaultAsync(n => n.NotificationId == notificationId && n.RecipientId == userId);

        if (notification != null && !notification.IsRead)
        {
            notification.IsRead = true;
            await _context.SaveChangesAsync();
            _logger.LogInformation("Notification {id} marked as read", notificationId);
        }
    }

    public async Task MarkAllRead(long userId)
    {
        var unreadNotifications = await _context.NotificationGiaunhSe150014s
            .Where(n => n.RecipientId == userId && !n.IsRead)
            .ToListAsync();

        foreach (var notification in unreadNotifications)
        {
            notification.IsRead = true;
        }

        await _context.SaveChangesAsync();
        _logger.LogInformation("All notifications marked as read for user {userId}", userId);
    }

    public async Task SendNotificationAsync(long userId, string subject, string message)
    {
        var notification = new NotificationGiaunhSe150014
        {
            RecipientId = (int)userId,
            Message = message,
            CreatedAt = DateTime.UtcNow,
            IsRead = false,
            NotificationType = "SYSTEM"
        };

        _context.NotificationGiaunhSe150014s.Add(notification);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Notification sent to user {userId}: {message}", userId, message);
    }
}
