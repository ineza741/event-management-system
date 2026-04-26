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
public class BookingsController(EventManagementDbContext context, EmailService emailService, ILogger<BookingsController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BookingDto>>> GetAll()
    {
        IQueryable<BookingEntity> query = context.Bookings.AsQueryable();
        if (User.IsClient())
        {
            query = query.Where(x => x.UserId == User.GetUserId());
        }
        else if (User.IsManager())
        {
            var eventIds = await context.Events.Where(x => x.OrganizerId == User.GetUserId()).Select(x => x.EventId).ToListAsync();
            query = query.Where(x => eventIds.Contains(x.EventId));
        }

        var bookings = await query.AsNoTracking().ToListAsync();
        return Ok(bookings.Select(x => x.ToDto()));
    }

    [HttpPost]
    public async Task<ActionResult<BookingDto>> Create(BookingRequest request)
    {
        if (User.IsManager()) return Forbid();
        if (request.Quantity < 1)
        {
            return BadRequest(new { message = "Select at least 1 ticket." });
        }

        var eventEntity = await context.Events
            .Include(x => x.SeatTypes)
            .FirstOrDefaultAsync(x => x.EventId == request.EventId);
        if (eventEntity is null) return NotFound(new { message = "Event not found." });
        if (eventEntity.EventStatus != "Ongoing")
        {
            return BadRequest(new { message = "Tickets can only be booked for ongoing events." });
        }
        var seatType = eventEntity.SeatTypes.FirstOrDefault(x => x.SeatName == request.SeatType);
        if (seatType is null)
        {
            return BadRequest(new { message = "Selected seat type is not available for this event." });
        }

        var bookedTickets = await context.Bookings
            .Where(x => x.EventId == request.EventId && x.BookingStatus != "Cancelled")
            .SumAsync(x => (int?)x.Quantity) ?? 0;
        var availableTickets = Math.Max(0, eventEntity.Capacity - bookedTickets);
        if (request.Quantity > availableTickets)
        {
            return BadRequest(new { message = $"Only {availableTickets} ticket{(availableTickets == 1 ? "" : "s")} available for this event." });
        }

        var bookingCode = $"BK-{Random.Shared.Next(100000, 999999)}";
        var booking = new BookingEntity
        {
            BookingId = IdGenerator.NewId("b"),
            BookingCode = bookingCode,
            EventId = request.EventId,
            UserId = User.IsClient() ? User.GetUserId()! : User.GetUserId()!,
            SeatType = request.SeatType,
            Quantity = request.Quantity,
            FullName = request.FullName,
            Email = request.Email,
            Price = seatType.Price * request.Quantity,
            BookingStatus = "Confirmed",
            BookedAt = DateOnly.FromDateTime(DateTime.UtcNow)
        };
        context.Bookings.Add(booking);
        await context.SaveChangesAsync();

        try
        {
            await emailService.SendBookingConfirmationEmailAsync(booking.Email, booking.FullName, booking.BookingCode, eventEntity.Title, booking.SeatType, booking.Quantity);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Booking {BookingId} was created but confirmation email could not be sent.", booking.BookingId);
        }

        return Ok(booking.ToDto());
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<BookingDto>> Update(string id, BookingUpdateRequest request)
    {
        if (!User.IsAdmin()) return Forbid();
        var booking = await context.Bookings.FindAsync(id);
        if (booking is null) return NotFound();
        if (request.Quantity < 1)
        {
            return BadRequest(new { message = "Select at least 1 ticket." });
        }

        var eventEntity = await context.Events.FirstOrDefaultAsync(x => x.EventId == request.EventId);
        if (eventEntity is null) return NotFound(new { message = "Event not found." });
        var bookedTickets = await context.Bookings
            .Where(x => x.EventId == request.EventId && x.BookingStatus != "Cancelled" && x.BookingId != id)
            .SumAsync(x => (int?)x.Quantity) ?? 0;
        var availableTickets = Math.Max(0, eventEntity.Capacity - bookedTickets);
        if (request.Quantity > availableTickets)
        {
            return BadRequest(new { message = $"Only {availableTickets} ticket{(availableTickets == 1 ? "" : "s")} available for this event." });
        }

        var seatType = await context.EventSeatTypes.FirstOrDefaultAsync(x => x.EventId == request.EventId && x.SeatName == request.SeatType);
        if (seatType is null)
        {
            return BadRequest(new { message = "Selected seat type is not available for this event." });
        }

        booking.EventId = request.EventId;
        booking.SeatType = request.SeatType;
        booking.Quantity = request.Quantity;
        booking.Price = seatType.Price * request.Quantity;
        booking.FullName = request.FullName;
        booking.Email = request.Email;
        booking.BookingStatus = request.Status;
        await context.SaveChangesAsync();
        return Ok(booking.ToDto());
    }

    [HttpPatch("{id}/cancel")]
    public async Task<ActionResult<BookingDto>> Cancel(string id)
    {
        var booking = await context.Bookings.FindAsync(id);
        if (booking is null) return NotFound();

        if (User.IsAdmin()) return Forbid();
        if (User.IsClient() && booking.UserId != User.GetUserId()) return Forbid();
        if (User.IsManager())
        {
            var ownsEvent = await context.Events.AnyAsync(x => x.EventId == booking.EventId && x.OrganizerId == User.GetUserId());
            if (!ownsEvent) return Forbid();
        }

        booking.BookingStatus = "Cancelled";
        await context.SaveChangesAsync();
        return Ok(booking.ToDto());
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (!User.IsAdmin()) return Forbid();
        var booking = await context.Bookings.FindAsync(id);
        if (booking is null) return NotFound();
        context.Bookings.Remove(booking);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
