namespace EVTrade.API.DTOs
{
    public class UserRegisterDto
    {
        public required string Email { get; set; }
        public required string PhoneNumber { get; set; }
        public required string Password { get; set; }
        public required string FullName { get; set; }
    }

    public class UserLoginDto
    {
        public required string Email { get; set; }
        public required string Password { get; set; }
    }

    public class UserProfileDto
    {
        public int Id { get; set; }
        public required string Email { get; set; }
        public required string PhoneNumber { get; set; }
        public required string FullName { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class AuthResultDto
    {
        public bool Success { get; set; }
        public required string Message { get; set; }
        public required string Token { get; set; }
        public required UserProfileDto User { get; set; }
    }
}