using Cars.Domain;

namespace Cars.Application.DTOs;

/// <summary>Samochód zwracany przez API (zamiast encji EF Core z kolekcjami nawigacyjnymi).</summary>
public class CarDto
{
    public Guid Id { get; set; }
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int DoorsNumber { get; set; }
    public int LuggageCapacity { get; set; }
    public int EngineCapacity { get; set; }
    public FuelType FuelType { get; set; }
    public DateTime ProductionDate { get; set; }
    public double AverageFuelConsumption { get; set; }
    public BodyType BodyType { get; set; }
    public string? MainPhotoUrl { get; set; }
    public List<PhotoDto> Photos { get; set; } = [];
    public List<EquipmentDto> Equipment { get; set; } = [];
}

/// <summary>Dane samochodu przyjmowane przy tworzeniu i edycji (POST / PUT).</summary>
public class CarInputDto
{
    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int DoorsNumber { get; set; }
    public int LuggageCapacity { get; set; }
    public int EngineCapacity { get; set; }
    public FuelType FuelType { get; set; }
    public DateTime ProductionDate { get; set; }
    public double AverageFuelConsumption { get; set; }
    public BodyType BodyType { get; set; }
}

public class PhotoDto
{
    public Guid Id { get; set; }
    public string Url { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long Size { get; set; }
    public bool IsMain { get; set; }
    public DateTime UploadedAt { get; set; }
}

public class EquipmentDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

/// <summary>Body PUT /api/cars/{id}/equipment – nowa (zastępująca) lista identyfikatorów wyposażenia.</summary>
public class SetEquipmentDto
{
    public List<int> EquipmentIds { get; set; } = [];
}
