using Event_management_Final.Data;
using Event_management_Final.Models;
using Microsoft.EntityFrameworkCore;

namespace Event_management_Final.Services;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EventManagementDbContext>();
        var passwordService = scope.ServiceProvider.GetRequiredService<PasswordService>();

        if (!await context.Database.CanConnectAsync())
        {
            await context.Database.EnsureCreatedAsync();
        }

        if (await context.Users.AnyAsync())
        {
            return;
        }

        var roles = new List<RoleEntity>
        {
            new() { RoleId = "admin", RoleName = "Admin", Description = "Full control of users, events, bookings, reports, and settings." },
            new() { RoleId = "manager", RoleName = "Event Manager", Description = "Manages assigned events, bookings, feedback, and reports." },
            new() { RoleId = "client", RoleName = "Client", Description = "Browses events, books tickets, cancels bookings, and gives feedback." }
        };
        context.Roles.AddRange(roles);

        List<UserEntity> users =
        [
            new() { UserId = "u1", RoleId = "admin", FirstName = "Amina", LastName = "Jacobs", Username = "amina.admin", Email = "admin@campus.edu", Phone = "+27110000001", Status = "Active", Department = "Administration", JoinedDate = new DateOnly(2025, 1, 12) },
            new() { UserId = "u2", RoleId = "manager", FirstName = "Thabo", LastName = "Mokoena", Username = "thabo.events", Email = "manager@campus.edu", Phone = "+27110000002", Status = "Active", Department = "Student Affairs", JoinedDate = new DateOnly(2025, 2, 4) },
            new() { UserId = "u3", RoleId = "manager", FirstName = "Priya", LastName = "Naidoo", Username = "priya.arts", Email = "arts.manager@campus.edu", Phone = "+27110000003", Status = "Active", Department = "Arts Council", JoinedDate = new DateOnly(2025, 3, 18) },
            new() { UserId = "u4", RoleId = "client", FirstName = "Lerato", LastName = "Dlamini", Username = "lerato.client", Email = "client@campus.edu", Phone = "+27110000004", Status = "Active", Department = "Computer Science", JoinedDate = new DateOnly(2025, 4, 1) },
            new() { UserId = "u5", RoleId = "client", FirstName = "Maya", LastName = "Peterson", Username = "maya.biz", Email = "maya@student.edu", Phone = "+27110000005", Status = "Pending", Department = "Business School", JoinedDate = new DateOnly(2025, 5, 9) },
            new() { UserId = "u6", RoleId = "client", FirstName = "Sipho", LastName = "Khumalo", Username = "sipho.eng", Email = "sipho@student.edu", Phone = "+27110000006", Status = "Active", Department = "Engineering", JoinedDate = new DateOnly(2025, 6, 21) }
        ];
        users.ForEach(user => user.PasswordHash = passwordService.HashPassword(user, "password123"));
        context.Users.AddRange(users);

        context.Categories.AddRange(
            new CategoryEntity { CategoryId = "c1", CategoryName = "Academic", Description = "Lectures, research showcases, seminars, and workshops.", ColorCode = "#2364aa" },
            new CategoryEntity { CategoryId = "c2", CategoryName = "Cultural", Description = "Concerts, exhibitions, festivals, and heritage events.", ColorCode = "#b23a48" },
            new CategoryEntity { CategoryId = "c3", CategoryName = "Sports", Description = "Campus leagues, tournaments, wellness days, and competitions.", ColorCode = "#1f7a5c" },
            new CategoryEntity { CategoryId = "c4", CategoryName = "Career", Description = "Recruitment drives, networking, expos, and employer talks.", ColorCode = "#7c3aed" },
            new CategoryEntity { CategoryId = "c5", CategoryName = "Community", Description = "Outreach, volunteering, leadership, and residence events.", ColorCode = "#b7791f" }
        );

        context.Venues.AddRange(
            new VenueEntity { VenueId = "v1", VenueName = "Mandela Auditorium", AddressLine = "12 Central Campus Road", City = "Johannesburg", Capacity = 850, VenueType = "Auditorium" },
            new VenueEntity { VenueId = "v2", VenueName = "Innovation Hub", AddressLine = "4 Tech Avenue", City = "Johannesburg", Capacity = 220, VenueType = "Conference Centre" },
            new VenueEntity { VenueId = "v3", VenueName = "Soweto Sports Arena", AddressLine = "88 Arena Drive", City = "Soweto", Capacity = 1400, VenueType = "Sports Venue" },
            new VenueEntity { VenueId = "v4", VenueName = "Library Atrium", AddressLine = "1 Knowledge Walk", City = "Johannesburg", Capacity = 300, VenueType = "Exhibition Space" },
            new VenueEntity { VenueId = "v5", VenueName = "Riverside Lawn", AddressLine = "West Campus Garden", City = "Auckland Park", Capacity = 600, VenueType = "Outdoor" }
        );

        List<EventEntity> events =
        [
            new() { EventId = "e1", Title = "AI Research Symposium", CategoryId = "c1", VenueId = "v1", StartDate = new DateOnly(2026, 5, 8), EndDate = new DateOnly(2026, 5, 8), StartTime = new TimeOnly(9, 0), Description = "A full-day showcase of student and faculty AI research with panel discussions.", Capacity = 500, EventStatus = "Ongoing", OrganizerId = "u2" },
            new() { EventId = "e2", Title = "Campus Jazz Evening", CategoryId = "c2", VenueId = "v5", StartDate = new DateOnly(2026, 5, 17), EndDate = new DateOnly(2026, 5, 17), StartTime = new TimeOnly(18, 30), Description = "Live performances from the university jazz ensemble and invited alumni artists.", Capacity = 450, EventStatus = "Ongoing", OrganizerId = "u3" },
            new() { EventId = "e3", Title = "Interfaculty Football Final", CategoryId = "c3", VenueId = "v3", StartDate = new DateOnly(2026, 6, 2), EndDate = new DateOnly(2026, 6, 2), StartTime = new TimeOnly(15, 0), Description = "Final match of the interfaculty football tournament with awards ceremony.", Capacity = 1200, EventStatus = "Upcoming", OrganizerId = "u2" },
            new() { EventId = "e4", Title = "Graduate Career Expo", CategoryId = "c4", VenueId = "v2", StartDate = new DateOnly(2026, 6, 11), EndDate = new DateOnly(2026, 6, 12), StartTime = new TimeOnly(10, 0), Description = "Meet recruiters, attend CV clinics, and join mock interview sessions.", Capacity = 220, EventStatus = "Upcoming", OrganizerId = "u2" },
            new() { EventId = "e5", Title = "Student Leadership Breakfast", CategoryId = "c5", VenueId = "v4", StartDate = new DateOnly(2026, 4, 28), EndDate = new DateOnly(2026, 4, 28), StartTime = new TimeOnly(8, 0), Description = "Networking breakfast for society leaders and residence representatives.", Capacity = 180, EventStatus = "Ended", OrganizerId = "u3" },
            new() { EventId = "e6", Title = "Digital Art Pop-Up", CategoryId = "c2", VenueId = "v4", StartDate = new DateOnly(2026, 7, 5), EndDate = new DateOnly(2026, 7, 6), StartTime = new TimeOnly(14, 0), Description = "Interactive exhibition featuring digital installations and student media projects.", Capacity = 260, EventStatus = "Upcoming", OrganizerId = "u3" }
        ];
        context.Events.AddRange(events);

        context.EventSeatTypes.AddRange(
            new EventSeatTypeEntity { EventId = "e1", SeatName = "Standard", Price = 120 },
            new EventSeatTypeEntity { EventId = "e1", SeatName = "VIP", Price = 220 },
            new EventSeatTypeEntity { EventId = "e2", SeatName = "Student", Price = 55 },
            new EventSeatTypeEntity { EventId = "e2", SeatName = "Standard", Price = 80 },
            new EventSeatTypeEntity { EventId = "e2", SeatName = "VIP", Price = 140 },
            new EventSeatTypeEntity { EventId = "e3", SeatName = "Student", Price = 35 },
            new EventSeatTypeEntity { EventId = "e3", SeatName = "Standard", Price = 45 },
            new EventSeatTypeEntity { EventId = "e4", SeatName = "General Access", Price = 0 },
            new EventSeatTypeEntity { EventId = "e5", SeatName = "Standard", Price = 65 },
            new EventSeatTypeEntity { EventId = "e6", SeatName = "Student", Price = 25 },
            new EventSeatTypeEntity { EventId = "e6", SeatName = "Standard", Price = 35 }
        );

        context.Bookings.AddRange(
            new BookingEntity { BookingId = "b1", BookingCode = "BK-104251", EventId = "e1", UserId = "u4", SeatType = "Standard", Quantity = 1, FullName = "Lerato Dlamini", Email = "client@campus.edu", Price = 120, BookingStatus = "Confirmed", BookedAt = new DateOnly(2026, 4, 10) },
            new BookingEntity { BookingId = "b2", BookingCode = "BK-104252", EventId = "e2", UserId = "u4", SeatType = "VIP", Quantity = 1, FullName = "Lerato Dlamini", Email = "client@campus.edu", Price = 140, BookingStatus = "Confirmed", BookedAt = new DateOnly(2026, 4, 12) },
            new BookingEntity { BookingId = "b3", BookingCode = "BK-104253", EventId = "e3", UserId = "u5", SeatType = "Standard", Quantity = 2, FullName = "Maya Peterson", Email = "maya@student.edu", Price = 90, BookingStatus = "Pending", BookedAt = new DateOnly(2026, 4, 15) },
            new BookingEntity { BookingId = "b4", BookingCode = "BK-104254", EventId = "e1", UserId = "u6", SeatType = "Standard", Quantity = 1, FullName = "Sipho Khumalo", Email = "sipho@student.edu", Price = 120, BookingStatus = "Confirmed", BookedAt = new DateOnly(2026, 4, 16) },
            new BookingEntity { BookingId = "b5", BookingCode = "BK-104255", EventId = "e5", UserId = "u5", SeatType = "Standard", Quantity = 1, FullName = "Maya Peterson", Email = "maya@student.edu", Price = 65, BookingStatus = "Cancelled", BookedAt = new DateOnly(2026, 4, 17) },
            new BookingEntity { BookingId = "b6", BookingCode = "BK-104256", EventId = "e6", UserId = "u6", SeatType = "Student", Quantity = 3, FullName = "Sipho Khumalo", Email = "sipho@student.edu", Price = 75, BookingStatus = "Confirmed", BookedAt = new DateOnly(2026, 4, 18) }
        );

        context.Feedback.AddRange(
            new FeedbackEntity { FeedbackId = "f1", EventId = "e5", UserId = "u4", Rating = 5, Message = "Great coordination and the registration desk moved quickly.", SubmittedAt = new DateOnly(2026, 4, 18) },
            new FeedbackEntity { FeedbackId = "f2", EventId = "e2", UserId = "u5", Rating = 4, Message = "Loved the performers. More seating signs would help.", SubmittedAt = new DateOnly(2026, 4, 19) },
            new FeedbackEntity { FeedbackId = "f3", EventId = "e1", UserId = "u6", Rating = 5, Message = "The speaker lineup looks excellent. Looking forward to it.", SubmittedAt = new DateOnly(2026, 4, 20) }
        );

        await context.SaveChangesAsync();
    }
}
