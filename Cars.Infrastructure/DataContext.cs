using Cars.Domain;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Cars.Infrastructure;

/// <summary>Kontekst EF Core: samochody + tabele ASP.NET Core Identity (AspNetUsers, AspNetRoles, ...).</summary>
public class DataContext(DbContextOptions<DataContext> options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Car> Cars => Set<Car>();
}
