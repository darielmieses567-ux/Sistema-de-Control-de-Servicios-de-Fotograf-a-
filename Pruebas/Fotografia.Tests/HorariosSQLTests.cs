
using Fotografia.Domain.Entities;
using Fotografia.Infrastructure.Context;
using Fotografia.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Fotografia.Tests;

public class HorariosSQLTests
{
    [Fact]
    public async Task ComprobarHorariosEnSQLServer()
    {
        // Crear una base de datos temporal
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
                Nombre = "Laura",
                Apellido = "Martinez",
                Correo = "laura@prueba.com",
                Telefono = "8095551111"
            };

            var fotografo1 = new Fotografo
            {
                Nombre = "Carlos",
                Apellido = "Rodriguez"
            };

            var fotografo2 = new Fotografo
            {
                Nombre = "Pedro",
                Apellido = "Perez"
            };

            var paquete = new Paquete
            {
                Nombre = "Paquete Basico",
                Precio = 3500m,
                CantidadFotos = 10
            };

            contexto.AddRange(
                cliente, fotografo1, fotografo2, paquete);

            await contexto.SaveChangesAsync();

            // Reservar una sesion de 2:00 a 3:00 p. m.
            DateTime inicio = DateTime.Today
                .AddDays(3)
                .AddHours(14);

            var sesion = new Sesion
            {
                ClienteId = cliente.Id,
                FotografoId = fotografo1.Id,
                PaqueteId = paquete.Id,
                FechaSesion = inicio,
                DuracionMinutos = 60,
                Estado = "Pendiente",
                PrecioAcordado = 3500m,
                MontoPagado = 0m
            };

            contexto.Sesiones.Add(sesion);
            await contexto.SaveChangesAsync();

            var repositorio =
                new FotografoRepository(contexto);

            // Prueba 1: de 2:30 a 3:30 hay choque
            bool ocupado = await repositorio
                .TieneSesionEnHorarioAsync(
                    fotografo1.Id,
                    inicio.AddMinutes(30),
                    inicio.AddMinutes(90));

            Assert.True(ocupado);

            // Prueba 2: de 3:00 a 4:00 no hay choque
            bool disponible = await repositorio
                .TieneSesionEnHorarioAsync(
                    fotografo1.Id,
                    inicio.AddMinutes(60),
                    inicio.AddMinutes(120));

            Assert.False(disponible);

            // Prueba 3: otro fotografo puede usar
            // el mismo horario
            bool otroFotografo = await repositorio
                .TieneSesionEnHorarioAsync(
                    fotografo2.Id,
                    inicio,
                    inicio.AddMinutes(60));

            Assert.False(otroFotografo);

            // Prueba 4: al reprogramar se excluye
            // la sesion que estamos modificando
            bool mismaSesion = await repositorio
                .TieneSesionEnHorarioAsync(
                    fotografo1.Id,
                    inicio,
                    inicio.AddMinutes(60),
                    sesion.Id);

            Assert.False(mismaSesion);

            // Prueba 5: cancelar libera el horario
            sesion.Estado = "Cancelada";

            await contexto.SaveChangesAsync();

            bool despuesDeCancelar = await repositorio
                .TieneSesionEnHorarioAsync(
                    fotografo1.Id,
                    inicio.AddMinutes(30),
                    inicio.AddMinutes(90));

            Assert.False(despuesDeCancelar);
        }
        finally
        {
            // Eliminar solo la base temporal
            await contexto.Database.EnsureDeletedAsync();
        }
    }
}
