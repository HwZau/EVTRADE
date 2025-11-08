using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EVTrade.API.Services;
using EVTrade.API.DTOs;

namespace EVTrade.API.Controllers
{
    [ApiController]
    [Route("api/transaction/[controller]")]
    [Authorize]
    public class BidController : ControllerBase
    {
        private readonly ISwapTransactionService _swapTransactionService;

        public BidController(ISwapTransactionService swapTransactionService)
        {
            _swapTransactionService = swapTransactionService;
        }

        [HttpPost("{listingId}")]
        public async Task<IActionResult> PlaceBid(int listingId, PlaceBidDto bidDto)
        {
            // Pass in a new DTO with the User claims
            var dto = new PlaceBidWithUserDto(bidDto, User);
            var result = await _swapTransactionService.PlaceBidAsync(listingId, dto);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }
    }
}