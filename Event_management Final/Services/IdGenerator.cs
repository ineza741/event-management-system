namespace Event_management_Final.Services;

public static class IdGenerator
{
    public static string NewId(string prefix) =>
        $"{prefix}{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds():x}{Random.Shared.Next(100, 999)}";
}
