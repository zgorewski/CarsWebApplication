using System.Text;
using Cars.API.DTOs;
using Cars.API.Services;
using Cars.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Cars.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AccountController(
    UserManager<AppUser> userManager,
    TokenService tokenService,
    IEmailSender emailSender,
    IConfiguration configuration) : ControllerBase
{
    private string ClientUrl => configuration["Client:Url"] ?? "http://localhost:5173";

    // POST /api/account/register -> 200 (wysłany e-mail z potwierdzeniem) / 400
    [HttpPost("register")]
    public async Task<ActionResult<MessageDto>> Register(RegisterDto dto)
    {
        if (await userManager.FindByEmailAsync(dto.Email) is not null)
        {
            ModelState.AddModelError(nameof(dto.Email), "Konto z tym adresem e-mail już istnieje.");
            return ValidationProblem(ModelState);
        }

        var user = new AppUser { UserName = dto.Email, Email = dto.Email, DisplayName = dto.DisplayName.Trim() };
        var result = await userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded) return IdentityProblem(result);

        await userManager.AddToRoleAsync(user, Roles.User);
        await SendConfirmationEmail(user);

        return Ok(new MessageDto("Konto utworzone. Sprawdź skrzynkę e-mail i potwierdź adres."));
    }

    // POST /api/account/confirm-email -> 200 / 400
    [HttpPost("confirm-email")]
    public async Task<ActionResult<MessageDto>> ConfirmEmail(ConfirmEmailDto dto)
    {
        var user = await userManager.FindByIdAsync(dto.UserId);
        if (user is null) return Problem(statusCode: 400, title: "Nieprawidłowy link potwierdzający.");
        if (user.EmailConfirmed) return Ok(new MessageDto("Adres e-mail był już potwierdzony."));

        var result = await userManager.ConfirmEmailAsync(user, DecodeToken(dto.Token));
        if (!result.Succeeded) return Problem(statusCode: 400, title: "Link potwierdzający jest nieprawidłowy lub wygasł.");

        return Ok(new MessageDto("Adres e-mail został potwierdzony. Możesz się zalogować."));
    }

    // POST /api/account/resend-confirmation -> 200 (zawsze, bez ujawniania czy konto istnieje)
    [HttpPost("resend-confirmation")]
    public async Task<ActionResult<MessageDto>> ResendConfirmation(EmailDto dto)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is not null && !user.EmailConfirmed) await SendConfirmationEmail(user);
        return Ok(new MessageDto("Jeśli konto istnieje i nie jest potwierdzone, wysłaliśmy nowy link."));
    }

    // POST /api/account/login -> 200 + JWT / 401 / 403 (niepotwierdzony e-mail)
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is null || !await userManager.CheckPasswordAsync(user, dto.Password))
            return Problem(statusCode: 401, title: "Nieprawidłowy e-mail lub hasło.");

        if (!user.EmailConfirmed)
            return Problem(statusCode: 403, title: "Adres e-mail nie został potwierdzony.", type: "email-not-confirmed");

        return await CreateAuthResponse(user);
    }

    // GET /api/account/me -> 200 (dane zalogowanego użytkownika) / 401
    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserDto>> Me()
    {
        var userId = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        var user = userId is null ? null : await userManager.FindByIdAsync(userId);
        if (user is null) return Unauthorized();

        return await ToUserDto(user);
    }

    // POST /api/account/forgot-password -> 200 (zawsze)
    [HttpPost("forgot-password")]
    public async Task<ActionResult<MessageDto>> ForgotPassword(EmailDto dto)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is not null && user.EmailConfirmed)
        {
            var token = EncodeToken(await userManager.GeneratePasswordResetTokenAsync(user));
            var link = $"{ClientUrl}/reset-password?email={Uri.EscapeDataString(user.Email!)}&token={token}";
            var (subject, html) = AccountEmails.ResetPassword(user.DisplayName, link);
            await emailSender.SendAsync(user.Email!, subject, html);
        }

        return Ok(new MessageDto("Jeśli konto istnieje, wysłaliśmy link do zmiany hasła."));
    }

    // POST /api/account/reset-password -> 200 / 400
    [HttpPost("reset-password")]
    public async Task<ActionResult<MessageDto>> ResetPassword(ResetPasswordDto dto)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is null) return Problem(statusCode: 400, title: "Link do zmiany hasła jest nieprawidłowy lub wygasł.");

        var result = await userManager.ResetPasswordAsync(user, DecodeToken(dto.Token), dto.NewPassword);
        if (!result.Succeeded)
        {
            if (result.Errors.Any(e => e.Code == "InvalidToken"))
                return Problem(statusCode: 400, title: "Link do zmiany hasła jest nieprawidłowy lub wygasł.");
            return IdentityProblem(result, nameof(dto.NewPassword));
        }

        return Ok(new MessageDto("Hasło zostało zmienione. Możesz się zalogować."));
    }

    private async Task SendConfirmationEmail(AppUser user)
    {
        var token = EncodeToken(await userManager.GenerateEmailConfirmationTokenAsync(user));
        var link = $"{ClientUrl}/confirm-email?userId={user.Id}&token={token}";
        var (subject, html) = AccountEmails.ConfirmEmail(user.DisplayName, link);
        await emailSender.SendAsync(user.Email!, subject, html);
    }

    private async Task<AuthResponseDto> CreateAuthResponse(AppUser user)
    {
        var userDto = await ToUserDto(user);
        var (token, expiresAt) = tokenService.CreateToken(user, userDto.Roles);
        return new AuthResponseDto { Token = token, ExpiresAt = expiresAt, User = userDto };
    }

    private async Task<UserDto> ToUserDto(AppUser user) => new()
    {
        Id = user.Id,
        Email = user.Email ?? string.Empty,
        DisplayName = user.DisplayName,
        Roles = await userManager.GetRolesAsync(user)
    };

    // Błędy Identity (np. za słabe hasło) → 400 w formacie ValidationProblemDetails
    private ActionResult IdentityProblem(IdentityResult result, string passwordField = "Password")
    {
        foreach (var error in result.Errors)
        {
            var key = error.Code.Contains("Password") ? passwordField
                : error.Code.Contains("Email") || error.Code.Contains("UserName") ? "Email" : string.Empty;
            ModelState.AddModelError(key, error.Description);
        }
        return ValidationProblem(ModelState);
    }

    // Tokeny Identity zawierają znaki +/= – kodowanie Base64Url, żeby bezpiecznie trafiły do linku
    private static string EncodeToken(string token) => WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

    private static string DecodeToken(string token)
    {
        try { return Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(token)); }
        catch (FormatException) { return string.Empty; }
    }
}
