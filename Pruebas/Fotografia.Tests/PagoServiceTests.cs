
using Fotografia.Domain.Entities;
using Fotografia.Infrastructure.Context;
using Fotografia.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Fotografia.Tests;

public class PagoServiceTests
{
    // Prueba: registrar un abono y comprobar el saldo
    [Fact]
    public async Task RegistrarAbonoActualizaSaldo()
    {
        // Creamos un nombre diferente para cada prueba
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
            // Crear las tablas de la base de prueba
            await contexto.Database.MigrateAsync();

            // Crear un cliente de prueba
            var cliente = new Cliente
            {
                Nombre = "Juan",
                Apellido = "Perez",
                Correo = "juan@prueba.com",
                Telefono = "8095551234"
            };

            // Crear un fotografo de prueba
            var fotografo = new Fotografo
            {
                Nombre = "Carlos",
                Apellido = "Rodriguez"
            };

            // Crear un paquete de RD$3500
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

            // Crear una sesion sin pagos
            var sesion = new Sesion
            {
                ClienteId = cliente.Id,
                FotografoId = fotografo.Id,
                PaqueteId = paquete.Id,
                FechaSesion = DateTime.Now.AddDays(3),
                DuracionMinutos = 60,
                Estado = "Pendiente",
                PrecioAcordado = 3500m,
                MontoPagado = 0m
            };

            contexto.Sesiones.Add(sesion);
            await contexto.SaveChangesAsync();

            // Registrar un abono de RD$500
            var servicio = new PagoService(contexto);

            await servicio.RegistrarPagoAsync(
                sesion.Id,
                500m,
                "Efectivo"
            );

            // Consultar los datos guardados
            var sesionGuardada = await contexto.Sesiones
                .AsNoTracking()
                .SingleAsync(s => s.Id == sesion.Id);

            var pagos = await contexto.Pagos
                .AsNoTracking()
                .ToListAsync();

            decimal saldo = await servicio
                .ObtenerSaldoPendienteAsync(sesion.Id);

            // Comprobar los resultados
            Assert.Equal(500m, sesionGuardada.MontoPagado);
            Assert.Equal(3000m, saldo);

            var pagoGuardado = Assert.Single(pagos);
            Assert.Equal(500m, pagoGuardado.Monto);
            Assert.Equal(sesion.Id, pagoGuardado.SesionId);
        }
        finally
        {
            // Eliminar solamente la base temporal creada
            // por esta prueba, nunca FotografiaDB.
            if (nombreBD.StartsWith(
                "FotoTest_Issue4_",
                StringComparison.Ordinal))
            {
                await contexto.Database.EnsureDeletedAsync();
            }
        }
    }
}
