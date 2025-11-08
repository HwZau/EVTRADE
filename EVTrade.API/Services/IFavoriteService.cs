namespace EVTrade.API.Services;

public interface IFavoriteService
{
    Task<IEnumerable<Models.FavoriteListingGiaunhSe150014>> GetUserFavorites(int userId);
    Task<Models.FavoriteListingGiaunhSe150014?> AddFavorite(int userId, int listingId);
    Task RemoveFavorite(int userId, int listingId);
    Task<bool> IsFavorite(int userId, int listingId);
}