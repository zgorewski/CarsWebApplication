namespace Cars.Domain;

/// <summary>Zdjęcie samochodu: plik w wwwroot/uploads/cars, w bazie tylko metadane i URL.</summary>
public class Photo
{
    public Guid Id { get; set; }
    public string FileName { get; set; } = string.Empty;         // nazwa pliku na dysku (Guid + rozszerzenie)
    public string OriginalFileName { get; set; } = string.Empty; // nazwa przesłanego pliku
    public string Url { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long Size { get; set; }
    public bool IsMain { get; set; }
    public DateTime UploadedAt { get; set; }

    public Guid CarId { get; set; }
    public Car Car { get; set; } = null!;
}
