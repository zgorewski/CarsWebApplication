using Cars.Application.Interfaces;

namespace Cars.API.Services;

/// <summary>
/// Zapis zdjęć w wwwroot/uploads/cars (wersja laboratoryjna – w produkcji zwykle zewnętrzny magazyn plików).
/// Pliki dostępne pod /uploads/cars/{nazwa} dzięki UseStaticFiles().
/// </summary>
public class LocalPhotoStorage(IWebHostEnvironment env, IHttpContextAccessor httpContextAccessor) : IPhotoStorage
{
    private const string RelativeFolder = "uploads/cars";

    private string Folder => Path.Combine(env.WebRootPath, "uploads", "cars");

    public async Task<StoredPhoto> SaveAsync(Stream content, string extension, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(Folder);
        var fileName = $"{Guid.NewGuid():N}{extension}"; // własna nazwa – bez znaków z nazwy użytkownika

        await using (var file = File.Create(Path.Combine(Folder, fileName)))
            await content.CopyToAsync(file, cancellationToken);

        var request = httpContextAccessor.HttpContext?.Request;
        var baseUrl = request is null ? string.Empty : $"{request.Scheme}://{request.Host}";
        return new StoredPhoto(fileName, $"{baseUrl}/{RelativeFolder}/{fileName}");
    }

    public void Delete(string fileName)
    {
        var path = Path.Combine(Folder, Path.GetFileName(fileName));
        if (File.Exists(path)) File.Delete(path);
    }
}
