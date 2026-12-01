using Cars.Domain;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Cars.Infrastructure;

/// <summary>Kontekst EF Core: samochody, zdjęcia, wyposażenie + tabele ASP.NET Core Identity.</summary>
public class DataContext(DbContextOptions<DataContext> options) : IdentityDbContext<AppUser>(options)
{
    public DbSet<Car> Cars => Set<Car>();
    public DbSet<Photo> Photos => Set<Photo>();
    public DbSet<Equipment> Equipment => Set<Equipment>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder); // konfiguracja tabel Identity

        builder.Entity<Car>(car =>
        {
            // 1:N – usunięcie samochodu usuwa jego zdjęcia
            car.HasMany(c => c.Photos)
                .WithOne(p => p.Car)
                .HasForeignKey(p => p.CarId)
                .OnDelete(DeleteBehavior.Cascade);

            // N:M bez jawnej encji pośredniej – EF Core tworzy tabelę CarEquipment (CarsId, EquipmentId)
            car.HasMany(c => c.Equipment)
                .WithMany(e => e.Cars);
        });

        builder.Entity<Photo>(photo =>
        {
            photo.Property(p => p.FileName).HasMaxLength(100).IsRequired();
            photo.Property(p => p.OriginalFileName).HasMaxLength(255);
            photo.Property(p => p.Url).HasMaxLength(500).IsRequired();
            photo.Property(p => p.ContentType).HasMaxLength(50);
        });

        builder.Entity<Equipment>(equipment =>
        {
            equipment.Property(e => e.Name).HasMaxLength(100).IsRequired();
            equipment.HasIndex(e => e.Name).IsUnique();

            // dane początkowe – trafiają do migracji (InsertData)
            equipment.HasData(
                new Equipment { Id = 1, Name = "ABS" },
                new Equipment { Id = 2, Name = "ESP" },
                new Equipment { Id = 3, Name = "Klimatyzacja" },
                new Equipment { Id = 4, Name = "Tempomat" },
                new Equipment { Id = 5, Name = "Kamera cofania" },
                new Equipment { Id = 6, Name = "Czujniki parkowania" },
                new Equipment { Id = 7, Name = "Nawigacja GPS" },
                new Equipment { Id = 8, Name = "Podgrzewane fotele" });
        });
    }
}
