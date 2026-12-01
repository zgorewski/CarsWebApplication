using Cars.Application.DTOs;
using Cars.Application.Mappers;
using Cars.Application.Validators;
using Cars.Infrastructure;
using FluentValidation;
using MediatR;

namespace Cars.Application.Cars;

public class Edit
{
    public class Command : IRequest<bool>
    {
        public Guid Id { get; set; }
        public required CarInputDto Car { get; set; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Car).SetValidator(new CarValidator());
        }
    }

    public class Handler(DataContext context) : IRequestHandler<Command, bool>
    {
        public async Task<bool> Handle(Command request, CancellationToken cancellationToken)
        {
            var existingCar = await context.Cars.FindAsync([request.Id], cancellationToken);

            // false => kontroler zwraca 404
            if (existingCar is null) return false;

            request.Car.ApplyTo(existingCar);
            await context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}
