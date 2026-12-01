using Cars.Application.DTOs;
using Cars.Application.Interfaces;
using Cars.Application.Mappers;
using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Photos;

public class AddPhoto
{
    public const long MaxFileSize = 5 * 1024 * 1024; // 5 MB

    // dozwolone typy: Content-Type → rozszerzenie
    public static readonly IReadOnlyDictionary<string, string> AllowedTypes = new Dictionary<string, string>
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp"
    };

    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    public class Command : IRequest<PhotoDto?>
    {
        public Guid CarId { get; set; }
        public required Stream Content { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long Length { get; set; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Length)
                .GreaterThan(0).WithMessage("Plik jest pusty.")
                .LessThanOrEqualTo(MaxFileSize).WithMessage("Plik jest za duży (maksymalnie 5 MB).");

            RuleFor(x => x.ContentType)
                .Must(t => AllowedTypes.ContainsKey(t.ToLowerInvariant()))
                .WithMessage("Niedozwolony typ pliku – dozwolone: JPEG, PNG, WEBP.");

            RuleFor(x => x.FileName)
                .Must(n => AllowedExtensions.Contains(Path.GetExtension(n).ToLowerInvariant()))
                .WithMessage("Niedozwolone rozszerzenie pliku – dozwolone: .jpg, .jpeg, .png, .webp.");
        }
    }

    public class Handler(DataContext context, IPhotoStorage storage) : IRequestHandler<Command, PhotoDto?>
    {
        public async Task<PhotoDto?> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await context.Cars.Include(c => c.Photos)
                .FirstOrDefaultAsync(c => c.Id == request.CarId, cancellationToken);

            // null => kontroler zwraca 404
            if (car is null) return null;

            // zawartość musi naprawdę być obrazem zadeklarowanego typu (sygnatura pliku), a nie np. tekstem z rozszerzeniem .jpg
            var contentType = request.ContentType.ToLowerInvariant();
            if (!await HasValidSignature(request.Content, contentType, cancellationToken))
                throw new ValidationException([new ValidationFailure("File", "Zawartość pliku nie jest poprawnym obrazem JPEG/PNG/WEBP.")]);

            var stored = await storage.SaveAsync(request.Content, AllowedTypes[contentType], cancellationToken);

            var photo = new Photo
            {
                FileName = stored.FileName,
                OriginalFileName = Path.GetFileName(request.FileName),
                Url = stored.Url,
                ContentType = contentType,
                Size = request.Length,
                IsMain = car.Photos.Count == 0, // pierwsze zdjęcie samochodu = główne
                UploadedAt = DateTime.UtcNow,
                CarId = car.Id
            };
            context.Photos.Add(photo);
            await context.SaveChangesAsync(cancellationToken);

            return photo.ToDto();
        }

        private static async Task<bool> HasValidSignature(Stream stream, string contentType, CancellationToken ct)
        {
            var header = new byte[12];
            var read = await stream.ReadAsync(header, ct);
            stream.Position = 0;
            if (read < 12) return false;

            return contentType switch
            {
                "image/jpeg" => header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF,
                "image/png" => header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47,
                "image/webp" => header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
                                && header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P',
                _ => false
            };
        }
    }
}
