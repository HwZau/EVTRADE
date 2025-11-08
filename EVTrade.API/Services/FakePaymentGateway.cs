using EVTrade.API.DTOs;
using System.Threading.Tasks;

namespace EVTrade.API.Services;

public class FakePaymentGateway : IPaymentGateway
{
    public Task<PaymentResultDto> ProcessPaymentAsync(PaymentRequestDto request)
    {
        // Simulate external payment processing latency
        return Task.FromResult(new PaymentResultDto
        {
            Success = true,
            TransactionId = "FAKE-" + Guid.NewGuid().ToString("N").Substring(0, 8),
            Message = "Simulated payment successful"
        });
    }
}
