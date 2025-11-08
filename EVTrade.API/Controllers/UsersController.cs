using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using EVTrade.API.Models;
using EVTrade.API.DTOs;

namespace EVTrade.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly EVTradeDbContextGiaunhSE150014 _db;

    public UsersController(EVTradeDbContextGiaunhSE150014 db)
    {
        _db = db;
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public IActionResult GetUser(int id)
    {
        var u = _db.UserGiaunhSe150014s.FirstOrDefault(x => x.UserId == id);
        if (u == null) return NotFound();
        var dto = new UserProfileDto
        {
            Id = u.UserId,
            Email = u.Email ?? string.Empty,
            FullName = u.FullName ?? string.Empty,
            PhoneNumber = u.PhoneNumber ?? string.Empty,
            CreatedAt = DateTime.UtcNow
        };
        return Ok(dto);
    }
}
