using System.Security.Claims;
using EVTrade.API.DTOs;
using EVTrade.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace EVTrade.API.Services
{
    public class TransactionService : ITransactionService
    {
        private readonly EVTradeDbContextGiaunhSE150014 _context;
        private readonly IPaymentGateway _paymentGateway;
        private readonly IContractService _contractService;
        private readonly INotificationService _notificationService;

        public TransactionService(EVTradeDbContextGiaunhSE150014 context, IPaymentGateway paymentGateway, IContractService contractService, INotificationService notificationService)
        {
            _context = context;
            _paymentGateway = paymentGateway;
            _contractService = contractService;
            _notificationService = notificationService;
        }

        public async Task<TransactionResultDto> AddTransactionReviewAsync(int id, AddReviewDto reviewDto)
        {
            var order = await _context.OrderGiaunhSe150014s
                .Include(o => o.Buyer)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null) 
                return new TransactionResultDto { Success = false, Message = "Order not found" };

            // Check if review already exists
            // Find the product associated with this order
            var orderItem = await _context.OrderItemGiaunhSe150014s
                .FirstOrDefaultAsync(oi => oi.OrderId == id);

            if (orderItem == null)
                return new TransactionResultDto { Success = false, Message = "Order items not found" };

            var existingReview = await _context.ReviewGiaunhSe150014s
                .FirstOrDefaultAsync(r => r.ProductId == orderItem.ProductId && r.UserId == order.BuyerId);

            if (existingReview != null)
                return new TransactionResultDto { Success = false, Message = "Review already exists for this product" };

            var review = new ReviewGiaunhSe150014
            {
                Rating = reviewDto.Rating,
                Comment = reviewDto.Comment,
                UserId = order.BuyerId,
                ReviewDate = DateTime.UtcNow,
                ProductId = orderItem.ProductId
            };
            _context.ReviewGiaunhSe150014s.Add(review);
            await _context.SaveChangesAsync();

            return new TransactionResultDto { 
                Success = true, 
                Message = "Review added",
                Data = new TransactionDetailDto {
                    Id = order.OrderId,
                    TransactionType = "BuyNow", // Default since we're not handling auctions yet
                    PaymentMethod = "Direct", // Default payment method
                    Status = order.OrderStatus,
                    Amount = order.TotalAmount,
                    CreatedAt = order.OrderDate,
                    Review = new ReviewDto {
                            Rating = review.Rating ?? 0,
                            Comment = review.Comment ?? string.Empty,
                            User = new UserProfileDto {
                                Id = order.Buyer?.UserId ?? 0,
                                Email = order.Buyer?.Email ?? string.Empty,
                                FullName = order.Buyer?.FullName ?? string.Empty,
                                PhoneNumber = order.Buyer?.PhoneNumber ?? string.Empty,
                                CreatedAt = order.OrderDate
                            },
                            CreatedAt = review.ReviewDate ?? DateTime.UtcNow
                        }
                }
            };
        }

        public async Task<TransactionResultDto> CreateTransactionAsync(CreateTransactionWithUserDto transactionDto)
        {
            // Get current user's ID from claims
            var buyerId = int.Parse(transactionDto.User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                ?? throw new InvalidOperationException("User ID claim not found"));

            // create an order for BuyNow
            var product = await _context.ProductGiaunhSe150014s.FindAsync(transactionDto.ListingId);
            if (product == null) return new TransactionResultDto { Success = false, Message = "Listing not found" };

            // Check if user is trying to buy their own listing
            if (product.SellerId == buyerId)
            {
                return new TransactionResultDto { Success = false, Message = "Cannot purchase your own listing" };
            }

            var order = new OrderGiaunhSe150014
            {
                BuyerId = buyerId,
                OrderDate = DateTime.UtcNow,
                TotalAmount = transactionDto.OfferAmount,
                OrderStatus = "Pending"
            };
            _context.OrderGiaunhSe150014s.Add(order);
            await _context.SaveChangesAsync();

            var item = new OrderItemGiaunhSe150014
            {
                OrderId = order.OrderId,
                ProductId = product.ProductId,
                Quantity = 1,
                UnitPrice = transactionDto.OfferAmount
            };
            _context.OrderItemGiaunhSe150014s.Add(item);
            await _context.SaveChangesAsync();

            // Initiate payment via gateway
            var paymentRequest = new PaymentRequestDto { Amount = order.TotalAmount, Method = transactionDto.PaymentMethod ?? string.Empty, OrderId = order.OrderId };
            var paymentResult = await _paymentGateway.ProcessPaymentAsync(paymentRequest);

            if (paymentResult.Success)
            {
                order.OrderStatus = "Paid";
                // generate contract
                var contract = await _contractService.GenerateContractAsync(order.OrderId);
                // optionally persist contract (omitted)
                await _notificationService.SendNotificationAsync(order.BuyerId, "Payment successful", $"Your payment succeeded. Transaction: {paymentResult.TransactionId}");
                await _notificationService.SendNotificationAsync(product.SellerId, "Item sold", $"Your item '{product.ProductName}' was sold.");
            }
            else
            {
                order.OrderStatus = "PaymentFailed";
                await _notificationService.SendNotificationAsync(order.BuyerId, "Payment failed", paymentResult.Message);
            }

            await _context.SaveChangesAsync();

            return new TransactionResultDto {
                Success = paymentResult.Success,
                Message = paymentResult.Message,
                Data = new TransactionDetailDto {
                    Id = order.OrderId,
                    Amount = order.TotalAmount,
                    Status = order.OrderStatus,
                    CreatedAt = order.OrderDate,
                    TransactionType = transactionDto.TransactionType ?? "BuyNow",
                    PaymentMethod = transactionDto.PaymentMethod ?? "Direct"
                }
            };
        }

        public async Task<TransactionResultDto> UpdateTransactionStatusAsync(int id, UpdateTransactionStatusDto statusDto)
        {
            var order = await _context.OrderGiaunhSe150014s.FindAsync(id);
            if (order == null) return new TransactionResultDto { Success = false, Message = "Order not found" };
            order.OrderStatus = statusDto.Status;
            await _context.SaveChangesAsync();
            return new TransactionResultDto { 
                Success = true, 
                Message = "Status updated", 
                Data = new TransactionDetailDto { 
                    Id = order.OrderId, 
                    Status = order.OrderStatus,
                    Amount = order.TotalAmount,
                    CreatedAt = order.OrderDate,
                    TransactionType = "BuyNow",
                    PaymentMethod = "Direct"
                } 
            };
        }

        public async Task<TransactionDetailDto?> GetTransactionByIdAsync(int id)
        {
            var order = await _context.OrderGiaunhSe150014s
                .Include(o => o.OrderItemGiaunhSe150014s).ThenInclude(i => i.Product)
                .Include(o => o.Buyer)
                .FirstOrDefaultAsync(o => o.OrderId == id);
            if (order == null) return null!;
            var firstItem = order.OrderItemGiaunhSe150014s.FirstOrDefault();
            return new TransactionDetailDto
            {
                Id = order.OrderId,
                Amount = order.TotalAmount,
                Status = order.OrderStatus,
                CreatedAt = order.OrderDate,
                TransactionType = "BuyNow", // Default type for now
                PaymentMethod = "Direct", // Default payment method
                Listing = firstItem == null ? null : new ListingDetailDto { Id = firstItem.ProductId, Title = firstItem.Product?.ProductName ?? string.Empty, Price = firstItem.UnitPrice }
            };
        }

        public async Task<IEnumerable<TransactionDetailDto>> GetUserTransactionsAsync(ClaimsPrincipal user)
        {
            // attempt to find user id claim
            var idClaim = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out var userId)) return Enumerable.Empty<TransactionDetailDto>();
            var orders = await _context.OrderGiaunhSe150014s.Where(o => o.BuyerId == userId).ToListAsync();
            return orders.Select(o => new TransactionDetailDto { 
                Id = o.OrderId, 
                Amount = o.TotalAmount, 
                Status = o.OrderStatus, 
                CreatedAt = o.OrderDate,
                TransactionType = "BuyNow", // Default type for now
                PaymentMethod = "Direct" // Default payment method
            });
        }
    }
}