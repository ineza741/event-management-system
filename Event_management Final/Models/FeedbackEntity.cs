namespace Event_management_Final.Models;

public class FeedbackEntity
{
    public string FeedbackId { get; set; } = string.Empty;
    public string EventId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public int Rating { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateOnly SubmittedAt { get; set; }

    public EventEntity? Event { get; set; }
    public UserEntity? User { get; set; }
}
