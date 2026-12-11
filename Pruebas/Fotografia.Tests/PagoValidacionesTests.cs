
using Fotografia.Domain.Entities;
using Fotografia.Infrastructure.Context;
using Fotografia.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Fotografia.Tests;

public class PagoValidacionesTests
{
    // Preparar una base de datos para cada prueba
    private static async Task<(FotografiaContext contexto, int sesionId)>
        PrepararPrueba(string estado)
    {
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

        var contexto = new FotografiaContext(opciones);

        try
        {
            await contexto.Database.MigrateAsync();

            var cliente = new Cliente
            {
                Nombre = "Ana",
                Apellido = "Lopez",
                Correo = "ana@prueba.com",
                Telefono = "8095559999"
            };

            var fotografo = new Fotografo
            {
                Nombre = "Carlos",
                Apellido = "Perez"
            };

            var paquete = new Paquete
            {
                Nombre = "Paquete Basico",
                Precio = 3500m,
                CantidadFotos = 10
            };

            var sesion = new Sesion
            {
                Cliente = cliente,
                Fotografo = fotografo,
                Paquete = paquete,
                FechaSesion = DateTime.Now.AddDays(3),
                DuracionMinutos = 60,
                Estado = estado,
                PrecioAcordado = 3500m,
                MontoPagado = 3000m
            };

            contexto.Sesiones.Add(sesion);
            await contexto.SaveChangesAsync();

            return (contexto, sesion.Id);
        }
        catch
        {
            await contexto.Database.EnsureDeletedAsync();
            await contexto.DisposeAsync();
            throw;
        }
    }

    // Prueba 1: no permitir pagar mas del saldo
    [Fact]
    public async Task NoPermitirPagoMayorAlSaldo()
    {
        var datos = await PrepararPrueba("Pendiente");

        await using var contexto = datos.contexto;

        try
        {
            var servicio = new PagoService(contexto);

            // El saldo pendiente es RD$500
            await Assert.ThrowsAsync<InvalidOperationException>(
                () => servicio.RegistrarPagoAsync(
                    datos.sesionId, 1000m, "Efectivo"));

            contexto.ChangeTracker.Clear();

            var sesion = await contexto.Sesiones
                .AsNoTracking()
                .SingleAsync(s => s.Id == datos.sesionId);

            Assert.Equal(3000m, sesion.MontoPagado);
            Assert.Empty(await contexto.Pagos.ToListAsync());
        }
        finally
        {
            await contexto.Database.EnsureDeletedAsync();
        }
    }

    // Prueba 2: no permitir un pago negativo
    [Fact]
    public async Task NoPermitirPagoNegativo()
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

        var servicio = new PagoService(contexto);

        // Debe rechazar el pago antes de consultar la BD
        await Assert.ThrowsAsync<ArgumentException>(
            () => servicio.RegistrarPagoAsync(
                1, -100m, "Efectivo"));
    }

    // Prueba 3: no permitir pagar una sesion cancelada
    [Fact]
    public async Task NoPermitirPagoSesionCancelada()
    {
        var datos = await PrepararPrueba("Cancelada");

        await using var contexto = datos.contexto;

        try
        {
            var servicio = new PagoService(contexto);

            await Assert.ThrowsAsync<InvalidOperationException>(
                () => servicio.RegistrarPagoAsync(
                    datos.sesionId, 500m, "Efectivo"));

            contexto.ChangeTracker.Clear();

            var sesion = await contexto.Sesiones
                .AsNoTracking()
                .SingleAsync(s => s.Id == datos.sesionId);

            Assert.Equal(3000m, sesion.MontoPagado);
            Assert.Empty(await contexto.Pagos.ToListAsync());
        }
        finally
        {
            await contexto.Database.EnsureDeletedAsync();
        }
    }
}
