using EVTrade.API.DTOs;
using EVTrade.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EVTrade.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;
    private readonly ILogger<NotificationsController> _logger;

    public NotificationsController(
        INotificationService notificationService,
        ILogger<NotificationsController> logger)
    {
        _notificationService = notificationService;
        _logger = logger;
    }

    private long? GetUserIdFromClaims()
    {
        // Try to get user ID from different possible claim types
        var userIdString = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst("userId")?.Value;

        if (string.IsNullOrEmpty(userIdString) || !long.TryParse(userIdString, out var userId))
        {
            _logger.LogWarning("Failed to get valid user ID from claims. Claims: {@Claims}", 
                User.Claims.Select(c => new { c.Type, c.Value }));
            return null;
        }

        return userId;
    }

    private long? GetUserId()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
            ?? User.FindFirst("sub")?.Value;
        return long.TryParse(userIdClaim, out var userId) ? userId : null;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<NotificationDto>>> GetUserNotifications()
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var notifications = await _notificationService.GetUserNotifications(userId.Value);
        return Ok(notifications.Select(n => new NotificationDto
        {
            Id = n.NotificationId,
            Title = n.NotificationType,
            Body = n.Message,
            CreatedAt = n.CreatedAt,
            Read = n.IsRead
        }));
    }

    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(long id)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();
        
        await _notificationService.MarkAsRead(id, userId.Value);
        return Ok();
    }

    [HttpPut("readall")]
    public async Task<IActionResult> MarkAllRead()
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        await _notificationService.MarkAllRead(userId.Value);
        return Ok();
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateNotification([FromBody] NotificationCreateDto dto)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        if (string.IsNullOrEmpty(dto.Body))
            return BadRequest("Message body is required");

        await _notificationService.SendNotificationAsync(
            dto.UserId ?? userId.Value,
            dto.Title,
            dto.Body
        );

        return StatusCode(StatusCodes.Status201Created);
    }
}