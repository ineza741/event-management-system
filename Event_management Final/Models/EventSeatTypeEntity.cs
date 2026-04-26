namespace Event_management_Final.Models;

public class EventSeatTypeEntity
{
    public int SeatTypeId { get; set; }
    public string EventId { get; set; } = string.Empty;
    public string SeatName { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public EventEntity? Event { get; set; }
}
