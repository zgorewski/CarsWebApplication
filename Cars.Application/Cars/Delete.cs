using Cars.Application.Interfaces;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class Delete
{
    public class Command : IRequest<bool>
    {
        public Guid Id { get; set; }
    }

    public class Handler(DataContext context, IPhotoStorage photoStorage) : IRequestHandler<Command, bool>
    {
        public async Task<bool> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await context.Cars
                .Include(c => c.Photos)
                .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken);

            // false => kontroler zwraca 404
            if (car is null) return false;

            var files = car.Photos.Select(p => p.FileName).ToList();
            context.Cars.Remove(car); // zdjęcia w bazie usuwane kaskadowo, powiązania z wyposażeniem też
            await context.SaveChangesAsync(cancellationToken);

            foreach (var file in files) photoStorage.Delete(file); // pliki z dysku
            return true;
        }
    }
}
