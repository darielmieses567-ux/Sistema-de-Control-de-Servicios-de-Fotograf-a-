using API.DTOs;
using Fotografia.Domain.Entities;
using Fotografia.Domain.Interfaces;
using Fotografia.Domain.Repository;
using Fotografia.Domain.Precios;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/fotografia/paquetes")]
public class PaquetesController : ControllerBase
{
    private readonly IRepository<Paquete> _paquetes;
    private readonly ISesionRepository _sesiones;

    public PaquetesController(IRepository<Paquete> paquetes, ISesionRepository sesiones)
    {
        _paquetes = paquetes;
        _sesiones = sesiones;
    }

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var lista = await _paquetes.ObtenerTodosAsync();
        return Ok(lista.OrderBy(p => p.Id).Select(Respuesta));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Obtener(int id)
    {
        var paquete = await _paquetes.ObtenerPorIdAsync(id);
        return paquete is null ? NotFound(new { mensaje = "Paquete no encontrado." }) : Ok(Respuesta(paquete));
    }

    [HttpPost]
    public async Task<IActionResult> Crear([FromBody] PaqueteDto datos)
    {
        var error = Validar(datos);
        if (error is not null) return BadRequest(new { mensaje = error });

        var paquete = new Paquete();
        Asignar(paquete, datos);
        await _paquetes.AgregarAsync(paquete);
        return CreatedAtAction(nameof(Obtener), new { id = paquete.Id }, Respuesta(paquete));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] PaqueteDto datos)
    {
        var error = Validar(datos);
        if (error is not null) return BadRequest(new { mensaje = error });

        var paquete = await _paquetes.ObtenerPorIdAsync(id);
        if (paquete is null) return NotFound(new { mensaje = "Paquete no encontrado." });

        Asignar(paquete, datos);
        await _paquetes.ActualizarAsync(paquete);
        return Ok(Respuesta(paquete));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var paquete = await _paquetes.ObtenerPorIdAsync(id);
        if (paquete is null) return NotFound(new { mensaje = "Paquete no encontrado." });

        var sesiones = await _sesiones.ObtenerTodosAsync();
        if (sesiones.Any(s => s.PaqueteId == id))
            return Conflict(new { mensaje = "No se puede eliminar un paquete que tiene sesiones registradas." });

        await _paquetes.EliminarAsync(id);
        return NoContent();
    }

    // Esta operación utiliza abstracción, herencia, constructores y sobrecarga.
    // descuento=0 calcula precio normal; descuento=10 calcula con un 10 % de rebaja.
    [HttpGet("{id:int}/cotizacion")]
    public async Task<IActionResult> Cotizar(int id, [FromQuery] decimal descuento = 0m)
    {
        var paquete = await _paquetes.ObtenerPorIdAsync(id);
        if (paquete is null) return NotFound(new { mensaje = "Paquete no encontrado." });
        if (descuento < 0m || descuento > 100m)
            return BadRequest(new { mensaje = "El descuento debe estar entre 0 y 100." });

        var cotizador = new CotizadorPaquetes();
        var total = descuento == 0m
            ? cotizador.Calcular(paquete)
            : cotizador.Calcular(paquete, descuento);

        return Ok(new { paquete.Id, paquete.Nombre, precioOriginal = paquete.Precio,
            descuentoPorcentaje = descuento, precioFinal = total });
    }

    private static string? Validar(PaqueteDto datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Nombre)) return "El nombre del paquete es obligatorio.";
        if (datos.Precio <= 0m) return "El precio debe ser mayor que cero.";
        if (datos.CantidadFotos <= 0) return "La cantidad de fotos debe ser mayor que cero.";
        return null;
    }

    private static void Asignar(Paquete destino, PaqueteDto datos)
    {
        destino.Nombre = datos.Nombre.Trim();
        destino.Descripcion = string.IsNullOrWhiteSpace(datos.Descripcion) ? null : datos.Descripcion.Trim();
        destino.Precio = datos.Precio;
        destino.CantidadFotos = datos.CantidadFotos;
    }

    private static object Respuesta(Paquete p) => new
    {
        p.Id, p.Nombre, p.Descripcion, p.Precio, p.CantidadFotos
    };
}
