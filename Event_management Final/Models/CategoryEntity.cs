namespace Event_management_Final.Models;

public class CategoryEntity
{
    public string CategoryId { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ColorCode { get; set; } = string.Empty;
    public ICollection<EventEntity> Events { get; set; } = [];
}
