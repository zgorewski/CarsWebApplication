namespace Cars.Domain;

/// <summary>Element wyposażenia (np. ABS, klimatyzacja) – relacja N:M z samochodami.</summary>
public class Equipment
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;

    public ICollection<Car> Cars { get; set; } = [];
}
