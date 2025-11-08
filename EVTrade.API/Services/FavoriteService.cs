using EVTrade.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Services;

public class FavoriteService : IFavoriteService
{
    private readonly EVTradeDbContextGiaunhSE150014 _context;
    private readonly ILogger<FavoriteService> _logger;

    public FavoriteService(EVTradeDbContextGiaunhSE150014 context, ILogger<FavoriteService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<IEnumerable<FavoriteListingGiaunhSe150014>> GetUserFavorites(int userId)
    {
        return await _context.FavoriteListings
            .Where(f => f.UserId == userId)
            .OrderByDescending(f => f.CreatedAt)
            .Include(f => f.Listing)
            .ToListAsync();
    }

    public async Task<FavoriteListingGiaunhSe150014?> AddFavorite(int userId, int listingId)
    {
        // check if listing exists
        if (!await _context.ProductGiaunhSe150014s.AnyAsync(l => l.ProductId == listingId))
        {
            throw new ArgumentException($"Listing {listingId} not found");
        }

        // check if already favorited
        var existing = await _context.FavoriteListings
            .FirstOrDefaultAsync(f => f.UserId == userId && f.ListingId == listingId);

        if (existing != null) return existing;

        var favorite = new FavoriteListingGiaunhSe150014
        {
            UserId = userId,
            ListingId = listingId,
            CreatedAt = DateTime.UtcNow
        };

        _context.FavoriteListings.Add(favorite);
        await _context.SaveChangesAsync();

        _logger.LogInformation("User {userId} favorited listing {listingId}", userId, listingId);
        return favorite;
    }

    public async Task RemoveFavorite(int userId, int listingId)
    {
        var favorite = await _context.FavoriteListings
            .FirstOrDefaultAsync(f => f.UserId == userId && f.ListingId == listingId);

        if (favorite != null)
        {
            _context.FavoriteListings.Remove(favorite);
            await _context.SaveChangesAsync();
            _logger.LogInformation("User {userId} unfavorited listing {listingId}", userId, listingId);
        }
    }

    public async Task<bool> IsFavorite(int userId, int listingId)
    {
        return await _context.FavoriteListings
            .AnyAsync(f => f.UserId == userId && f.ListingId == listingId);
    }
}