using System.Net;
using System.Net.Mail;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Cars.API.Services;

public interface IEmailSender
{
    Task SendAsync(string to, string subject, string htmlBody);
}

/// <summary>Dane serwera SMTP – przechowywane w User Secrets (Smtp:Host, Smtp:User, Smtp:Password, ...).</summary>
public class SmtpSettings
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public string User { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string From { get; set; } = "no-reply@cars.local";
    public bool EnableSsl { get; set; } = true;
}

/// <summary>Wysyłka przez SMTP (używana, gdy w konfiguracji jest Smtp:Host).</summary>
public class SmtpEmailSender(SmtpSettings settings, ILogger<SmtpEmailSender> logger) : IEmailSender
{
    public async Task SendAsync(string to, string subject, string htmlBody)
    {
        using var client = new SmtpClient(settings.Host, settings.Port)
        {
            EnableSsl = settings.EnableSsl,
            Credentials = new NetworkCredential(settings.User, settings.Password)
        };
        using var message = new MailMessage(settings.From, to, subject, htmlBody) { IsBodyHtml = true };
        await client.SendMailAsync(message);
        logger.LogInformation("Wysłano e-mail \"{Subject}\" do {To}", subject, to);
    }
}

public record DevEmail(string To, string Subject, string Html, IReadOnlyList<string> Links, DateTime SentAt);

/// <summary>
/// Tryb deweloperski bez SMTP: wiadomości zapisywane są w katalogu dev-emails (JSON) i logowane w konsoli.
/// Podgląd: GET /api/dev/emails (tylko środowisko Development).
/// </summary>
public partial class DevEmailSender(IWebHostEnvironment env, ILogger<DevEmailSender> logger) : IEmailSender
{
    public string Folder => Path.Combine(env.ContentRootPath, "dev-emails");

    public async Task SendAsync(string to, string subject, string htmlBody)
    {
        Directory.CreateDirectory(Folder);
        var links = LinkRegex().Matches(htmlBody).Select(m => WebUtility.HtmlDecode(m.Groups[1].Value)).ToList();
        var email = new DevEmail(to, subject, htmlBody, links, DateTime.UtcNow);
        var file = Path.Combine(Folder, $"{DateTime.UtcNow:yyyyMMdd-HHmmss-fff}-{Guid.NewGuid():N}.json");
        await File.WriteAllTextAsync(file, JsonSerializer.Serialize(email));
        logger.LogWarning("[DEV EMAIL] do: {To} | {Subject} | link: {Link}", to, subject, links.FirstOrDefault());
    }

    public IEnumerable<DevEmail> ReadAll()
    {
        if (!Directory.Exists(Folder)) return [];
        return Directory.GetFiles(Folder, "*.json")
            .OrderByDescending(f => f)
            .Select(f => JsonSerializer.Deserialize<DevEmail>(File.ReadAllText(f))!)
            .ToList();
    }

    [GeneratedRegex("href=\"([^\"]+)\"")]
    private static partial Regex LinkRegex();
}
