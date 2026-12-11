
using Fotografia.Domain.Entities;
using Fotografia.Domain.Interfaces;
using Fotografia.Domain.Repository;
using Fotografia.Infrastructure.Services;
using Moq;
using Xunit;

namespace Fotografia.Tests;

public class SesionServiceTests
{
    // Creamos repositorios simulados para las pruebas
    private SesionService CrearServicio()
    {
        var sesiones = new Mock<ISesionRepository>();
        var fotografos = new Mock<IFotografoRepository>();
        var paquetes = new Mock<IRepository<Paquete>>();
        var clientes = new Mock<IClienteRepository>();

        return new SesionService(
            sesiones.Object,
            fotografos.Object,
            paquetes.Object,
            clientes.Object);
    }


    [Fact]
    public async Task NoPermitirDuracionCero()
    {
        var servicio = CrearServicio();

        var sesion = new Sesion
        {
            DuracionMinutos = 0,
            FechaSesion = DateTime.Now.AddDays(1)
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => servicio.RegistrarSesionAsync(sesion));
    }


    [Fact]
    public async Task NoPermitirFechaPasada()
    {
        var servicio = CrearServicio();

        var sesion = new Sesion
        {
            DuracionMinutos = 60,
            FechaSesion = DateTime.Now.AddDays(-1)
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => servicio.RegistrarSesionAsync(sesion));
    }

   
    [Fact]
    public async Task NoPermitirSesionNula()
    {
        var servicio = CrearServicio();

        await Assert.ThrowsAsync<ArgumentNullException>(
            () => servicio.RegistrarSesionAsync(null!));
    }
}
