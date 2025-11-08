namespace EVTrade.API.DTOs;

public record FavoriteListingDto
{
    public int Id { get; init; }
    public int ListingId { get; init; }
    public DateTime CreatedAt { get; init; }
}

public record FavoriteCreateDto
{
    public required int ListingId { get; init; }
}