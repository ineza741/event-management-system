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
public class VenuesController(EventManagementDbContext context) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<VenueDto>>> GetAll()
    {
        var venues = await context.Venues.AsNoTracking().ToListAsync();
        return Ok(venues.Select(x => x.ToDto()));
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<VenueDto>> Create(VenueRequest request)
    {
        if (User.IsClient()) return Forbid();
        var entity = new VenueEntity
        {
            VenueId = IdGenerator.NewId("v"),
            VenueName = request.Name,
            AddressLine = request.Address,
            City = request.City,
            Capacity = request.Capacity,
            VenueType = request.Type
        };
        context.Venues.Add(entity);
        await context.SaveChangesAsync();
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<ActionResult<VenueDto>> Update(string id, VenueRequest request)
    {
        if (User.IsClient()) return Forbid();
        var entity = await context.Venues.FindAsync(id);
        if (entity is null) return NotFound();
        entity.VenueName = request.Name;
        entity.AddressLine = request.Address;
        entity.City = request.City;
        entity.Capacity = request.Capacity;
        entity.VenueType = request.Type;
        await context.SaveChangesAsync();
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (User.IsClient()) return Forbid();
        var entity = await context.Venues.FindAsync(id);
        if (entity is null) return NotFound();
        context.Venues.Remove(entity);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
