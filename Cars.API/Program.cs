using System.Text.Json.Serialization;
using Cars.API.Extensions;
using Cars.API.Middleware;
using Cars.API.Services;
using Cars.Application.Interfaces;
using Cars.Application.Cars;
using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers(o =>
        // bez tego puste "brand"/"model" zatrzymałby wbudowany [Required] zamiast FluentValidation
        o.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true)
    // enumy jako tekst w JSON ("Diesel"); liczby (np. "fuelType": 1) też są akceptowane
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    // przycisk "Authorize" w Swaggerze – wklejenie JWT
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddDbContext<DataContext>(opt =>
    opt.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// MediatR: handlery z Cars.Application + walidacja w pipeline
builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssemblyContaining<GetCarList.Handler>();
    cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
});

// FluentValidation: rejestracja wszystkich walidatorów z Cars.Application
builder.Services.AddValidatorsFromAssemblyContaining<Create.CommandValidator>();

// Identity + JWT + e-mail (klucz JWT i SMTP w User Secrets)
builder.Services.AddIdentityAndJwt(builder.Configuration);

// Zdjęcia samochodów zapisywane lokalnie w wwwroot/uploads/cars
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<IPhotoStorage, LocalPhotoStorage>();

// CORS: zezwolenie na żądania z aplikacji React (Vite dev server)
const string ClientCorsPolicy = "CarsClient";
builder.Services.AddCors(opt => opt.AddPolicy(ClientCorsPolicy, policy => policy
    .WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()
    .WithExposedHeaders("Location", "WWW-Authenticate")));

var app = builder.Build();

// CORS przed middleware walidacji i uwierzytelniania, żeby odpowiedzi 400/401/403 też miały nagłówki CORS
app.UseCors(ClientCorsPolicy);
app.UseMiddleware<ValidationExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// pliki z wwwroot (m.in. /uploads/cars/...) – publicznie dostępne, URL zwracany po uploadzie
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Przy starcie: migracje, dane startowe, role User/Admin i konto administratora (dane z User Secrets)
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<DataContext>();
        await context.Database.MigrateAsync();
        await Seed.SeedData(context);
        await Seed.SeedIdentity(
            services.GetRequiredService<UserManager<AppUser>>(),
            services.GetRequiredService<RoleManager<IdentityRole>>(),
            app.Configuration["Seed:AdminEmail"],
            app.Configuration["Seed:AdminPassword"]);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Błąd podczas migracji / seedowania bazy");
    }
}

app.Run();
