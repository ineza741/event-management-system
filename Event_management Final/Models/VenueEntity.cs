namespace Event_management_Final.Models;

public class VenueEntity
{
    public string VenueId { get; set; } = string.Empty;
    public string VenueName { get; set; } = string.Empty;
    public string AddressLine { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public string VenueType { get; set; } = string.Empty;
    public ICollection<EventEntity> Events { get; set; } = [];
}
