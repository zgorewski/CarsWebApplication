using Cars.Application.DTOs;
using Cars.Application.Mappers;
using Cars.Infrastructure;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

/// <summary>Zastępuje listę wyposażenia samochodu listą wskazanych identyfikatorów.</summary>
public class SetEquipment
{
    public class Command : IRequest<CarDto?>
    {
        public Guid CarId { get; set; }
        public List<int> EquipmentIds { get; set; } = [];
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.EquipmentIds).NotNull().WithMessage("Podaj listę identyfikatorów wyposażenia.");
            RuleFor(x => x.EquipmentIds)
                .Must(ids => ids.Distinct().Count() == ids.Count)
                .WithMessage("Identyfikatory wyposażenia nie mogą się powtarzać.");
        }
    }

    public class Handler(DataContext context) : IRequestHandler<Command, CarDto?>
    {
        public async Task<CarDto?> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await context.Cars
                .Include(c => c.Equipment)
                .Include(c => c.Photos)
                .FirstOrDefaultAsync(c => c.Id == request.CarId, cancellationToken);

            // null => kontroler zwraca 404
            if (car is null) return null;

            var equipment = await context.Equipment
                .Where(e => request.EquipmentIds.Contains(e.Id))
                .ToListAsync(cancellationToken);

            var unknown = request.EquipmentIds.Except(equipment.Select(e => e.Id)).ToList();
            if (unknown.Count > 0)
                throw new ValidationException([new ValidationFailure("EquipmentIds",
                    $"Nieznane identyfikatory wyposażenia: {string.Join(", ", unknown)}.")]);

            // zastąpienie kolekcji – EF Core sam doda/usunie wiersze w tabeli CarEquipment
            car.Equipment.Clear();
            foreach (var item in equipment) car.Equipment.Add(item);

            await context.SaveChangesAsync(cancellationToken);
            return car.ToDto();
        }
    }
}
