
using Fotografia.Domain.Entities;
using Fotografia.Domain.Interfaces;
using Fotografia.Domain.Repository;
using Fotografia.Infrastructure.Services;
using Moq;
using Xunit;

namespace Fotografia.Tests;

public class HorarioSesionesTests
{
    // Preparamos los repositorios para las pruebas
    private static (
        SesionService servicio,
        Mock<ISesionRepository> sesiones)
        PrepararServicio(bool existeChoque)
    {
        var sesiones = new Mock<ISesionRepository>();
        var fotografos = new Mock<IFotografoRepository>();
        var paquetes = new Mock<IRepository<Paquete>>();
        var clientes = new Mock<IClienteRepository>();

        // Simulamos que el cliente existe
        clientes.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(new Cliente
            {
                Id = 1,
                Nombre = "Juan",
                Apellido = "Perez"
            });

        // Simulamos que el fotografo existe
        fotografos.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(new Fotografo
            {
                Id = 1,
                Nombre = "Carlos",
                Apellido = "Rodriguez"
            });

        // Simulamos un paquete de RD$3500
        paquetes.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(new Paquete
            {
                Id = 1,
                Nombre = "Paquete Basico",
                Precio = 3500m
            });

        // Simulamos si el horario esta ocupado o libre
        fotografos.Setup(x => x.TieneSesionEnHorarioAsync(
            1,
            It.IsAny<DateTime>(),
            It.IsAny<DateTime>(),
            It.IsAny<int?>()))
            .ReturnsAsync(existeChoque);

        var servicio = new SesionService(
            sesiones.Object,
            fotografos.Object,
            paquetes.Object,
            clientes.Object);

        return (servicio, sesiones);
    }

    // Creamos una sesion para usarla en las pruebas
    private static Sesion CrearSesion()
    {
        return new Sesion
        {
            ClienteId = 1,
            FotografoId = 1,
            PaqueteId = 1,
            FechaSesion = DateTime.Now.AddDays(2),
            DuracionMinutos = 60,
            Estado = "Pendiente"
        };
    }

    // Prueba 1: no permitir un horario ocupado
    [Fact]
    public async Task NoPermitirHorarioOcupado()
    {
        var (servicio, sesiones) = PrepararServicio(true);

        var sesion = CrearSesion();

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => servicio.RegistrarSesionAsync(sesion));

        // Comprobamos que no se guardo la sesion
        sesiones.Verify(x => x.AgregarAsync(
            It.IsAny<Sesion>()), Times.Never);
    }

    // Prueba 2: permitir un horario disponible
    [Fact]
    public async Task PermitirHorarioDisponible()
    {
        var (servicio, sesiones) = PrepararServicio(false);

        var sesion = CrearSesion();

        await servicio.RegistrarSesionAsync(sesion);

        // La sesion debe guardarse una sola vez
        sesiones.Verify(x => x.AgregarAsync(
            It.IsAny<Sesion>()), Times.Once);
    }

    // Prueba 3: guardar el precio del paquete
    [Fact]
    public async Task GuardarPrecioAcordado()
    {
        var (servicio, sesiones) = PrepararServicio(false);

        var sesion = CrearSesion();

        await servicio.RegistrarSesionAsync(sesion);

        Assert.Equal(3500m, sesion.PrecioAcordado);
        Assert.Equal(0m, sesion.MontoPagado);
        Assert.Equal("Pendiente", sesion.Estado);
        Assert.False(sesion.Entregado);
    }
}
