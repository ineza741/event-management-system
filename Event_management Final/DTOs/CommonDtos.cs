namespace Event_management_Final.DTOs;

public record RoleDto(string Id, string Name, string Description);

public record UserDto(
    string Id,
    string FirstName,
    string LastName,
    string Username,
    string Phone,
    string Name,
    string Email,
    string Role,
    string Status,
    string Joined,
    string Department
);

public record CategoryDto(string Id, string Name, string Description, string Color);
public record VenueDto(string Id, string Name, string Address, string City, int Capacity, string Type);
public record SeatTypeDto(string Name, decimal Price);

public record EventDto(
    string Id,
    string CategoryId,
    string VenueId,
    string StartDate,
    string EndDate,
    string Time,
    string Description,
    int Capacity,
    string Status,
    string OrganizerId,
    string Title,
    List<SeatTypeDto> SeatTypes
);

public record BookingDto(
    string Id,
    string BookingCode,
    string EventId,
    string UserId,
    string SeatType,
    int Quantity,
    string FullName,
    string Email,
    decimal Price,
    string Status,
    string BookedAt
);

public record FeedbackDto(string Id, string EventId, string UserId, int Rating, string Message, string SubmittedAt);

public record BootstrapDto(
    List<RoleDto> Roles,
    List<UserDto> Users,
    List<CategoryDto> Categories,
    List<VenueDto> Venues,
    List<EventDto> Events,
    List<BookingDto> Bookings,
    List<FeedbackDto> Feedback
);

public record UserUpsertRequest(
    string FirstName,
    string LastName,
    string Username,
    string Email,
    string Phone,
    string Role,
    string Status,
    string Department,
    string? Password
);

public record CategoryRequest(string Name, string Description, string Color);
public record VenueRequest(string Name, string Address, string City, int Capacity, string Type);
public record EventRequest(
    string Title,
    string CategoryId,
    string VenueId,
    string StartDate,
    string EndDate,
    string Time,
    string Description,
    int Capacity,
    string Status,
    string OrganizerId,
    List<SeatTypeDto> SeatTypes
);

public record BookingRequest(string EventId, string SeatType, int Quantity, decimal Price, string FullName, string Email);
public record BookingUpdateRequest(string EventId, string SeatType, int Quantity, decimal Price, string FullName, string Email, string Status);
public record FeedbackRequest(string EventId, int Rating, string Message);
