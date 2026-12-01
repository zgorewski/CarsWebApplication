namespace Cars.Application.Interfaces;

public record StoredPhoto(string FileName, string Url);

/// <summary>Przechowywanie plików zdjęć (implementacja w Cars.API: lokalny katalog wwwroot/uploads/cars).</summary>
public interface IPhotoStorage
{
    Task<StoredPhoto> SaveAsync(Stream content, string extension, CancellationToken cancellationToken);
    void Delete(string fileName);
}
