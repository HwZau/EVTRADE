namespace EVTrade.API.DTOs
{
    public class PlaceBidDto
    {
        public decimal Amount { get; set; }
    }

    public class PlaceBidWithUserDto
    {
        public decimal Amount { get; set; }
        public System.Security.Claims.ClaimsPrincipal User { get; }

        public PlaceBidWithUserDto(PlaceBidDto dto, System.Security.Claims.ClaimsPrincipal user)
        {
            Amount = dto.Amount;
            User = user;
        }
    }

    public class CreateTransactionDto
    {
        public int ListingId { get; set; }
        public string? TransactionType { get; set; } // "BuyNow" or "Auction"
        public decimal OfferAmount { get; set; }
        public string? PaymentMethod { get; set; }
    }

    public class CreateTransactionWithUserDto : CreateTransactionDto
    {
        public System.Security.Claims.ClaimsPrincipal User { get; }

        public CreateTransactionWithUserDto(CreateTransactionDto dto, System.Security.Claims.ClaimsPrincipal user)
        {
            ListingId = dto.ListingId;
            TransactionType = dto.TransactionType;
            OfferAmount = dto.OfferAmount;
            PaymentMethod = dto.PaymentMethod;
            User = user;
        }
    }

    public class UpdateTransactionStatusDto
    {
        public required string Status { get; set; }
        public string? Note { get; set; }
    }

    public class AddReviewDto
    {
        public int Rating { get; set; }
        public required string Comment { get; set; }
    }

    public class TransactionDetailDto
    {
        public int Id { get; set; }
        public ListingDetailDto? Listing { get; set; }
        public UserProfileDto? Buyer { get; set; }
        public UserProfileDto? Seller { get; set; }
        public required string TransactionType { get; set; }
        public decimal Amount { get; set; }
        public required string PaymentMethod { get; set; }
        public required string Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public ReviewDto? Review { get; set; }
    }

    public class ReviewDto
    {
        public int Rating { get; set; }
        public required string Comment { get; set; }
        public required UserProfileDto User { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class TransactionResultDto
    {
        public bool Success { get; set; }
        public required string Message { get; set; }
        public TransactionDetailDto? Data { get; set; }
    }
}