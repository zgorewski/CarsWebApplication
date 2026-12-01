namespace Cars.Domain;

/// <summary>Nazwy ról używane w atrybutach [Authorize] i przy seedowaniu.</summary>
public static class Roles
{
    public const string User = "User";
    public const string Admin = "Admin";

    public static readonly string[] All = [User, Admin];
}
