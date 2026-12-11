using API.DTOs;
using Fotografia.Domain.Entities;
using Fotografia.Domain.Repository;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/fotografia/fotografos")]
public class FotografosController : ControllerBase
{
    private readonly IFotografoRepository _fotografos;
    private readonly ISesionRepository _sesiones;

    public FotografosController(IFotografoRepository fotografos, ISesionRepository sesiones)
    {
        _fotografos = fotografos;
        _sesiones = sesiones;
    }

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var lista = await _fotografos.ObtenerTodosAsync();
        return Ok(lista.OrderBy(f => f.Id).Select(Respuesta));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Obtener(int id)
    {
        var fotografo = await _fotografos.ObtenerPorIdAsync(id);
        return fotografo is null ? NotFound(new { mensaje = "Fotógrafo no encontrado." }) : Ok(Respuesta(fotografo));
    }

    [HttpPost]
    public async Task<IActionResult> Crear([FromBody] FotografoDto datos)
    {
        var error = Validar(datos);
        if (error is not null) return BadRequest(new { mensaje = error });

        var fotografo = new Fotografo();
        Asignar(fotografo, datos);
        await _fotografos.AgregarAsync(fotografo);
        return CreatedAtAction(nameof(Obtener), new { id = fotografo.Id }, Respuesta(fotografo));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] FotografoDto datos)
    {
        var error = Validar(datos);
        if (error is not null) return BadRequest(new { mensaje = error });

        var fotografo = await _fotografos.ObtenerPorIdAsync(id);
        if (fotografo is null) return NotFound(new { mensaje = "Fotógrafo no encontrado." });

        Asignar(fotografo, datos);
        await _fotografos.ActualizarAsync(fotografo);
        return Ok(Respuesta(fotografo));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var fotografo = await _fotografos.ObtenerPorIdAsync(id);
        if (fotografo is null) return NotFound(new { mensaje = "Fotógrafo no encontrado." });

        var sesiones = await _sesiones.ObtenerPorFotografoAsync(id);
        if (sesiones.Count > 0)
            return Conflict(new { mensaje = "No se puede eliminar un fotógrafo que tiene sesiones registradas." });

        await _fotografos.EliminarAsync(id);
        return NoContent();
    }

    private static string? Validar(FotografoDto datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Nombre) || string.IsNullOrWhiteSpace(datos.Apellido))
            return "Nombre y apellido son obligatorios.";
        return null;
    }

    private static void Asignar(Fotografo destino, FotografoDto datos)
    {
        destino.Nombre = datos.Nombre.Trim();
        destino.Apellido = datos.Apellido.Trim();
        destino.Especialidad = string.IsNullOrWhiteSpace(datos.Especialidad) ? null : datos.Especialidad.Trim();
        destino.Telefono = string.IsNullOrWhiteSpace(datos.Telefono) ? null : datos.Telefono.Trim();
    }

    private static object Respuesta(Fotografo f) => new
    {
        f.Id, f.Nombre, f.Apellido, f.Especialidad, f.Telefono
    };
}
