using Cars.Application.DTOs;
using Cars.Application.EquipmentItems;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EquipmentController(IMediator mediator) : ControllerBase
{
    // GET /api/equipment -> 200 (lista dostępnych elementów wyposażenia)
    [HttpGet]
    public async Task<ActionResult<List<EquipmentDto>>> GetEquipment()
    {
        return await mediator.Send(new GetEquipmentList.Query());
    }
}
