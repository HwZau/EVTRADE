using EVTrade.API.DTOs;

namespace EVTrade.API.Services
{
    public interface ISwapTransactionService
    {
        Task<TransactionResultDto> PlaceBidAsync(int listingId, PlaceBidWithUserDto dto);
        Task<IEnumerable<TransactionDetailDto>> GetBidsForListingAsync(int listingId);
        Task<TransactionDetailDto?> GetHighestBidForListingAsync(int listingId);
    }
}