using Cars.Application.DTOs;
using Cars.Application.Mappers;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class GetCarList
{
    public class Query : IRequest<List<CarDto>> { }

    public class Handler(DataContext context) : IRequestHandler<Query, List<CarDto>>
    {
        public async Task<List<CarDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            var cars = await context.Cars
                .Include(c => c.Photos)
                .Include(c => c.Equipment)
                .AsSplitQuery()
                .AsNoTracking()
                .ToListAsync(cancellationToken);

            return cars.Select(c => c.ToDto()).ToList();
        }
    }
}
