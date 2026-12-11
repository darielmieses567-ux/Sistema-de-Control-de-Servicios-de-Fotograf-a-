
using Fotografia.Domain.Entities;
using Fotografia.Infrastructure.Context;
using Fotografia.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Fotografia.Tests;

public class ReporteServiceTests
{
    // Prueba 1: comprobar los reportes del estudio
    [Fact]
    public async Task ConsultarReportesCorrectamente()
    {
        // Crear una base de datos solo para esta prueba
        string nombreBD = "FotoTest_Issue4_" +
            Guid.NewGuid().ToString("N");

        string conexion =
            $"Server=(localdb)\\MSSQLLocalDB;" +
            $"Database={nombreBD};" +
            "Trusted_Connection=True;" +
            "TrustServerCertificate=True;";

        var opciones =
            new DbContextOptionsBuilder<FotografiaContext>()
                .UseSqlServer(conexion)
                .Options;

        await using var contexto =
            new FotografiaContext(opciones);

        try
        {
            await contexto.Database.MigrateAsync();

            // Crear los datos de prueba
            var cliente = new Cliente
            {
                Nombre = "Juan",
                Apellido = "Perez",
                Correo = "juan@prueba.com",
                Telefono = "8095551234"
            };

            var fotografo = new Fotografo
            {
                Nombre = "Carlos",
                Apellido = "Rodriguez"
            };

            var paquete = new Paquete
            {
                Nombre = "Paquete Basico",
                Precio = 3500m,
                CantidadFotos = 10
            };

            contexto.Clientes.Add(cliente);
            contexto.Fotografos.Add(fotografo);
            contexto.Paquetes.Add(paquete);

            await contexto.SaveChangesAsync();

            // Primera sesion: debe RD$3000
            var sesion1 = new Sesion
            {
                ClienteId = cliente.Id,
                FotografoId = fotografo.Id,
                PaqueteId = paquete.Id,
                FechaSesion = DateTime.Now.AddDays(2),
                DuracionMinutos = 60,
                Estado = "Pendiente",
                PrecioAcordado = 3500m,
                MontoPagado = 500m
            };

            // Segunda sesion: debe RD$2000
            var sesion2 = new Sesion
            {
                ClienteId = cliente.Id,
                FotografoId = fotografo.Id,
                PaqueteId = paquete.Id,
                FechaSesion = DateTime.Now.AddDays(3),
                DuracionMinutos = 60,
                Estado = "Pendiente",
                PrecioAcordado = 2000m,
                MontoPagado = 0m
            };

            // Tercera sesion: esta cancelada
            var sesion3 = new Sesion
            {
                ClienteId = cliente.Id,
                FotografoId = fotografo.Id,
                PaqueteId = paquete.Id,
                FechaSesion = DateTime.Now.AddDays(4),
                DuracionMinutos = 60,
                Estado = "Cancelada",
                PrecioAcordado = 1000m,
                MontoPagado = 0m
            };

            contexto.Sesiones.AddRange(
                sesion1, sesion2, sesion3);

            await contexto.SaveChangesAsync();

            // Registrar un pago de RD$500
            var pago = new Pago
            {
                SesionId = sesion1.Id,
                Monto = 500m,
                MetodoPago = "Efectivo",
                FechaPago = DateTime.Today.AddDays(-1)
            };

            contexto.Pagos.Add(pago);
            await contexto.SaveChangesAsync();

            // Consultar los reportes
            var servicio = new ReporteService(contexto);

            // Comprobar los ingresos
            var ingresos = await servicio.ObtenerIngresosAsync(
                DateTime.Today.AddDays(-2),
                DateTime.Today);

            Assert.Equal(500m, ingresos);

            // Otro periodo sin ingresos
            var ingresosAnteriores =
                await servicio.ObtenerIngresosAsync(
                    DateTime.Today.AddDays(-10),
                    DateTime.Today.AddDays(-5));

            Assert.Equal(0m, ingresosAnteriores);

            // Comprobar sesiones por fotografo
            var sesionesPorFotografo =
                await servicio.ObtenerSesionesPorFotografoAsync();

            Assert.Equal(
                3,
                sesionesPorFotografo[fotografo.Id]);

            // Comprobar pagos pendientes
            var pendientes =
                await servicio.ObtenerPagosPendientesAsync();

            Assert.Equal(2, pendientes.Count);

            Assert.Contains(pendientes,
                x => x.SesionId == sesion1.Id &&
                     x.SaldoPendiente == 3000m);

            Assert.Contains(pendientes,
                x => x.SesionId == sesion2.Id &&
                     x.SaldoPendiente == 2000m);

            // La sesion cancelada no debe aparecer
            Assert.DoesNotContain(pendientes,
                x => x.SesionId == sesion3.Id);
        }
        finally
        {
            // Borrar solamente la base de esta prueba
            await contexto.Database.EnsureDeletedAsync();
        }
    }

    // Prueba 2: no aceptar fechas incorrectas
    [Fact]
    public async Task NoPermitirFechasIncorrectas()
    {
        string conexion =
            "Server=(localdb)\\MSSQLLocalDB;" +
            "Database=FotoTest_Issue4_SinCrear;" +
            "Trusted_Connection=True;";

        var opciones =
            new DbContextOptionsBuilder<FotografiaContext>()
                .UseSqlServer(conexion)
                .Options;

        await using var contexto =
            new FotografiaContext(opciones);

        var servicio = new ReporteService(contexto);

        // La fecha final no puede ser anterior
        // a la fecha inicial
        await Assert.ThrowsAsync<ArgumentException>(
            () => servicio.ObtenerIngresosAsync(
                DateTime.Today,
                DateTime.Today.AddDays(-5)));
    }
}
