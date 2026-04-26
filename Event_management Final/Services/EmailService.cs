using System.Net;
using System.Net.Mail;
using Event_management_Final.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Event_management_Final.Services;

public class EmailService(IOptions<EmailSettings> emailOptions, ILogger<EmailService> logger)
{
    private readonly EmailSettings _settings = emailOptions.Value;

    public async Task SendAccountCreatedEmailAsync(string recipientEmail, string fullName, string role)
    {
        if (!_settings.Enabled || string.IsNullOrWhiteSpace(_settings.SenderEmail) || string.IsNullOrWhiteSpace(_settings.SenderPassword))
        {
            return;
        }

        using var message = new MailMessage
        {
            From = new MailAddress(_settings.SenderEmail, _settings.SenderName),
            Subject = "Your Campus Events Planner account was created",
            Body = $"""
                   Hello {fullName},

                   Your account has been created successfully in Campus Events Planner.

                   Account role: {role}
                   Email: {recipientEmail}

                   You can now sign in and start managing or booking events.

                   Regards,
                   Campus Events Planner
                   """,
            IsBodyHtml = false
        };
        message.To.Add(recipientEmail);

        using var client = new SmtpClient(_settings.Host, _settings.Port)
        {
            EnableSsl = _settings.EnableSsl,
            Credentials = new NetworkCredential(_settings.SenderEmail, _settings.SenderPassword)
        };

        await client.SendMailAsync(message);
        logger.LogInformation("Account notification email sent to {RecipientEmail}.", recipientEmail);
    }

    public async Task SendBookingConfirmationEmailAsync(string recipientEmail, string fullName, string bookingCode, string eventTitle, string seatType, int quantity)
    {
        if (!_settings.Enabled || string.IsNullOrWhiteSpace(_settings.SenderEmail) || string.IsNullOrWhiteSpace(_settings.SenderPassword))
        {
            return;
        }

        using var message = new MailMessage
        {
            From = new MailAddress(_settings.SenderEmail, _settings.SenderName),
            Subject = "Your event booking code",
            Body = $"""
                   Hello {fullName},

                   Your booking has been confirmed successfully.

                   Event: {eventTitle}
                   Seat type: {seatType}
                   Tickets: {quantity}
                   Booking code: {bookingCode}

                   Please keep this code safe because it can be used to verify your booking.

                   Regards,
                   Campus Events Planner
                   """,
            IsBodyHtml = false
        };
        message.To.Add(recipientEmail);

        using var client = new SmtpClient(_settings.Host, _settings.Port)
        {
            EnableSsl = _settings.EnableSsl,
            Credentials = new NetworkCredential(_settings.SenderEmail, _settings.SenderPassword)
        };

        await client.SendMailAsync(message);
        logger.LogInformation("Booking confirmation email sent to {RecipientEmail}.", recipientEmail);
    }
}
