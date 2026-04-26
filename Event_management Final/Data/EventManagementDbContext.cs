using Event_management_Final.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace Event_management_Final.Data;

public class EventManagementDbContext(DbContextOptions<EventManagementDbContext> options) : DbContext(options)
{
    public DbSet<RoleEntity> Roles => Set<RoleEntity>();
    public DbSet<UserEntity> Users => Set<UserEntity>();
    public DbSet<CategoryEntity> Categories => Set<CategoryEntity>();
    public DbSet<VenueEntity> Venues => Set<VenueEntity>();
    public DbSet<EventEntity> Events => Set<EventEntity>();
    public DbSet<EventSeatTypeEntity> EventSeatTypes => Set<EventSeatTypeEntity>();
    public DbSet<BookingEntity> Bookings => Set<BookingEntity>();
    public DbSet<FeedbackEntity> Feedback => Set<FeedbackEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RoleEntity>().ToTable("roles").HasKey(x => x.RoleId);
        modelBuilder.Entity<UserEntity>().ToTable("users").HasKey(x => x.UserId);
        modelBuilder.Entity<CategoryEntity>().ToTable("categories").HasKey(x => x.CategoryId);
        modelBuilder.Entity<VenueEntity>().ToTable("venues").HasKey(x => x.VenueId);
        modelBuilder.Entity<EventEntity>().ToTable("events").HasKey(x => x.EventId);
        modelBuilder.Entity<EventSeatTypeEntity>().ToTable("event_seat_types").HasKey(x => x.SeatTypeId);
        modelBuilder.Entity<BookingEntity>().ToTable("bookings").HasKey(x => x.BookingId);
        modelBuilder.Entity<FeedbackEntity>().ToTable("feedback").HasKey(x => x.FeedbackId);

        modelBuilder.Entity<UserEntity>().HasIndex(x => x.Email).IsUnique();
        modelBuilder.Entity<UserEntity>().HasIndex(x => x.Username).IsUnique();
        modelBuilder.Entity<BookingEntity>().Property(x => x.Price).HasPrecision(10, 2);
        modelBuilder.Entity<EventSeatTypeEntity>().Property(x => x.Price).HasPrecision(10, 2);

        modelBuilder.Entity<UserEntity>()
            .HasOne(x => x.Role)
            .WithMany(x => x.Users)
            .HasForeignKey(x => x.RoleId);

        modelBuilder.Entity<EventEntity>()
            .HasOne(x => x.Category)
            .WithMany(x => x.Events)
            .HasForeignKey(x => x.CategoryId);

        modelBuilder.Entity<EventEntity>()
            .HasOne(x => x.Venue)
            .WithMany(x => x.Events)
            .HasForeignKey(x => x.VenueId);

        modelBuilder.Entity<EventEntity>()
            .HasOne(x => x.Organizer)
            .WithMany(x => x.OrganizedEvents)
            .HasForeignKey(x => x.OrganizerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<EventSeatTypeEntity>()
            .HasOne(x => x.Event)
            .WithMany(x => x.SeatTypes)
            .HasForeignKey(x => x.EventId);

        modelBuilder.Entity<BookingEntity>()
            .HasOne(x => x.Event)
            .WithMany(x => x.Bookings)
            .HasForeignKey(x => x.EventId);

        modelBuilder.Entity<BookingEntity>()
            .HasOne(x => x.User)
            .WithMany(x => x.Bookings)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<FeedbackEntity>()
            .HasOne(x => x.Event)
            .WithMany(x => x.FeedbackItems)
            .HasForeignKey(x => x.EventId);

        modelBuilder.Entity<FeedbackEntity>()
            .HasOne(x => x.User)
            .WithMany(x => x.FeedbackItems)
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            ConfigureSnakeCase(entity);
        }
    }

    private static void ConfigureSnakeCase(IMutableEntityType entityType)
    {
        foreach (var property in entityType.GetProperties())
        {
            property.SetColumnName(ToSnakeCase(property.Name));
        }

        foreach (var key in entityType.GetKeys())
        {
            key.SetName(ToSnakeCase(key.GetName() ?? string.Empty));
        }

        foreach (var foreignKey in entityType.GetForeignKeys())
        {
            foreignKey.SetConstraintName(ToSnakeCase(foreignKey.GetConstraintName() ?? string.Empty));
        }

        foreach (var index in entityType.GetIndexes())
        {
            index.SetDatabaseName(ToSnakeCase(index.GetDatabaseName() ?? string.Empty));
        }
    }

    private static string ToSnakeCase(string value)
    {
        if (string.IsNullOrWhiteSpace(value)) return value;

        var chars = new List<char>(value.Length + 8);
        for (var index = 0; index < value.Length; index++)
        {
            var current = value[index];
            if (char.IsUpper(current))
            {
                if (index > 0) chars.Add('_');
                chars.Add(char.ToLowerInvariant(current));
            }
            else
            {
                chars.Add(current);
            }
        }

        return new string(chars.ToArray());
    }
}
