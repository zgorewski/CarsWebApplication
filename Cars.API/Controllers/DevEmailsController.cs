using Cars.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Controllers;

/// <summary>
/// Skrzynka deweloperska – podgląd wiadomości zapisanych przez DevEmailSender (gdy brak konfiguracji SMTP).
/// Dostępna tylko w środowisku Development.
/// </summary>
[ApiController]
[Route("api/dev/emails")]
[AllowAnonymous]
public class DevEmailsController(IWebHostEnvironment env, IEmailSender emailSender) : ControllerBase
{
    // GET /api/dev/emails?to=adres@x.pl
    [HttpGet]
    public ActionResult<IEnumerable<DevEmail>> Get([FromQuery] string? to)
    {
        if (!env.IsDevelopment() || emailSender is not DevEmailSender devSender) return NotFound();

        var emails = devSender.ReadAll();
        if (!string.IsNullOrWhiteSpace(to))
            emails = emails.Where(e => e.To.Equals(to, StringComparison.OrdinalIgnoreCase));

        return Ok(emails.Take(50));
    }
}
