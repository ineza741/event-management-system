using Event_management_Final.Models;
using Microsoft.AspNetCore.Identity;

namespace Event_management_Final.Services;

public class PasswordService
{
    private readonly PasswordHasher<UserEntity> _hasher = new();

    public string HashPassword(UserEntity user, string password) => _hasher.HashPassword(user, password);

    public bool VerifyPassword(UserEntity user, string password) =>
        _hasher.VerifyHashedPassword(user, user.PasswordHash, password) != PasswordVerificationResult.Failed;
}
