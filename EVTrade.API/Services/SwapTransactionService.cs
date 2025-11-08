using EVTrade.API.DTOs;
using EVTrade.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EVTrade.API.Services
{
    public class SwapTransactionService : ISwapTransactionService
    {
        private readonly EVTradeDbContextGiaunhSE150014 _context;

        public SwapTransactionService(EVTradeDbContextGiaunhSE150014 context)
        {
            _context = context;
        }

        public async Task<IEnumerable<TransactionDetailDto>> GetBidsForListingAsync(int listingId)
        {
            var bids = await _context.Set<SwapTransactionGiaunhSe150014>()
                .Include(t => t.Customer)
                .Where(t => t.ListingId == listingId && t.TransactionStatus == "Bidding")
                .OrderByDescending(t => t.BidAmount)
                .ToListAsync();

            var result = bids.Select(bid => new TransactionDetailDto
            {
                Id = bid.SwapTransactionId,
                TransactionType = "Auction",
                Amount = bid.BidAmount ?? 0,
                PaymentMethod = "Pending",
                Status = bid.BidStatus ?? "Pending",
                CreatedAt = bid.BidTime ?? DateTime.UtcNow,
                Buyer = new UserProfileDto
                {
                    Id = bid.Customer.UserId,
                    Email = bid.Customer.Email ?? string.Empty,
                    FullName = bid.Customer.FullName ?? string.Empty,
                    PhoneNumber = bid.Customer.PhoneNumber ?? string.Empty
                }
            });

            return result;
        }

        public async Task<TransactionDetailDto?> GetHighestBidForListingAsync(int listingId)
        {
            var highestBid = await _context.Set<SwapTransactionGiaunhSe150014>()
                .Include(t => t.Customer)
                .Where(t => t.ListingId == listingId && t.TransactionStatus == "Bidding")
                .OrderByDescending(t => t.BidAmount)
                .FirstOrDefaultAsync();

            if (highestBid == null) return null;

            return new TransactionDetailDto
            {
                Id = highestBid.SwapTransactionId,
                TransactionType = "Auction",
                Amount = highestBid.BidAmount ?? 0,
                PaymentMethod = "Pending",
                Status = highestBid.BidStatus ?? "Pending",
                CreatedAt = highestBid.BidTime ?? DateTime.UtcNow,
                Buyer = new UserProfileDto
                {
                    Id = highestBid.Customer.UserId,
                    Email = highestBid.Customer.Email ?? string.Empty,
                    FullName = highestBid.Customer.FullName ?? string.Empty,
                    PhoneNumber = highestBid.Customer.PhoneNumber ?? string.Empty
                }
            };
        }

        public async Task<TransactionResultDto> PlaceBidAsync(int listingId, PlaceBidWithUserDto dto)
        {
            var userId = dto.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return new TransactionResultDto
                {
                    Success = false,
                    Message = "User not authenticated"
                };
            }

            // Get the listing
            var listing = await _context.Set<ProductGiaunhSe150014>()
                .Include(p => p.Seller)
                .FirstOrDefaultAsync(p => p.ProductId == listingId);

            if (listing == null)
            {
                return new TransactionResultDto
                {
                    Success = false,
                    Message = "Listing not found"
                };
            }

            // Check if listing is active
            if (!listing.IsAvailable)
            {
                return new TransactionResultDto
                {
                    Success = false,
                    Message = "Listing is not active"
                };
            }

            // Check if bid amount is valid
            if (dto.Amount <= listing.Price)
            {
                return new TransactionResultDto
                {
                    Success = false,
                    Message = "Bid amount must be higher than current price"
                };
            }

            // Create the transaction
            var transaction = new SwapTransactionGiaunhSe150014
            {
                CustomerId = int.Parse(userId),
                ListingId = listingId,
                StationId = 0, // Placeholder for auction
                BidAmount = dto.Amount,
                PaymentStatus = "Pending",
                TransactionStatus = "Bidding",
                BidStatus = "Active",
                TimeStart = DateTime.UtcNow,
                BidTime = DateTime.UtcNow
            };

            // Update listing price to new bid amount
            listing.Price = dto.Amount;

            _context.Set<SwapTransactionGiaunhSe150014>().Add(transaction);

            // Create notification for seller
            var notification = new NotificationGiaunhSe150014
            {
                RecipientId = listing.SellerId,
                Message = $"A new bid of {dto.Amount:C} has been placed on your listing {listing.ProductName}",
                NotificationType = "BidReceived",
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _context.Set<NotificationGiaunhSe150014>().Add(notification);
            await _context.SaveChangesAsync();

            // Get user info for response
            var buyer = await _context.Set<UserGiaunhSe150014>()
                .FirstOrDefaultAsync(u => u.UserId == int.Parse(userId));

            // Return success result
            return new TransactionResultDto
            {
                Success = true,
                Message = "Bid placed successfully",
                Data = new TransactionDetailDto
                {
                    Id = transaction.SwapTransactionId,
                    TransactionType = "Auction",
                    Amount = transaction.BidAmount ?? 0,
                    PaymentMethod = transaction.PaymentStatus,
                    Status = transaction.BidStatus ?? "Pending",
                    CreatedAt = transaction.BidTime ?? DateTime.UtcNow,
                    Buyer = buyer != null ? new UserProfileDto 
                    { 
                        Id = buyer.UserId,
                        Email = buyer.Email ?? string.Empty,
                        FullName = buyer.FullName ?? string.Empty,
                        PhoneNumber = buyer.PhoneNumber ?? string.Empty
                    } : null,
                    Seller = new UserProfileDto
                    {
                        Id = listing.Seller.UserId,
                        Email = listing.Seller.Email ?? string.Empty,
                        FullName = listing.Seller.FullName ?? string.Empty,
                        PhoneNumber = listing.Seller.PhoneNumber ?? string.Empty
                    },
                    Listing = new ListingDetailDto
                    {
                        Id = listing.ProductId,
                        Title = listing.ProductName ?? string.Empty,
                        Description = listing.Description ?? string.Empty,
                        Price = listing.Price,
                        IsAvailable = listing.IsAvailable
                    }
                }
            };
        }
    }
}