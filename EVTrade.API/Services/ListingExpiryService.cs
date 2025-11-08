using Microsoft.Extensions.Hosting;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using EVTrade.API.Models;

namespace EVTrade.API.Services;

public class ListingExpiryService : BackgroundService
{
    private readonly IServiceProvider _services;
    private readonly TimeSpan _checkInterval = TimeSpan.FromMinutes(5);

    public ListingExpiryService(IServiceProvider services)
    {
        _services = services;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _services.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<EVTradeDbContextGiaunhSE150014>();
                var notifier = scope.ServiceProvider.GetService<INotificationService>();

                var now = DateTime.UtcNow;
                var toExpire = await db.ProductGiaunhSe150014s
                    .Where(p => p.IsAvailable && p.CreatedAt.HasValue && p.CreatedAt.Value.AddDays(30) <= now)
                    .ToListAsync(stoppingToken);

                foreach (var p in toExpire)
                {
                    p.IsAvailable = false;
                    // notify seller
                    try
                    {
                        if (notifier != null)
                            await notifier.SendNotificationAsync(p.SellerId, "Listing expired", $"Your listing '{p.ProductName}' has expired and is no longer available.");
                    }
                    catch { }
                }

                if (toExpire.Count > 0)
                    await db.SaveChangesAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                Console.WriteLine("ListingExpiryService error: " + ex.Message);
            }

            await Task.Delay(_checkInterval, stoppingToken);
        }
    }
}
