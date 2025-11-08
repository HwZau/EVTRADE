namespace EVTrade.API.DTOs;

public class PaymentRequestDto
{
    public decimal Amount { get; set; }
    public string Method { get; set; } = null!;
    public int OrderId { get; set; }
}

public class PaymentResultDto
{
    public bool Success { get; set; }
    public string TransactionId { get; set; } = null!;
    public string Message { get; set; } = null!;
}
