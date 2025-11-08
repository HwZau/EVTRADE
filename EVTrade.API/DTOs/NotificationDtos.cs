namespace EVTrade.API.DTOs;

public record NotificationDto
{
    public long Id { get; init; }
    public string Title { get; init; }
    public string Body { get; init; }
    public DateTime CreatedAt { get; init; }
    public bool Read { get; init; }
}

public record NotificationCreateDto
{
    public required string Title { get; init; }
    public required string Body { get; init; }
    public long? UserId { get; init; }
    public string? TransactionId { get; init; }
    public string? ListingId { get; init; }
}