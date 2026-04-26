using Event_management_Final.Data;
using Event_management_Final.DTOs;
using Event_management_Final.Extensions;
using Event_management_Final.Mapping;
using Event_management_Final.Models;
using Event_management_Final.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Event_management_Final.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UsersController(EventManagementDbContext context, PasswordService passwordService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers()
    {
        if (!User.IsAdmin()) return Forbid();
        var users = await context.Users.AsNoTracking().ToListAsync();
        return Ok(users.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<UserDto>> CreateUser(UserUpsertRequest request)
    {
        if (!User.IsAdmin()) return Forbid();
        var roleId = request.Role.Trim().ToLowerInvariant();
        var user = new UserEntity
        {
            UserId = IdGenerator.NewId("u"),
            RoleId = roleId,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Username = request.Username.Trim().ToLowerInvariant(),
            Email = request.Email.Trim().ToLowerInvariant(),
            Phone = request.Phone?.Trim() ?? string.Empty,
            Status = request.Status,
            Department = request.Department,
            JoinedDate = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        user.PasswordHash = passwordService.HashPassword(user, request.Password ?? "password123");
        context.Users.Add(user);
        await context.SaveChangesAsync();
        return Ok(user.ToDto());
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<UserDto>> UpdateUser(string id, UserUpsertRequest request)
    {
        if (!User.IsAdmin()) return Forbid();
        var user = await context.Users.FindAsync(id);
        if (user is null) return NotFound();
        user.RoleId = request.Role.Trim().ToLowerInvariant();
        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Username = request.Username.Trim().ToLowerInvariant();
        user.Email = request.Email.Trim().ToLowerInvariant();
        user.Phone = request.Phone?.Trim() ?? string.Empty;
        user.Status = request.Status;
        user.Department = request.Department;
        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            user.PasswordHash = passwordService.HashPassword(user, request.Password);
        }
        await context.SaveChangesAsync();
        return Ok(user.ToDto());
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        if (!User.IsAdmin()) return Forbid();
        var user = await context.Users.FindAsync(id);
        if (user is null) return NotFound();
        context.Users.Remove(user);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
