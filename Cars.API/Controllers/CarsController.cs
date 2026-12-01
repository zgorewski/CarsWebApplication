using Cars.Application.Cars;
using Cars.Application.DTOs;
using Cars.Application.Photos;
using Cars.Domain;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // wszystkie operacje wymagają zalogowania (JWT)
public class CarsController(IMediator mediator) : ControllerBase
{
    // GET /api/cars -> 200 (z wyposażeniem i zdjęciami)
    [HttpGet]
    public async Task<ActionResult<List<CarDto>>> GetCars()
    {
        return await mediator.Send(new GetCarList.Query());
    }

    // GET /api/cars/{id} -> 200 / 404
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CarDto>> GetCar(Guid id)
    {
        var car = await mediator.Send(new Details.Query { Id = id });

        if (car is null) return NotFound();

        return car;
    }

    // POST /api/cars -> 201 / 400
    [HttpPost]
    public async Task<ActionResult<CarDto>> CreateCar(CarInputDto car)
    {
        var created = await mediator.Send(new Create.Command { Car = car });

        return CreatedAtAction(nameof(GetCar), new { id = created.Id }, created);
    }

    // PUT /api/cars/{id} -> 204 / 400 / 404
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateCar(Guid id, CarInputDto car)
    {
        var updated = await mediator.Send(new Edit.Command { Id = id, Car = car });

        if (!updated) return NotFound();

        return NoContent();
    }

    // DELETE /api/cars/{id} -> 204 / 404 / 403 (tylko rola Admin)
    [Authorize(Roles = Roles.Admin)]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteCar(Guid id)
    {
        var deleted = await mediator.Send(new Delete.Command { Id = id });

        if (!deleted) return NotFound();

        return NoContent();
    }

    // PUT /api/cars/{id}/equipment -> 200 (aktualne szczegóły) / 400 / 404
    // Zastępuje całą listę wyposażenia samochodu podanymi identyfikatorami.
    [HttpPut("{id:guid}/equipment")]
    public async Task<ActionResult<CarDto>> SetEquipment(Guid id, SetEquipmentDto dto)
    {
        var car = await mediator.Send(new SetEquipment.Command { CarId = id, EquipmentIds = dto.EquipmentIds });

        if (car is null) return NotFound();

        return car;
    }

    // POST /api/cars/{id}/photos (multipart/form-data, pole "file") -> 201 / 400 / 404
    [HttpPost("{id:guid}/photos")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<ActionResult<PhotoDto>> UploadPhoto(Guid id, [FromForm] UploadPhotoDto dto)
    {
        if (dto.File is null)
        {
            ModelState.AddModelError("File", "Dołącz plik w polu \"file\".");
            return ValidationProblem(ModelState);
        }

        await using var stream = dto.File.OpenReadStream();
        var photo = await mediator.Send(new AddPhoto.Command
        {
            CarId = id,
            Content = stream,
            FileName = dto.File.FileName,
            ContentType = dto.File.ContentType ?? string.Empty,
            Length = dto.File.Length
        });

        if (photo is null) return NotFound();

        return CreatedAtAction(nameof(GetCar), new { id }, photo);
    }

    // PUT /api/cars/{id}/photos/{photoId}/main -> 204 / 404
    [HttpPut("{id:guid}/photos/{photoId:guid}/main")]
    public async Task<IActionResult> SetMainPhoto(Guid id, Guid photoId)
    {
        var ok = await mediator.Send(new SetMainPhoto.Command { CarId = id, PhotoId = photoId });

        return ok ? NoContent() : NotFound();
    }

    // DELETE /api/cars/{id}/photos/{photoId} -> 204 / 404 / 403 (tylko rola Admin)
    [Authorize(Roles = Roles.Admin)]
    [HttpDelete("{id:guid}/photos/{photoId:guid}")]
    public async Task<IActionResult> DeletePhoto(Guid id, Guid photoId)
    {
        var deleted = await mediator.Send(new DeletePhoto.Command { CarId = id, PhotoId = photoId });

        return deleted ? NoContent() : NotFound();
    }
}

public class UploadPhotoDto
{
    public IFormFile? File { get; set; }
}
