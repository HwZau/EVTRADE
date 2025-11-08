namespace EVTrade.API.Services;

public interface IContractService
{
    Task<string> GenerateContractAsync(int orderId);
}
