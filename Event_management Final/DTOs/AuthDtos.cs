namespace Event_management_Final.DTOs;

public record LoginRequest(string Email, string Password, bool Remember);
public record RegisterRequest(
    string FirstName,
    string LastName,
    string Email,
    string Phone,
    string Username,
    string Role,
    string Password
);

public record AuthResponse(string Token, UserDto User);
