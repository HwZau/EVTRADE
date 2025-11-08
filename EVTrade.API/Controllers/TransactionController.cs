using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EVTrade.API.Services;
using EVTrade.API.DTOs;
using System.Security.Claims;

namespace EVTrade.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TransactionController : ControllerBase
    {
        private readonly ITransactionService _transactionService;

        public TransactionController(ITransactionService transactionService)
        {
            _transactionService = transactionService;
        }

        [HttpGet("user")]
        public async Task<IActionResult> GetUserTransactions()
        {
            var transactions = await _transactionService.GetUserTransactionsAsync(User);
            return Ok(transactions);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetTransaction(int id)
        {
            var transaction = await _transactionService.GetTransactionByIdAsync(id);
            if (transaction == null)
                return NotFound();

            // Check if user is the buyer, seller or admin
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            if (transaction.Buyer?.Id != userId && 
                transaction.Seller?.Id != userId && 
                !User.IsInRole("Admin"))
                return Forbid();

            return Ok(transaction);
        }

        [HttpPost]
        public async Task<IActionResult> CreateTransaction(CreateTransactionDto transactionDto)
        {
            // Pass in a new DTO with the User claims
            var dto = new CreateTransactionWithUserDto(transactionDto, User);
            var result = await _transactionService.CreateTransactionAsync(dto);
            if (!result.Success)
                return BadRequest(result);
            return CreatedAtAction(nameof(GetTransaction), new { id = result.Data?.Id ?? 0 }, result);
        }

        [HttpPut("{id}/status")]
        [Authorize(Policy = "RequireAdminRole")]
        public async Task<IActionResult> UpdateTransactionStatus(int id, UpdateTransactionStatusDto statusDto)
        {
            var result = await _transactionService.UpdateTransactionStatusAsync(id, statusDto);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("{id}/review")]
        public async Task<IActionResult> AddTransactionReview(int id, AddReviewDto reviewDto)
        {
            // Check if it's the buyer adding the review
            var transaction = await _transactionService.GetTransactionByIdAsync(id);
            if (transaction == null)
                return NotFound();

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
            if (transaction.Buyer?.Id != userId)
                return Forbid("Only the buyer can review a transaction.");

            var result = await _transactionService.AddTransactionReviewAsync(id, reviewDto);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }
    }
}