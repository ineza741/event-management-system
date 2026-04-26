namespace Event_management_Final.Models;

public class BookingEntity
{
    public string BookingId { get; set; } = string.Empty;
    public string BookingCode { get; set; } = string.Empty;
    public string EventId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string SeatType { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string BookingStatus { get; set; } = string.Empty;
    public DateOnly BookedAt { get; set; }

    public EventEntity? Event { get; set; }
    public UserEntity? User { get; set; }
}
