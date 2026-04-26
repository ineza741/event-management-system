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

[ApiController]
[Route("api/[controller]")]
public class EventsController(EventManagementDbContext context) : ControllerBase
{
    [Authorize]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<EventDto>>> GetAll()
    {
        var query = context.Events.Include(x => x.SeatTypes).AsQueryable();
        if (User.IsClient())
        {
            // clients browse all events
        }
        if (User.IsManager())
        {
            var managerId = User.GetUserId();
            query = query.Where(x => x.OrganizerId == managerId);
        }

        var events = await query.AsNoTracking().ToListAsync();
        return Ok(events.Select(x => x.ToDto()));
    }

    [Authorize]
    [HttpGet("{id}")]
    public async Task<ActionResult<EventDto>> GetById(string id)
    {
        var entity = await context.Events.Include(x => x.SeatTypes).FirstOrDefaultAsync(x => x.EventId == id);
        if (entity is null) return NotFound();
        if (User.IsManager() && entity.OrganizerId != User.GetUserId()) return Forbid();
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<EventDto>> Create(EventRequest request)
    {
        if (User.IsClient()) return Forbid();
        var organizerId = User.IsManager() ? User.GetUserId()! : request.OrganizerId;
        var startDate = DateOnly.Parse(request.StartDate);
        var endDate = DateOnly.Parse(request.EndDate);
        if (endDate < startDate)
        {
            return BadRequest(new { message = "End date cannot be earlier than start date." });
        }
        if (User.IsManager() && endDate <= DateOnly.FromDateTime(DateTime.UtcNow))
        {
            return BadRequest(new { message = "Managers must choose an end date that is in the future." });
        }
        var entity = new EventEntity
        {
            EventId = IdGenerator.NewId("e"),
            Title = request.Title,
            CategoryId = request.CategoryId,
            VenueId = request.VenueId,
            OrganizerId = organizerId,
            StartDate = startDate,
            EndDate = endDate,
            StartTime = TimeOnly.Parse(request.Time),
            Description = request.Description,
            Capacity = request.Capacity,
            EventStatus = request.Status,
            SeatTypes = request.SeatTypes.Select(x => new EventSeatTypeEntity { SeatName = x.Name, Price = x.Price }).ToList()
        };
        context.Events.Add(entity);
        await context.SaveChangesAsync();
        entity = await context.Events.Include(x => x.SeatTypes).FirstAsync(x => x.EventId == entity.EventId);
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<ActionResult<EventDto>> Update(string id, EventRequest request)
    {
        var entity = await context.Events.Include(x => x.SeatTypes).FirstOrDefaultAsync(x => x.EventId == id);
        if (entity is null) return NotFound();
        if (User.IsClient()) return Forbid();
        if (User.IsManager() && entity.OrganizerId != User.GetUserId()) return Forbid();
        var startDate = DateOnly.Parse(request.StartDate);
        var endDate = DateOnly.Parse(request.EndDate);
        if (endDate < startDate)
        {
            return BadRequest(new { message = "End date cannot be earlier than start date." });
        }
        if (User.IsManager() && endDate <= DateOnly.FromDateTime(DateTime.UtcNow))
        {
            return BadRequest(new { message = "Managers must choose an end date that is in the future." });
        }

        entity.Title = request.Title;
        entity.CategoryId = request.CategoryId;
        entity.VenueId = request.VenueId;
        entity.OrganizerId = User.IsManager() ? User.GetUserId()! : request.OrganizerId;
        entity.StartDate = startDate;
        entity.EndDate = endDate;
        entity.StartTime = TimeOnly.Parse(request.Time);
        entity.Description = request.Description;
        entity.Capacity = request.Capacity;
        entity.EventStatus = request.Status;

        context.EventSeatTypes.RemoveRange(entity.SeatTypes);
        entity.SeatTypes = request.SeatTypes.Select(x => new EventSeatTypeEntity { EventId = entity.EventId, SeatName = x.Name, Price = x.Price }).ToList();
        await context.SaveChangesAsync();
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var entity = await context.Events.Include(x => x.SeatTypes).FirstOrDefaultAsync(x => x.EventId == id);
        if (entity is null) return NotFound();
        if (User.IsClient()) return Forbid();
        if (User.IsManager() && entity.OrganizerId != User.GetUserId()) return Forbid();

        context.EventSeatTypes.RemoveRange(entity.SeatTypes);
        context.Events.Remove(entity);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
