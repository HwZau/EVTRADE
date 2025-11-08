using EVTrade.API.DTOs;
namespace EVTrade.API.Services;

public interface ISearchService
{
    Task<(IEnumerable<ListingDetailDto> Items, int Total, int TotalPages)> SearchAsync(ListingQueryDto query);
}
