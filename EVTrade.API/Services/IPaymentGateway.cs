using EVTrade.API.DTOs;

namespace EVTrade.API.Services;

public interface IPaymentGateway
{
    Task<PaymentResultDto> ProcessPaymentAsync(PaymentRequestDto request);
}
