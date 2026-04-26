using Event_management_Final.Data;
using Event_management_Final.DTOs;
using Event_management_Final.Mapping;
using Event_management_Final.Models;
using Event_management_Final.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Event_management_Final.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(
    EventManagementDbContext context,
    PasswordService passwordService,
    JwtTokenService jwtTokenService,
    EmailService emailService,
    ILogger<AuthController> logger) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await context.Users.FirstOrDefaultAsync(x => x.Email.ToLower() == email);
        if (user is null || !passwordService.VerifyPassword(user, request.Password))
        {
            return BadRequest(new { message = "Invalid email or password." });
        }

        return Ok(new AuthResponse(jwtTokenService.GenerateToken(user), user.ToDto()));
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var username = request.Username.Trim().ToLowerInvariant();

        if (await context.Users.AnyAsync(x => x.Email.ToLower() == email || x.Username.ToLower() == username))
        {
            return BadRequest(new { message = "An account with this email or username already exists." });
        }

        var roleId = request.Role.Trim().ToLowerInvariant();
        if (!await context.Roles.AnyAsync(x => x.RoleId == roleId))
        {
            return BadRequest(new { message = "Invalid role selected." });
        }

        var user = new UserEntity
        {
            UserId = IdGenerator.NewId("u"),
            RoleId = roleId,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Username = username,
            Email = email,
            Phone = request.Phone?.Trim() ?? string.Empty,
            Status = "Active",
            Department = roleId == "client" ? "New Student" : "Campus Office",
            JoinedDate = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        user.PasswordHash = passwordService.HashPassword(user, request.Password);

        context.Users.Add(user);
        await context.SaveChangesAsync();

        try
        {
            await emailService.SendAccountCreatedEmailAsync(user.Email, $"{user.FirstName} {user.LastName}".Trim(), roleId);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Account created for {Email} but notification email could not be sent.", user.Email);
        }

        return Ok(new AuthResponse(jwtTokenService.GenerateToken(user), user.ToDto()));
    }
}
