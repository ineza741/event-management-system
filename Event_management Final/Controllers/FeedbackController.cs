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
public class FeedbackController(EventManagementDbContext context) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<FeedbackDto>>> GetAll()
    {
        IQueryable<FeedbackEntity> query = context.Feedback.AsQueryable();
        if (User.IsClient())
        {
            query = query.Where(x => x.UserId == User.GetUserId());
        }
        else if (User.IsManager())
        {
            var eventIds = await context.Events.Where(x => x.OrganizerId == User.GetUserId()).Select(x => x.EventId).ToListAsync();
            query = query.Where(x => eventIds.Contains(x.EventId));
        }

        var feedback = await query.AsNoTracking().ToListAsync();
        return Ok(feedback.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<FeedbackDto>> Create(FeedbackRequest request)
    {
        if (!User.IsClient()) return Forbid();
        var item = new FeedbackEntity
        {
            FeedbackId = IdGenerator.NewId("f"),
            EventId = request.EventId,
            UserId = User.GetUserId()!,
            Rating = request.Rating,
            Message = request.Message,
            SubmittedAt = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        context.Feedback.Add(item);
        await context.SaveChangesAsync();
        return Ok(item.ToDto());
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (!User.IsAdmin()) return Forbid();
        var item = await context.Feedback.FindAsync(id);
        if (item is null) return NotFound();
        context.Feedback.Remove(item);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
