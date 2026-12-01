using System.Net;

namespace Cars.API.Services;

/// <summary>Treści wiadomości e-mail wysyłanych przy rejestracji i resecie hasła.</summary>
public static class AccountEmails
{
    public static (string Subject, string Html) ConfirmEmail(string displayName, string link) => (
        "Cars – potwierdź adres e-mail",
        $"""
         <p>Cześć {WebUtility.HtmlEncode(displayName)},</p>
         <p>dziękujemy za rejestrację w aplikacji Cars. Kliknij link, aby potwierdzić adres e-mail:</p>
         <p><a href="{WebUtility.HtmlEncode(link)}">Potwierdź adres e-mail</a></p>
         """);

    public static (string Subject, string Html) ResetPassword(string displayName, string link) => (
        "Cars – reset hasła",
        $"""
         <p>Cześć {WebUtility.HtmlEncode(displayName)},</p>
         <p>otrzymaliśmy prośbę o zmianę hasła. Kliknij link, aby ustawić nowe hasło:</p>
         <p><a href="{WebUtility.HtmlEncode(link)}">Ustaw nowe hasło</a></p>
         <p>Jeśli to nie Ty – zignoruj tę wiadomość.</p>
         """);
}
