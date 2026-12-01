using System.Text;
using Cars.API.Services;
using Cars.Domain;
using Cars.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace Cars.API.Extensions;

public static class IdentityServiceExtensions
{
    /// <summary>ASP.NET Core Identity (użytkownicy, role, tokeny e-mail/reset hasła) + uwierzytelnianie JWT Bearer.</summary>
    public static IServiceCollection AddIdentityAndJwt(this IServiceCollection services, IConfiguration config)
    {
        services.AddIdentityCore<AppUser>(opt =>
            {
                opt.User.RequireUniqueEmail = true;
                opt.SignIn.RequireConfirmedEmail = true;
            })
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<DataContext>()
            .AddDefaultTokenProviders();

        var jwt = config.GetSection("Jwt").Get<JwtSettings>() ?? new JwtSettings();
        if (string.IsNullOrWhiteSpace(jwt.Key) || Encoding.UTF8.GetByteCount(jwt.Key) < 32)
            throw new InvalidOperationException(
                "Brak klucza JWT (min. 32 znaki). Ustaw go w User Secrets: " +
                "dotnet user-secrets set \"Jwt:Key\" \"<losowy-klucz>\" --project Cars.API");

        services.AddSingleton(jwt);
        services.AddScoped<TokenService>();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(opt =>
            {
                opt.MapInboundClaims = false; // claimy: sub, email, name, role – bez mapowania na długie URI
                opt.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero,
                    NameClaimType = "name",
                    RoleClaimType = "role"
                };
            });

        services.AddAuthorization();

        // E-mail: SMTP z User Secrets, a bez konfiguracji – skrzynka deweloperska (pliki w dev-emails)
        var smtp = config.GetSection("Smtp").Get<SmtpSettings>();
        if (!string.IsNullOrWhiteSpace(smtp?.Host))
        {
            services.AddSingleton(smtp);
            services.AddScoped<IEmailSender, SmtpEmailSender>();
        }
        else
        {
            services.AddSingleton<IEmailSender, DevEmailSender>();
        }

        return services;
    }
}
