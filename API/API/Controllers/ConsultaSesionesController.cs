using Fotografia.Infrastructure.Context;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Controllers
{
    // Consulta de sesiones para la aplicación React.
    // No modifica SesionesController ni altera las rutas POST y PUT existentes.
    [ApiController]
    [Route("api/fotografia/sesiones")]
    public class ConsultaSesionesController : ControllerBase
    {
        private readonly FotografiaContext _context;

        public ConsultaSesionesController(FotografiaContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerSesiones()
        {
            var sesiones = await _context.Sesiones
                .AsNoTracking()
                .OrderByDescending(s => s.FechaSesion)
                .Select(s => new
                {
                    s.Id,
                    s.ClienteId,
                    s.FotografoId,
                    s.PaqueteId,
                    s.FechaSesion,
                    s.Lugar,
                    s.Estado,
                    s.DuracionMinutos,
                    s.PrecioAcordado,
                    s.MontoPagado,
                    s.FechaEstimadaEntrega,
                    s.Entregado
                })
                .ToListAsync();

            return Ok(sesiones);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> ObtenerSesion(int id)
        {
            var sesion = await _context.Sesiones
                .AsNoTracking()
                .Where(s => s.Id == id)
                .Select(s => new
                {
                    s.Id,
                    s.ClienteId,
                    s.FotografoId,
                    s.PaqueteId,
                    s.FechaSesion,
                    s.Lugar,
                    s.Estado,
                    s.DuracionMinutos,
                    s.PrecioAcordado,
                    s.MontoPagado,
                    s.FechaEstimadaEntrega,
                    s.Entregado
                })
                .FirstOrDefaultAsync();

            if (sesion == null)
                return NotFound(new { mensaje = "La sesión no existe." });

            return Ok(sesion);
        }
    }
}
