using Cars.Application.DTOs;
using Cars.Application.Mappers;
using Cars.Application.Validators;
using Cars.Infrastructure;
using FluentValidation;
using MediatR;

namespace Cars.Application.Cars;

public class Create
{
    public class Command : IRequest<CarDto>
    {
        public required CarInputDto Car { get; set; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Car).SetValidator(new CarValidator());
        }
    }

    public class Handler(DataContext context) : IRequestHandler<Command, CarDto>
    {
        public async Task<CarDto> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = request.Car.ToEntity();
            context.Cars.Add(car);
            await context.SaveChangesAsync(cancellationToken);
            return car.ToDto();
        }
    }
}
