using Cars.Application.DTOs;
using Cars.Application.Mappers;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.EquipmentItems;

public class GetEquipmentList
{
    public class Query : IRequest<List<EquipmentDto>> { }

    public class Handler(DataContext context) : IRequestHandler<Query, List<EquipmentDto>>
    {
        public async Task<List<EquipmentDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            var items = await context.Equipment.AsNoTracking().OrderBy(e => e.Name).ToListAsync(cancellationToken);
            return items.Select(e => e.ToDto()).ToList();
        }
    }
}
