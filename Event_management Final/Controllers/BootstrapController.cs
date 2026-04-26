using Event_management_Final.Data;
using Event_management_Final.DTOs;
using Event_management_Final.Extensions;
using Event_management_Final.Mapping;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Event_management_Final.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BootstrapController(EventManagementDbContext context) : ControllerBase
{
    [HttpGet("public")]
    public async Task<ActionResult<BootstrapDto>> GetPublic()
    {
        return Ok(await BuildBootstrapAsync(null, null));
    }

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<BootstrapDto>> GetPrivate()
    {
        return Ok(await BuildBootstrapAsync(User.GetUserId(), User.GetRoleName()));
    }

    private async Task<BootstrapDto> BuildBootstrapAsync(string? userId, string? role)
    {
        var roles = await context.Roles.AsNoTracking().ToListAsync();
        var users = await context.Users.AsNoTracking().ToListAsync();
        var categories = await context.Categories.AsNoTracking().ToListAsync();
        var venues = await context.Venues.AsNoTracking().ToListAsync();

        var eventsQuery = context.Events
            .Include(x => x.SeatTypes)
            .AsNoTracking()
            .AsQueryable();

        if (role == "manager" && userId is not null)
        {
            eventsQuery = eventsQuery.Where(x => x.OrganizerId == userId);
        }

        var events = await eventsQuery.ToListAsync();
        var eventIds = events.Select(x => x.EventId).ToHashSet();

        var bookingsQuery = context.Bookings.AsNoTracking().AsQueryable();
        if (role == "client" && userId is not null)
        {
            bookingsQuery = bookingsQuery.Where(x => x.UserId == userId);
        }
        else if (role == "manager")
        {
            bookingsQuery = bookingsQuery.Where(x => eventIds.Contains(x.EventId));
        }

        var feedbackQuery = context.Feedback.AsNoTracking().AsQueryable();
        if (role == "client" && userId is not null)
        {
            feedbackQuery = feedbackQuery.Where(x => x.UserId == userId);
        }
        else if (role == "manager")
        {
            feedbackQuery = feedbackQuery.Where(x => eventIds.Contains(x.EventId));
        }

        var bookings = await bookingsQuery.ToListAsync();
        var feedback = await feedbackQuery.ToListAsync();

        return new BootstrapDto(
            roles.Select(x => x.ToDto()).ToList(),
            users.Select(x => x.ToDto()).ToList(),
            categories.Select(x => x.ToDto()).ToList(),
            venues.Select(x => x.ToDto()).ToList(),
            events.Select(x => x.ToDto()).ToList(),
            bookings.Select(x => x.ToDto()).ToList(),
            feedback.Select(x => x.ToDto()).ToList()
        );
    }
}
