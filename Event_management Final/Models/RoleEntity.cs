namespace Event_management_Final.Models;

public class RoleEntity
{
    public string RoleId { get; set; } = string.Empty;
    public string RoleName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ICollection<UserEntity> Users { get; set; } = [];
}
