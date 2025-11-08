using EVTrade.API.Models;
using EVTrade.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace EVTrade.API.Services
{
    public class DataSeeder
    {
        private readonly EVTradeDbContextGiaunhSE150014 _context;
        private readonly IAuthService _authService;

        public DataSeeder(EVTradeDbContextGiaunhSE150014 context, IAuthService authService)
        {
            _context = context;
            _authService = authService;
        }

        public void Seed()
        {
            // seed roles
            if (!_context.RoleGiaunhSe150014s.Any())
            {
                _context.RoleGiaunhSe150014s.Add(new RoleGiaunhSe150014 { RoleName = "Admin" });
                _context.RoleGiaunhSe150014s.Add(new RoleGiaunhSe150014 { RoleName = "Member" });
                _context.SaveChanges();
            }

            // get admin role
            var adminRole = _context.RoleGiaunhSe150014s
                .FirstOrDefault(r => r.RoleName == "Admin");

            // seed admin user with proper password hashing
            if (adminRole != null && !_context.UserGiaunhSe150014s.Any(u => u.Email == "admin@evtrade.com"))
            {
                // First register the admin user
                var result = _authService.RegisterAsync(new UserRegisterDto
                {
                    Email = "admin@evtrade.com",
                    Password = "Admin123!", // Strong initial password
                    FullName = "Administrator",
                    PhoneNumber = "0000000000"
                }).Result;

                if (result.Success)
                {
                    // Then update their role to admin
                    var adminUser = _context.UserGiaunhSe150014s.FirstOrDefault(u => u.Email == "admin@evtrade.com");
                    if (adminUser != null)
                    {
                        adminUser.RoleId = adminRole.RoleId;
                        _context.SaveChanges();
                    }
                }
            }
        }
    }
}
