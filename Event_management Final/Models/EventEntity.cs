namespace Event_management_Final.Models;

public class EventEntity
{
    public string EventId { get; set; } = string.Empty;
    public string CategoryId { get; set; } = string.Empty;
    public string VenueId { get; set; } = string.Empty;
    public string OrganizerId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public string EventStatus { get; set; } = string.Empty;

    public CategoryEntity? Category { get; set; }
    public VenueEntity? Venue { get; set; }
    public UserEntity? Organizer { get; set; }
    public ICollection<EventSeatTypeEntity> SeatTypes { get; set; } = [];
    public ICollection<BookingEntity> Bookings { get; set; } = [];
    public ICollection<FeedbackEntity> FeedbackItems { get; set; } = [];
}
