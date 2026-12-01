using Cars.Application.Interfaces;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Photos;

public class DeletePhoto
{
    public class Command : IRequest<bool>
    {
        public Guid CarId { get; set; }
        public Guid PhotoId { get; set; }
    }

    public class Handler(DataContext context, IPhotoStorage storage) : IRequestHandler<Command, bool>
    {
        public async Task<bool> Handle(Command request, CancellationToken cancellationToken)
        {
            var photo = await context.Photos
                .FirstOrDefaultAsync(p => p.Id == request.PhotoId && p.CarId == request.CarId, cancellationToken);

            // false => kontroler zwraca 404
            if (photo is null) return false;

            context.Photos.Remove(photo);

            // usunięto zdjęcie główne → główne zostaje najstarsze z pozostałych
            if (photo.IsMain)
            {
                var next = await context.Photos
                    .Where(p => p.CarId == request.CarId && p.Id != photo.Id)
                    .OrderBy(p => p.UploadedAt)
                    .FirstOrDefaultAsync(cancellationToken);
                if (next is not null) next.IsMain = true;
            }

            await context.SaveChangesAsync(cancellationToken);
            storage.Delete(photo.FileName);
            return true;
        }
    }
}
