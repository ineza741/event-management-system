using Event_management_Final.Data;
using Event_management_Final.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Event_management_Final.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ReportsController(EventManagementDbContext context) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var eventsQuery = context.Events.AsQueryable();
        if (User.IsManager())
        {
            eventsQuery = eventsQuery.Where(x => x.OrganizerId == User.GetUserId());
        }

        var eventIds = await eventsQuery.Select(x => x.EventId).ToListAsync();
        var bookingsQuery = context.Bookings.Where(x => eventIds.Contains(x.EventId));

        var result = new
        {
            totalUsers = await context.Users.CountAsync(),
            totalEvents = eventIds.Count,
            totalBookings = await bookingsQuery.CountAsync(),
            totalRevenue = await bookingsQuery.Where(x => x.BookingStatus == "Confirmed").SumAsync(x => (decimal?)x.Price) ?? 0m
        };

        return Ok(result);
    }
}
