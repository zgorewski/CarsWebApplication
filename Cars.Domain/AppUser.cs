using Microsoft.AspNetCore.Identity;

namespace Cars.Domain;

/// <summary>Użytkownik aplikacji (ASP.NET Core Identity) rozszerzony o nazwę wyświetlaną.</summary>
public class AppUser : IdentityUser
{
    public string DisplayName { get; set; } = string.Empty;
}
