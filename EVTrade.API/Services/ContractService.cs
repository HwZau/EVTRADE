using EVTrade.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Services;

public class ContractService : IContractService
{
    private readonly EVTradeDbContextGiaunhSE150014 _context;

    public ContractService(EVTradeDbContextGiaunhSE150014 context)
    {
        _context = context;
    }

    public async Task<string> GenerateContractAsync(int orderId)
    {
        var order = await _context.OrderGiaunhSe150014s
            .Include(o => o.OrderItemGiaunhSe150014s).ThenInclude(i => i.Product).ThenInclude(p => p.Seller)
            .Include(o => o.Buyer)
            .FirstOrDefaultAsync(o => o.OrderId == orderId);

        if (order == null) return string.Empty;

        // Simple contract text for demonstration
        var item = order.OrderItemGiaunhSe150014s.FirstOrDefault();
        var productName = item?.Product?.ProductName ?? "N/A";
    var sellerName = item?.Product?.Seller?.FullName ?? "Seller";
        var buyerName = order.Buyer?.FullName ?? "Buyer";

        var contract = $@"Digital Sales Contract
Order: {order.OrderId}
Product: {productName}
Amount: {order.TotalAmount}
Seller: {sellerName}
Buyer: {buyerName}
Date: {order.OrderDate}

This contract represents an agreement between the parties for the sale of the item. Signing may be implemented later.
";

        return contract;
    }
}
