using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using System.Security.Cryptography;
using System.Linq;
using Microsoft.Extensions.Configuration;
using EVTrade.API.DTOs;
using EVTrade.API.Models;

namespace EVTrade.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly EVTradeDbContextGiaunhSE150014 _context;
        private readonly IConfiguration _configuration;

        public AuthService(EVTradeDbContextGiaunhSE150014 context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<AuthResultDto> RegisterAsync(UserRegisterDto userRegisterDto)
        {
            // basic validation
            if (string.IsNullOrWhiteSpace(userRegisterDto.Email) || string.IsNullOrWhiteSpace(userRegisterDto.Password))
            {
                return new AuthResultDto { 
                    Success = false, 
                    Message = "Email and password are required",
                    Token = string.Empty,
                    User = new UserProfileDto
                    {
                        Id = 0,
                        Email = string.Empty,
                        FullName = string.Empty,
                        PhoneNumber = string.Empty,
                        CreatedAt = DateTime.UtcNow
                    }
                };
            }

            var existing = _context.UserGiaunhSe150014s.FirstOrDefault(u => u.Email == userRegisterDto.Email);
            if (existing != null)
                return new AuthResultDto { 
                    Success = false, 
                    Message = "Email already registered",
                    Token = string.Empty,
                    User = new UserProfileDto
                    {
                        Id = 0,
                        Email = string.Empty,
                        FullName = string.Empty,
                        PhoneNumber = string.Empty,
                        CreatedAt = DateTime.UtcNow
                    }
                };

            // create password hash (salted PBKDF2)
            var salt = Convert.ToBase64String(RandomNumberGenerator.GetBytes(16));
            var hash = HashPassword(userRegisterDto.Password, salt);
            var stored = $"{salt}.{hash}";

            // find member role
            var memberRole = _context.RoleGiaunhSe150014s.FirstOrDefault(r => r.RoleName.ToLower().Contains("member"));
            int roleId = memberRole?.RoleId ?? 2;

            var user = new UserGiaunhSe150014
            {
                Username = userRegisterDto.Email,
                Email = userRegisterDto.Email,
                PasswordHash = stored,
                FullName = userRegisterDto.FullName,
                PhoneNumber = userRegisterDto.PhoneNumber,
                RoleId = roleId
            };

            _context.UserGiaunhSe150014s.Add(user);
            await _context.SaveChangesAsync();

            var token = GenerateJwtToken(user.UserId.ToString(), user.Email);

            return new AuthResultDto { Success = true, Message = "Registered", Token = token, User = new UserProfileDto { Id = user.UserId, Email = user.Email, FullName = user.FullName, PhoneNumber = user.PhoneNumber, CreatedAt = DateTime.UtcNow } };
        }

        public async Task<AuthResultDto> LoginAsync(UserLoginDto userLoginDto)
        {
            var user = _context.UserGiaunhSe150014s.FirstOrDefault(u => u.Email == userLoginDto.Email);
            if (user == null)
                return new AuthResultDto { 
                    Success = false, 
                    Message = "Invalid credentials",
                    Token = string.Empty,
                    User = new UserProfileDto
                    {
                        Id = 0,
                        Email = string.Empty,
                        FullName = string.Empty,
                        PhoneNumber = string.Empty,
                        CreatedAt = DateTime.UtcNow
                    }
                };

            var parts = (user.PasswordHash ?? "").Split('.');
            if (parts.Length != 2)
                return new AuthResultDto { 
                    Success = false, 
                    Message = "Invalid credentials",
                    Token = string.Empty,
                    User = new UserProfileDto
                    {
                        Id = 0,
                        Email = string.Empty,
                        FullName = string.Empty,
                        PhoneNumber = string.Empty,
                        CreatedAt = DateTime.UtcNow
                    }
                };
            var salt = parts[0];
            var hash = parts[1];
            var attempt = HashPassword(userLoginDto.Password, salt);
            if (!CryptographicOperations.FixedTimeEquals(Convert.FromBase64String(hash), Convert.FromBase64String(attempt)))
                return new AuthResultDto { 
                    Success = false, 
                    Message = "Invalid credentials",
                    Token = string.Empty,
                    User = new UserProfileDto
                    {
                        Id = 0,
                        Email = string.Empty,
                        FullName = string.Empty,
                        PhoneNumber = string.Empty,
                        CreatedAt = DateTime.UtcNow
                    }
                };

            var token = GenerateJwtToken(user.UserId.ToString(), user.Email);
            return new AuthResultDto { 
                Success = true, 
                Message = "Logged in", 
                Token = token, 
                User = new UserProfileDto { 
                    Id = user.UserId, 
                    Email = user.Email ?? string.Empty, 
                    FullName = user.FullName ?? string.Empty, 
                    PhoneNumber = user.PhoneNumber ?? string.Empty, 
                    CreatedAt = DateTime.UtcNow 
                } 
            };
        }

        public async Task<UserProfileDto> GetUserProfileAsync(ClaimsPrincipal user)
        {
            var idClaim = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(idClaim, out var id))
                return null!;
            var u = _context.UserGiaunhSe150014s.FirstOrDefault(x => x.UserId == id);
            if (u == null) return null!;
            return new UserProfileDto { 
                Id = u.UserId, 
                Email = u.Email ?? string.Empty, 
                FullName = u.FullName ?? string.Empty, 
                PhoneNumber = u.PhoneNumber ?? string.Empty, 
                CreatedAt = DateTime.UtcNow 
            };
        }

        private string GenerateJwtToken(string userId, string email)
        {
            var key = Encoding.UTF8.GetBytes(_configuration.GetValue<string>("Jwt:Key") ?? throw new InvalidOperationException("JWT Key not configured"));

            // Get user's role
            var user = _context.UserGiaunhSe150014s
                .FirstOrDefault(u => u.UserId.ToString() == userId);
            var role = user != null ? _context.RoleGiaunhSe150014s.FirstOrDefault(r => r.RoleId == user.RoleId) : null;

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Email, email),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            };

            // Add role claim if role exists
            if (role != null)
            {
                claims.Add(new Claim(ClaimTypes.Role, role.RoleName));
            }

            // Add debug claim to track token creation
            claims.Add(new Claim("created_at", DateTime.UtcNow.ToString("o")));

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature),
                Issuer = _configuration.GetValue<string>("Jwt:Issuer"),
                Audience = _configuration.GetValue<string>("Jwt:Audience")
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        private static string HashPassword(string password, string salt)
        {
            var saltBytes = Convert.FromBase64String(salt);
            using var deriveBytes = new Rfc2898DeriveBytes(password, saltBytes, 100_000, HashAlgorithmName.SHA256);
            var hash = deriveBytes.GetBytes(32);
            return Convert.ToBase64String(hash);
        }
    }
}