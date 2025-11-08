using System.Security.Claims;
using EVTrade.API.DTOs;

namespace EVTrade.API.Services
{
    public interface IAuthService
    {
        Task<AuthResultDto> RegisterAsync(UserRegisterDto userRegisterDto);
        Task<AuthResultDto> LoginAsync(UserLoginDto userLoginDto);
        Task<UserProfileDto> GetUserProfileAsync(ClaimsPrincipal user);
    }

    public interface IListingService
    {
        Task<IEnumerable<ListingDetailDto>> GetListingsAsync(ListingQueryDto query);
        Task<ListingDetailDto?> GetListingByIdAsync(int id);
        Task<ListingResultDto> CreateListingAsync(CreateListingDto listingDto);
        Task<ListingResultDto> UpdateListingAsync(int id, UpdateListingDto listingDto);
        Task<ListingResultDto> DeleteListingAsync(int id);
    }

    public interface ITransactionService
    {
        Task<IEnumerable<TransactionDetailDto>> GetUserTransactionsAsync(ClaimsPrincipal user);
        Task<TransactionDetailDto?> GetTransactionByIdAsync(int id);
        Task<TransactionResultDto> CreateTransactionAsync(CreateTransactionWithUserDto transactionDto);
        Task<TransactionResultDto> UpdateTransactionStatusAsync(int id, UpdateTransactionStatusDto statusDto);
        Task<TransactionResultDto> AddTransactionReviewAsync(int id, AddReviewDto reviewDto);
    }
}