using Cars.Application.DTOs;
using Cars.Application.Mappers;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class Details
{
    public class Query : IRequest<CarDto?>
    {
        public Guid Id { get; set; }
    }

    public class Handler(DataContext context) : IRequestHandler<Query, CarDto?>
    {
        public async Task<CarDto?> Handle(Query request, CancellationToken cancellationToken)
        {
            var car = await context.Cars
                .Include(c => c.Photos)
                .Include(c => c.Equipment)
                .AsSplitQuery()
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken);

            // null => kontroler zwraca 404
            return car?.ToDto();
        }
    }
}
