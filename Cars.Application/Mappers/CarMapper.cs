using Cars.Application.DTOs;
using Cars.Domain;

namespace Cars.Application.Mappers;

/// <summary>Ręczny mapper encji ↔ DTO.</summary>
public static class CarMapper
{
    public static CarDto ToDto(this Car car)
    {
        var photos = car.Photos
            .OrderByDescending(p => p.IsMain)
            .ThenBy(p => p.UploadedAt)
            .Select(p => p.ToDto())
            .ToList();

        return new CarDto
        {
            Id = car.Id,
            Brand = car.Brand,
            Model = car.Model,
            DoorsNumber = car.DoorsNumber,
            LuggageCapacity = car.LuggageCapacity,
            EngineCapacity = car.EngineCapacity,
            FuelType = car.FuelType,
            ProductionDate = car.ProductionDate,
            AverageFuelConsumption = car.AverageFuelConsumption,
            BodyType = car.BodyType,
            MainPhotoUrl = photos.FirstOrDefault(p => p.IsMain)?.Url,
            Photos = photos,
            Equipment = car.Equipment.OrderBy(e => e.Name).Select(e => e.ToDto()).ToList()
        };
    }

    public static PhotoDto ToDto(this Photo photo) => new()
    {
        Id = photo.Id,
        Url = photo.Url,
        FileName = photo.OriginalFileName,
        ContentType = photo.ContentType,
        Size = photo.Size,
        IsMain = photo.IsMain,
        UploadedAt = photo.UploadedAt
    };

    public static EquipmentDto ToDto(this Equipment equipment) => new() { Id = equipment.Id, Name = equipment.Name };

    public static Car ToEntity(this CarInputDto input)
    {
        var car = new Car();
        input.ApplyTo(car);
        return car;
    }

    public static void ApplyTo(this CarInputDto input, Car car)
    {
        car.Brand = input.Brand;
        car.Model = input.Model;
        car.DoorsNumber = input.DoorsNumber;
        car.LuggageCapacity = input.LuggageCapacity;
        car.EngineCapacity = input.EngineCapacity;
        car.FuelType = input.FuelType;
        car.ProductionDate = input.ProductionDate;
        car.AverageFuelConsumption = input.AverageFuelConsumption;
        car.BodyType = input.BodyType;
    }
}
