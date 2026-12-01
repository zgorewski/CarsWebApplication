using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Photos;

public class SetMainPhoto
{
    public class Command : IRequest<bool>
    {
        public Guid CarId { get; set; }
        public Guid PhotoId { get; set; }
    }

    public class Handler(DataContext context) : IRequestHandler<Command, bool>
    {
        public async Task<bool> Handle(Command request, CancellationToken cancellationToken)
        {
            var photos = await context.Photos.Where(p => p.CarId == request.CarId).ToListAsync(cancellationToken);
            var target = photos.FirstOrDefault(p => p.Id == request.PhotoId);
            if (target is null) return false;

            foreach (var photo in photos) photo.IsMain = photo.Id == target.Id;
            await context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
