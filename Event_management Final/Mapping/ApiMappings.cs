using Event_management_Final.DTOs;
using Event_management_Final.Models;

namespace Event_management_Final.Mapping;

public static class ApiMappings
{
    public static RoleDto ToDto(this RoleEntity role) =>
        new(role.RoleId, role.RoleName, role.Description);

    public static UserDto ToDto(this UserEntity user) =>
        new(
            user.UserId,
            user.FirstName,
            user.LastName,
            user.Username,
            user.Phone,
            $"{user.FirstName} {user.LastName}".Trim(),
            user.Email,
            user.RoleId,
            user.Status,
            user.JoinedDate.ToString("yyyy-MM-dd"),
            user.Department
        );

    public static CategoryDto ToDto(this CategoryEntity category) =>
        new(category.CategoryId, category.CategoryName, category.Description, category.ColorCode);

    public static VenueDto ToDto(this VenueEntity venue) =>
        new(venue.VenueId, venue.VenueName, venue.AddressLine, venue.City, venue.Capacity, venue.VenueType);

    public static EventDto ToDto(this EventEntity item) =>
        new(
            item.EventId,
            item.CategoryId,
            item.VenueId,
            item.StartDate.ToString("yyyy-MM-dd"),
            item.EndDate.ToString("yyyy-MM-dd"),
            item.StartTime.ToString("HH:mm"),
            item.Description,
            item.Capacity,
            item.EventStatus,
            item.OrganizerId,
            item.Title,
            item.SeatTypes.Select(seat => new SeatTypeDto(seat.SeatName, seat.Price)).ToList()
        );

    public static BookingDto ToDto(this BookingEntity booking) =>
        new(booking.BookingId, booking.BookingCode, booking.EventId, booking.UserId, booking.SeatType, booking.Quantity, booking.FullName, booking.Email, booking.Price, booking.BookingStatus, booking.BookedAt.ToString("yyyy-MM-dd"));

    public static FeedbackDto ToDto(this FeedbackEntity feedback) =>
        new(feedback.FeedbackId, feedback.EventId, feedback.UserId, feedback.Rating, feedback.Message, feedback.SubmittedAt.ToString("yyyy-MM-dd"));
}
