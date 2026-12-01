using System.ComponentModel.DataAnnotations;

namespace Cars.API.DTOs;

// DTO operacji na koncie. Walidacja atrybutami → automatyczne 400 (ValidationProblemDetails) dzięki [ApiController].

public class RegisterDto
{
    [Required(ErrorMessage = "Podaj adres e-mail.")]
    [EmailAddress(ErrorMessage = "Niepoprawny adres e-mail.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Podaj nazwę wyświetlaną.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Nazwa wyświetlana musi mieć od 2 do 50 znaków.")]
    public string DisplayName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Podaj hasło.")]
    public string Password { get; set; } = string.Empty;
}

public class LoginDto
{
    [Required(ErrorMessage = "Podaj adres e-mail.")]
    [EmailAddress(ErrorMessage = "Niepoprawny adres e-mail.")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Podaj hasło.")]
    public string Password { get; set; } = string.Empty;
}

public class ConfirmEmailDto
{
    [Required] public string UserId { get; set; } = string.Empty;
    [Required] public string Token { get; set; } = string.Empty;
}

public class EmailDto
{
    [Required(ErrorMessage = "Podaj adres e-mail.")]
    [EmailAddress(ErrorMessage = "Niepoprawny adres e-mail.")]
    public string Email { get; set; } = string.Empty;
}

public class ResetPasswordDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "Podaj nowe hasło.")]
    public string NewPassword { get; set; } = string.Empty;
}

public class UserDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public IList<string> Roles { get; set; } = [];
}

/// <summary>Odpowiedź logowania: JWT + czas wygaśnięcia + dane użytkownika.</summary>
public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public UserDto User { get; set; } = new();
}

public record MessageDto(string Message);
