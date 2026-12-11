using Microsoft.AspNetCore.Mvc;
using API.DTOs;
using Fotografia.Domain.Entities;
using Fotografia.Infrastructure.Services;

namespace API.Controllers
{
    [ApiController]
    [Route("api/fotografia/clientes")]
    public class ClientesController : ControllerBase
    {
        private readonly ClienteService _clienteService;

        public ClientesController(ClienteService clienteService)
        {
            _clienteService = clienteService;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerClientes()
        {
            var clientes = await _clienteService.ObtenerClientesAsync();
            return Ok(clientes.Select(c => new
            {
                c.Id, c.Nombre, c.Apellido, c.Telefono, c.Correo, c.Archivado
            }));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> ObtenerClientePorId(int id)
        {
            var cliente = await _clienteService.ObtenerClientePorIdAsync(id);
            if (cliente == null)
                return NotFound(new { mensaje = "Cliente no encontrado." });

            return Ok(new
            {
                cliente.Id, cliente.Nombre, cliente.Apellido,
                cliente.Telefono, cliente.Correo, cliente.Archivado
            });
        }

        [HttpPost]
        public async Task<IActionResult> RegistrarCliente([FromBody] ClienteCreateDto datos)
        {
            try
            {
                var cliente = Convertir(datos);
                await _clienteService.RegistrarClienteAsync(cliente);
                return Created($"/api/fotografia/clientes/{cliente.Id}", new
                {
                    mensaje = "Cliente registrado correctamente.",
                    clienteId = cliente.Id
                });
            }
            catch (ArgumentException ex) { return BadRequest(new { mensaje = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { mensaje = ex.Message }); }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> ActualizarCliente(int id, [FromBody] ClienteCreateDto datos)
        {
            try
            {
                await _clienteService.ActualizarClienteAsync(id, Convertir(datos));
                return Ok(new { mensaje = "Cliente actualizado correctamente." });
            }
            catch (ArgumentException ex) { return BadRequest(new { mensaje = ex.Message }); }
            catch (KeyNotFoundException ex) { return NotFound(new { mensaje = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { mensaje = ex.Message }); }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> EliminarCliente(int id)
        {
            try
            {
                await _clienteService.EliminarClienteAsync(id);
                return NoContent();
            }
            catch (KeyNotFoundException ex) { return NotFound(new { mensaje = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { mensaje = ex.Message }); }
        }

                [HttpPut("{id:int}/restaurar")]
        public async Task<IActionResult> RestaurarCliente(int id)
        {
            try
            {
                await _clienteService.RestaurarClienteAsync(id);
                return Ok(new { mensaje = "Cliente restaurado correctamente." });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { mensaje = ex.Message });
            }
        }

        private static Cliente Convertir(ClienteCreateDto dto) => new Cliente
        {
            Nombre = dto.Nombre,
            Apellido = dto.Apellido,
            Telefono = dto.Telefono,
            Correo = dto.Correo
        };
    }
}
