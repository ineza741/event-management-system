using System.Security.Claims;

namespace Event_management_Final.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static string? GetUserId(this ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier);

    public static string? GetRoleName(this ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.Role);

    public static bool IsAdmin(this ClaimsPrincipal user) => user.GetRoleName() == "admin";
    public static bool IsManager(this ClaimsPrincipal user) => user.GetRoleName() == "manager";
    public static bool IsClient(this ClaimsPrincipal user) => user.GetRoleName() == "client";
}
