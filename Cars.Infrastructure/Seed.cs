using Cars.Domain;
using Microsoft.AspNetCore.Identity;

namespace Cars.Infrastructure;

public static class Seed
{
    public static async Task SeedData(DataContext context)
    {
        if (context.Cars.Any()) return;

        var cars = new List<Car>
        {
            new()
            {
                Brand = "Toyota", Model = "Corolla", DoorsNumber = 5, LuggageCapacity = 361,
                EngineCapacity = 1798, FuelType = FuelType.Hybrid, ProductionDate = new DateTime(2021, 3, 15),
                AverageFuelConsumption = 4.5, BodyType = BodyType.Hatchback
            },
            new()
            {
                Brand = "Skoda", Model = "Octavia", DoorsNumber = 5, LuggageCapacity = 640,
                EngineCapacity = 1968, FuelType = FuelType.Diesel, ProductionDate = new DateTime(2020, 6, 1),
                AverageFuelConsumption = 4.9, BodyType = BodyType.Kombi
            },
            new()
            {
                Brand = "Volkswagen", Model = "Golf", DoorsNumber = 5, LuggageCapacity = 381,
                EngineCapacity = 1498, FuelType = FuelType.Petrol, ProductionDate = new DateTime(2022, 1, 20),
                AverageFuelConsumption = 5.8, BodyType = BodyType.Hatchback
            },
            new()
            {
                Brand = "BMW", Model = "320i", DoorsNumber = 4, LuggageCapacity = 480,
                EngineCapacity = 1998, FuelType = FuelType.Petrol, ProductionDate = new DateTime(2019, 9, 10),
                AverageFuelConsumption = 6.9, BodyType = BodyType.Sedan
            },
            new()
            {
                Brand = "Mazda", Model = "CX-5", DoorsNumber = 5, LuggageCapacity = 522,
                EngineCapacity = 2488, FuelType = FuelType.Petrol, ProductionDate = new DateTime(2023, 5, 5),
                AverageFuelConsumption = 7.2, BodyType = BodyType.SUV
            },
            new()
            {
                Brand = "Dacia", Model = "Duster", DoorsNumber = 5, LuggageCapacity = 445,
                EngineCapacity = 999, FuelType = FuelType.LPG, ProductionDate = new DateTime(2022, 11, 2),
                AverageFuelConsumption = 7.4, BodyType = BodyType.SUV
            }
        };

        context.Cars.AddRange(cars);
        await context.SaveChangesAsync();
    }

    /// <summary>
    /// Tworzy role User i Admin oraz (jeśli podano dane w konfiguracji / User Secrets) konto administratora.
    /// </summary>
    public static async Task SeedIdentity(UserManager<AppUser> userManager, RoleManager<IdentityRole> roleManager,
        string? adminEmail, string? adminPassword)
    {
        foreach (var role in Roles.All)
        {
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
        }

        if (string.IsNullOrWhiteSpace(adminEmail) || string.IsNullOrWhiteSpace(adminPassword)) return;
        if (await userManager.FindByEmailAsync(adminEmail) is not null) return;

        var admin = new AppUser
        {
            UserName = adminEmail,
            Email = adminEmail,
            DisplayName = "Administrator",
            EmailConfirmed = true
        };

        var result = await userManager.CreateAsync(admin, adminPassword);
        if (!result.Succeeded)
            throw new InvalidOperationException("Nie udało się utworzyć konta administratora: " +
                string.Join("; ", result.Errors.Select(e => e.Description)));

        await userManager.AddToRolesAsync(admin, [Roles.User, Roles.Admin]);
    }
}
