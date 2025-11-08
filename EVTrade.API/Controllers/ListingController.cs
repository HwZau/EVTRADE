using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EVTrade.API.Services;
using EVTrade.API.DTOs;
using System.Security.Claims;

namespace EVTrade.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ListingController : ControllerBase
    {
        private readonly IListingService _listingService;
        private readonly ISearchService _searchService;

        public ListingController(IListingService listingService, ISearchService searchService)
        {
            _listingService = listingService;
            _searchService = searchService;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetListings([FromQuery] ListingQueryDto query)
        {
            // Use search service for optimized search and filtering
            var (items, total, totalPages) = await _searchService.SearchAsync(query);
            return Ok(new {
                items,
                total,
                page = query.Page,
                pageSize = query.PageSize,
                totalPages
            });
        }

        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetListing(int id)
        {
            var listing = await _listingService.GetListingByIdAsync(id);
            if (listing == null)
                return NotFound();
            return Ok(listing);
        }

        [HttpPost]
        [Authorize(Policy = "RequireMemberRole")]
        public async Task<IActionResult> CreateListing(CreateListingDto listingDto)
        {
            var result = await _listingService.CreateListingAsync(listingDto);
            if (!result.Success)
                return BadRequest(result);
            return CreatedAtAction(nameof(GetListing), new { id = result.Data?.Id ?? 0 }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Policy = "RequireMemberRole")]
        public async Task<IActionResult> UpdateListing(int id, UpdateListingDto listingDto)
        {
            var listing = await _listingService.GetListingByIdAsync(id);
            if (listing == null)
                return NotFound();

            // Check if user is the owner
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            if (listing.Seller?.Id != userId && !User.IsInRole("Admin"))
                return Forbid();

            var result = await _listingService.UpdateListingAsync(id, listingDto);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "RequireMemberRole")]
        public async Task<IActionResult> DeleteListing(int id)
        {
            var listing = await _listingService.GetListingByIdAsync(id);
            if (listing == null)
                return NotFound();

            // Check if user is the owner or admin
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            if (listing.Seller?.Id != userId && !User.IsInRole("Admin"))
                return Forbid();

            var result = await _listingService.DeleteListingAsync(id);
            if (!result.Success)
                return BadRequest(result);
            return NoContent();
        }
    }
}