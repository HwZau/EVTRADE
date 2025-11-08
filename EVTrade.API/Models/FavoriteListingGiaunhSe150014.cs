using System;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Models;

[Index(nameof(UserId), nameof(ListingId), IsUnique = true)]
public class FavoriteListingGiaunhSe150014
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Links
    public required int UserId { get; set; }
    public UserGiaunhSe150014? User { get; set; }

    // Keep the public API as ListingId to match frontend usage, but the navigation points to Product
    public required int ListingId { get; set; }
    public ProductGiaunhSe150014? Listing { get; set; }
}
