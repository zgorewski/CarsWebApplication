using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Cars.Infrastructure;

/// <summary>
/// Fabryka używana tylko przez narzędzia EF Core (dotnet ef migrations ...) – dzięki niej generowanie migracji
/// nie uruchamia całego Program.cs (który wymaga klucza JWT z User Secrets).
/// </summary>
public class DataContextFactory : IDesignTimeDbContextFactory<DataContext>
{
    public DataContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<DataContext>().UseSqlite("Data Source=cars.db").Options);
}
