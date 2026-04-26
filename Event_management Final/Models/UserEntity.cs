namespace Event_management_Final.Models;

public class UserEntity
{
    public string UserId { get; set; } = string.Empty;
    public string RoleId { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public DateOnly JoinedDate { get; set; }

    public RoleEntity? Role { get; set; }
    public ICollection<EventEntity> OrganizedEvents { get; set; } = [];
    public ICollection<BookingEntity> Bookings { get; set; } = [];
    public ICollection<FeedbackEntity> FeedbackItems { get; set; } = [];
}
