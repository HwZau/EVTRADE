using EVTrade.API.DTOs;
using EVTrade.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EVTrade.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class FavoritesController : ControllerBase
{
    private readonly IFavoriteService _favoriteService;

    public FavoritesController(IFavoriteService favoriteService)
    {
        _favoriteService = favoriteService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FavoriteListingDto>>> GetUserFavorites()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
            ?? User.FindFirst("sub")?.Value;
            
        if (!int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var favorites = await _favoriteService.GetUserFavorites(userId);
        return Ok(favorites.Select(f => new FavoriteListingDto
        {
            Id = f.Id,
            ListingId = f.ListingId,
            CreatedAt = f.CreatedAt
        }));
    }

    [HttpPost]
    public async Task<ActionResult<FavoriteListingDto>> AddFavorite([FromBody] FavoriteCreateDto dto)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
            ?? User.FindFirst("sub")?.Value;
            
        if (!int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        try
        {
            var favorite = await _favoriteService.AddFavorite(userId, dto.ListingId);
            return Ok(new FavoriteListingDto
            {
                Id = favorite.Id,
                ListingId = favorite.ListingId,
                CreatedAt = favorite.CreatedAt
            });
        }
        catch (ArgumentException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpDelete("{listingId}")]
    public async Task<IActionResult> RemoveFavorite(int listingId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
            ?? User.FindFirst("sub")?.Value;
            
        if (!int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        await _favoriteService.RemoveFavorite(userId, listingId);
        return Ok();
    }
}